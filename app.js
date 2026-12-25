(() => {
  const FORECAST_URL = "data/forecast.json";
  const DEFAULT_CENTER = [39.12, -8.55];
  const DEFAULT_ZOOM = 10;

  const state = {
    forecast: null,
    selectedSpecies: "black_bass",
    selectedSpotId: null,
    map: null,
    markersById: new Map(),
    spotsBounds: null,
  };

  // DOM references
  const els = {
    updatedBadge: document.getElementById("updated-badge"),
    speciesSelector: document.getElementById("species-selector"),
    fitSpotsBtn: document.getElementById("fit-spots-btn"),
    detailPanel: document.getElementById("detail-panel"),
    panelBackdrop: document.getElementById("panel-backdrop"),
    closePanelBtn: document.getElementById("close-panel-btn"),
    drawerHandle: document.getElementById("drawer-handle"),
    spotTypeBadge: document.getElementById("spot-type-badge"),
    spotMapsLink: document.getElementById("spot-maps-link"),
    spotName: document.getElementById("spot-name"),
    panelBody: document.getElementById("panel-body"),
    statusBanner: document.getElementById("status-banner"),
  };

  /* -------------------- Time & Formatting Helpers -------------------- */

  function getCurrentHourKey(timeZone = "Europe/Lisbon") {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}T${map.hour}:00`;
  }

  function findCurrentHourIndex(hourly, timeZone) {
    if (!hourly || hourly.length === 0) return -1;
    const nowKey = getCurrentHourKey(timeZone);
    const exactIdx = hourly.findIndex((h) => h.time === nowKey);
    if (exactIdx !== -1) return exactIdx;

    const nextIdx = hourly.findIndex((h) => h.time > nowKey);
    if (nextIdx !== -1) return nextIdx;

    // Forecast data is older than now; default to last 24h window start
    return Math.max(0, hourly.length - 24);
  }

  function formatGeneratedAt(isoString, timeZone) {
    try {
      const dt = new Date(isoString);
      const formatted = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(dt);
      return `Updated ${formatted} (Lisbon)`;
    } catch {
      return "Forecast loaded";
    }
  }

  function formatShortSpeciesName(fullName) {
    return fullName.replace(/\s*\([^)]*\)\s*/, "").trim();
  }

  function getScoreClass(score) {
    if (score === null || score === undefined) return "score-na";
    if (score >= 75) return "score-high";
    if (score >= 50) return "score-mid";
    return "score-low";
  }

  function getScoreLabel(score) {
    if (score === null || score === undefined) return "Not at this spot";
    if (score >= 85) return "Prime Bite";
    if (score >= 75) return "High Activity";
    if (score >= 50) return "Moderate Activity";
    return "Slow Conditions";
  }

  function formatPressureTrend(diff3h, diff12h) {
    const sign3 = diff3h > 0 ? "+" : "";
    const detail12 =
      diff12h !== undefined && diff12h !== null
        ? ` · ${diff12h > 0 ? "+" : ""}${diff12h.toFixed(1)} / 12h`
        : "";
    const formatted = `${sign3}${diff3h.toFixed(1)} / 3h${detail12}`;
    if (diff3h >= -3.5 && diff3h <= -0.5) {
      return { text: `Falling (${formatted})`, cls: "trend-ideal" };
    }
    if (diff3h > -0.5 && diff3h <= 0.5) {
      if (diff12h >= 3.0) {
        return { text: `Post-front (${formatted})`, cls: "trend-rising" };
      }
      return { text: `Stable (${formatted})`, cls: "trend-stable" };
    }
    if (diff3h < -3.5) {
      return { text: `Storm drop (${formatted})`, cls: "trend-stable" };
    }
    return { text: `Rising (${formatted})`, cls: "trend-rising" };
  }

  function formatRainStatus(precipMm, rain48hMm, waterType) {
    if (waterType === "river" && rain48hMm >= 30) {
      return { text: `Muddy river (${rain48hMm.toFixed(1)}mm / 48h)`, cls: "trend-rising" };
    }
    if (waterType === "river" && rain48hMm >= 15) {
      return { text: `Stained flow (${rain48hMm.toFixed(1)}mm / 48h)`, cls: "trend-stable" };
    }
    if (precipMm >= 0.1 && precipMm <= 2.0) {
      return { text: `Light drizzle · ${rain48hMm.toFixed(1)}mm / 48h`, cls: "trend-ideal" };
    }
    if (precipMm > 5.0) {
      return { text: `Heavy rain · ${rain48hMm.toFixed(1)}mm / 48h`, cls: "trend-rising" };
    }
    return { text: `48h total: ${rain48hMm.toFixed(1)} mm`, cls: "trend-stable" };
  }

  function formatCompactHours(hoursList) {
    if (!hoursList || hoursList.length === 0) return "None today";
    // Collapse consecutive hours into ranges like 05:00-06:00
    const parsed = hoursList.map((h) => parseInt(h.slice(0, 2), 10));
    const ranges = [];
    let start = parsed[0];
    let prev = parsed[0];
    for (let i = 1; i < parsed.length; i++) {
      if (parsed[i] === prev + 1) {
        prev = parsed[i];
      } else {
        ranges.push(
          start === prev
            ? `${String(start).padStart(2, "0")}:00`
            : `${String(start).padStart(2, "0")}–${String(prev + 1).padStart(2, "0")}h`
        );
        start = parsed[i];
        prev = parsed[i];
      }
    }
    ranges.push(
      start === prev
        ? `${String(start).padStart(2, "0")}:00`
        : `${String(start).padStart(2, "0")}–${String(prev + 1).padStart(2, "0")}h`
    );
    return ranges.join(", ");
  }

  function renderBreakdownSection(breakdownValues, breakdownKeys) {
    if (!breakdownValues || !breakdownKeys) return "";
    const labels = {
      temp: "Water Temp",
      pressure: "Pressure",
      light: "Light",
      wind: "Wind",
      rain: "Rain / Flow",
      solunar: "Solunar",
    };

    const items = breakdownKeys.map((key, idx) => ({
      key,
      label: labels[key] || key,
      val: breakdownValues[idx] ?? 0,
    }));

    const sortedDesc = [...items].sort((a, b) => b.val - a.val);
    const topDrivers = sortedDesc
      .filter((x) => x.val >= 75)
      .slice(0, 2)
      .map((x) => x.label);
    const limiters = sortedDesc
      .filter((x) => x.val < 55)
      .slice(-1)
      .map((x) => x.label);

    let summary = "";
    if (topDrivers.length && limiters.length) {
      summary = `Boosted by ${topDrivers.join(" & ")} · held back by ${limiters[0]}`;
    } else if (topDrivers.length) {
      summary = `Strongest factors: ${topDrivers.join(" & ")}`;
    } else if (limiters.length) {
      summary = `Main limiting factor: ${limiters[0]}`;
    }

    const barsHtml = items
      .map((item) => {
        const cls = getScoreClass(item.val);
        return `
          <div class="factor-row">
            <div class="factor-meta">
              <span class="factor-name">${escapeHtml(item.label)}</span>
              <span class="factor-val">${item.val}</span>
            </div>
            <div class="factor-track">
              <div class="factor-fill ${cls}" style="width: ${Math.max(4, item.val)}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <section class="breakdown-card">
        <h3 class="section-heading">
          <span>Why This Score?</span>
          <span>6-Factor Model</span>
        </h3>
        ${summary ? `<p class="breakdown-summary">${escapeHtml(summary)}</p>` : ""}
        <div class="factor-grid">${barsHtml}</div>
      </section>
    `;
  }

  function formatLightPhase(phase) {
    const labels = {
      dawn: "Dawn (Golden)",
      dusk: "Dusk (Golden)",
      day: "Daylight",
      night: "Night",
    };
    return labels[phase] || phase;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function showStatus(message) {
    els.statusBanner.textContent = message;
    els.statusBanner.hidden = false;
  }

  function hideStatus() {
    els.statusBanner.hidden = true;
  }

  /* -------------------- Map Setup -------------------- */

  function initMap() {
    const osmLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }
    );

    const satelliteLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 18,
        attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
      }
    );

    state.map = L.map("map", {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      layers: [osmLayer],
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(state.map);

    L.control
      .layers(
        {
          "Standard Map (OSM)": osmLayer,
          "Satellite (Esri)": satelliteLayer,
        },
        null,
        { position: "topright" }
      )
      .addTo(state.map);

    // Close panel when clicking bare map canvas on desktop/mobile
    state.map.on("click", () => {
      if (state.selectedSpotId) {
        closeDetailPanel();
      }
    });
  }

  function createMarkerIcon(spot, score, isSelected) {
    const scoreClass = getScoreClass(score);
    const displayScore = score === null || score === undefined ? "—" : String(score);
    const shortName = spot.name.split("(")[0].trim();

    return L.divIcon({
      className: "spot-marker-wrapper",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      html: `
        <div class="spot-pin ${isSelected ? "selected" : ""}">
          <div class="spot-badge ${scoreClass}" aria-label="${escapeHtml(spot.name)} score ${displayScore}">
            ${displayScore}
          </div>
          <div class="spot-label">${escapeHtml(shortName)}</div>
        </div>
      `,
    });
  }

  function getCurrentScoreForSpot(spot, speciesId) {
    const tz = state.forecast.timezone || "Europe/Lisbon";
    const idx = findCurrentHourIndex(spot.hourly, tz);
    if (idx === -1) return null;
    const hour = spot.hourly[idx];
    return Object.prototype.hasOwnProperty.call(hour.scores, speciesId)
      ? hour.scores[speciesId]
      : null;
  }

  function renderMarkers() {
    const spots = state.forecast.spots || [];
    const latLngs = [];

    spots.forEach((spot) => {
      const score = getCurrentScoreForSpot(spot, state.selectedSpecies);
      const isSelected = spot.id === state.selectedSpotId;
      const icon = createMarkerIcon(spot, score, isSelected);
      latLngs.push([spot.lat, spot.lon]);

      if (state.markersById.has(spot.id)) {
        const marker = state.markersById.get(spot.id);
        marker.setIcon(icon);
        marker.setZIndexOffset(isSelected ? 500 : score !== null ? score : 0);
      } else {
        const marker = L.marker([spot.lat, spot.lon], {
          icon,
          zIndexOffset: isSelected ? 500 : score !== null ? score : 0,
        }).addTo(state.map);

        marker.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          selectSpot(spot.id);
        });

        state.markersById.set(spot.id, marker);
      }
    });

    if (latLngs.length > 0 && !state.spotsBounds) {
      state.spotsBounds = L.latLngBounds(latLngs);
      fitAllSpots();
    }
  }

  function fitAllSpots() {
    if (!state.spotsBounds || !state.map) return;
    const isMobile = window.innerWidth <= 768;
    state.map.fitBounds(state.spotsBounds, {
      paddingTopLeft: isMobile ? [40, 140] : [80, 110],
      paddingBottomRight: isMobile ? [40, 90] : [80, 80],
      maxZoom: 11,
    });
  }

  /* -------------------- Species Selector -------------------- */

  function renderSpeciesSelector() {
    const profiles = state.forecast.species_profiles || {};
    const speciesIds = Object.keys(profiles);

    if (!speciesIds.includes(state.selectedSpecies) && speciesIds.length > 0) {
      state.selectedSpecies = speciesIds[0];
    }

    const predators = speciesIds.filter((id) => profiles[id].category !== "non_predator");
    const nonPredators = speciesIds.filter((id) => profiles[id].category === "non_predator");

    const renderGroup = (ids, label) => {
      if (ids.length === 0) return "";
      const buttons = ids
        .map((id) => {
          const shortName = formatShortSpeciesName(profiles[id].name);
          const activeClass = id === state.selectedSpecies ? "active" : "";
          return `
            <button
              type="button"
              class="species-btn ${activeClass}"
              data-species="${escapeHtml(id)}"
              aria-pressed="${id === state.selectedSpecies}"
            >
              ${escapeHtml(shortName)}
            </button>
          `;
        })
        .join("");

      return `
        <div class="species-group">
          <span class="species-group-label">${escapeHtml(label)}</span>
          <div class="species-group-btns">${buttons}</div>
        </div>
      `;
    };

    els.speciesSelector.innerHTML =
      renderGroup(predators, "Predators") +
      (predators.length && nonPredators.length ? '<span class="species-divider" aria-hidden="true"></span>' : "") +
      renderGroup(nonPredators, "Non-Predators");

    els.speciesSelector.querySelectorAll(".species-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSelectedSpecies(btn.dataset.species);
      });
    });
  }

  function setSelectedSpecies(speciesId) {
    if (!state.forecast?.species_profiles?.[speciesId]) return;
    state.selectedSpecies = speciesId;

    els.speciesSelector.querySelectorAll(".species-btn").forEach((btn) => {
      const isActive = btn.dataset.species === speciesId;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    renderMarkers();
    if (state.selectedSpotId) {
      renderDetailPanel(state.selectedSpotId);
    }
  }

  /* -------------------- Detail Panel / Drawer -------------------- */

  function selectSpot(spotId) {
    state.selectedSpotId = spotId;
    renderMarkers();
    renderDetailPanel(spotId);
    openDetailPanel();

    const spot = state.forecast.spots.find((s) => s.id === spotId);
    if (spot) {
      const isMobile = window.innerWidth <= 768;
      // Gently pan so the selected marker stays visible next to the side panel
      const targetPoint = state.map.project([spot.lat, spot.lon], state.map.getZoom());
      const offsetPoint = isMobile
        ? targetPoint.add([0, 120])
        : targetPoint.add([160, 0]);
      const targetLatLng = state.map.unproject(offsetPoint, state.map.getZoom());
      state.map.panTo(targetLatLng, { animate: true, duration: 0.35 });
    }
  }

  function openDetailPanel() {
    els.detailPanel.classList.add("open");
    els.detailPanel.setAttribute("aria-hidden", "false");
    els.panelBackdrop.hidden = false;
    requestAnimationFrame(() => els.panelBackdrop.classList.add("visible"));
  }

  function closeDetailPanel() {
    state.selectedSpotId = null;
    els.detailPanel.classList.remove("open");
    els.detailPanel.setAttribute("aria-hidden", "true");
    els.panelBackdrop.classList.remove("visible");
    setTimeout(() => {
      if (!els.detailPanel.classList.contains("open")) {
        els.panelBackdrop.hidden = true;
      }
    }, 220);
    renderMarkers();
  }

  function renderDetailPanel(spotId) {
    const spot = state.forecast.spots.find((s) => s.id === spotId);
    if (!spot) return;

    const tz = state.forecast.timezone || "Europe/Lisbon";
    const profile = state.forecast.species_profiles[state.selectedSpecies];
    const startIdx = findCurrentHourIndex(spot.hourly, tz);
    const currentHour = spot.hourly[startIdx];
    const next24 = spot.hourly.slice(startIdx, startIdx + 24);
    const todayDate = currentHour.time.slice(0, 10);
    const todayDaily = spot.daily.find((d) => d.date === todayDate) || spot.daily[0];

    const hasSpecies = spot.species.includes(state.selectedSpecies);
    const currentScore = hasSpecies ? currentHour.scores[state.selectedSpecies] : null;
    const scoreClass = getScoreClass(currentScore);
    const isGoldenNow =
      currentHour.light_phase === "dawn" || currentHour.light_phase === "dusk";

    // Header
    els.spotTypeBadge.textContent = spot.type === "river" ? "River" : "Reservoir";
    els.spotName.textContent = spot.name;
    els.spotMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lon}`;
    els.spotMapsLink.textContent = `${spot.lat.toFixed(3)}, ${spot.lon.toFixed(3)} ↗`;

    // Find best score in the 24h window
    let bestIn24 = null;
    if (hasSpecies) {
      next24.forEach((h) => {
        const s = h.scores[state.selectedSpecies];
        if (bestIn24 === null || s > bestIn24.score) {
          bestIn24 = { time: h.time, score: s };
        }
      });
    }

    const sunriseStr = todayDaily ? todayDaily.sunrise.slice(11, 16) : "--:--";
    const sunsetStr = todayDaily ? todayDaily.sunset.slice(11, 16) : "--:--";
    const moonPhase = todayDaily?.moon_phase || "";
    const moonIllum = todayDaily?.moon_illumination_pct;
    const solunarMajorText = formatCompactHours(todayDaily?.solunar_major);

    const pressureTrend = formatPressureTrend(
      currentHour.pressure_diff_3h,
      currentHour.pressure_diff_12h
    );
    const waterTemp = currentHour.water_temp_c ?? currentHour.temp_c;
    const wtTrend = currentHour.water_temp_trend_3d ?? 0;
    const wtTrendSign = wtTrend > 0 ? "+" : "";
    const precipMm = currentHour.precip_mm ?? 0;
    const rain48hMm = currentHour.rain_48h_mm ?? 0;
    const rainStatus = formatRainStatus(precipMm, rain48hMm, spot.type);
    const windDir = currentHour.wind_dir && currentHour.wind_dir !== "--" ? ` ${currentHour.wind_dir}` : "";
    const solunarPeriod = currentHour.solunar_period || "none";

    const seasonInfo = spot.season_status?.[state.selectedSpecies];
    const seasonStatus = seasonInfo?.status || "open";

    const breakdownKeys = state.forecast.breakdown_keys || [
      "temp",
      "pressure",
      "light",
      "wind",
      "rain",
      "solunar",
    ];
    const currentBreakdown = hasSpecies ? currentHour.breakdowns?.[state.selectedSpecies] : null;

    // Build HTML sections
    let html = `
      <section class="hero-card">
        <div class="score-circle ${scoreClass}">
          <span class="score-num">${currentScore !== null ? currentScore : "—"}</span>
          <span class="score-sub">${currentScore !== null ? "/ 100" : "N/A"}</span>
        </div>
        <div class="hero-details">
          <div class="hero-species">${escapeHtml(profile.name)}</div>
          <div class="hero-rating">
            <span>${getScoreLabel(currentScore)}</span>
            <span class="phase-pill ${isGoldenNow ? "golden" : ""}">
              ${formatLightPhase(currentHour.light_phase)}
            </span>
            ${
              solunarPeriod !== "none"
                ? `<span class="phase-pill solunar">◐ Solunar ${solunarPeriod === "major" ? "Major" : "Minor"}</span>`
                : ""
            }
          </div>
          <div class="sun-row">
            <span>Sunrise ${sunriseStr}</span>
            <span>Sunset ${sunsetStr}</span>
            ${moonPhase ? `<span>${escapeHtml(moonPhase)} (${moonIllum}%)</span>` : ""}
          </div>
          ${
            bestIn24
              ? `<div class="best-window-chip">★ Best next 24h: ${bestIn24.time.slice(11, 16)} (Score ${bestIn24.score})</div>`
              : ""
          }
        </div>
      </section>
    `;

    if (!hasSpecies) {
      const availableBtns = spot.species
        .map((id) => {
          const name = formatShortSpeciesName(state.forecast.species_profiles[id].name);
          return `<button type="button" class="quick-species-btn" data-switch-species="${escapeHtml(id)}">View ${escapeHtml(name)}</button>`;
        })
        .join("");

      html += `
        <section class="na-notice">
          <strong>${escapeHtml(formatShortSpeciesName(profile.name))}</strong> is not listed for ${escapeHtml(spot.name)}.
          Switch to an active species at this spot:
          <div class="na-quick-picks">${availableBtns}</div>
        </section>
      `;
    }

    const legalCardClass = seasonStatus === "closed" ? "legal-card legal-closed" : "legal-card";
    const seasonBadgeHtml =
      seasonStatus === "closed"
        ? `<span class="season-pill season-closed">Closed Season Active</span>`
        : seasonStatus === "advisory"
          ? `<span class="season-pill season-advisory">Check Local Closed Season</span>`
          : "";

    html += `
      <section class="${legalCardClass}" role="note">
        <span class="legal-icon" aria-hidden="true">⚖</span>
        <div>
          <div class="legal-header-row">
            <span class="legal-label">ICNF Legal Note</span>
            ${seasonBadgeHtml}
          </div>
          ${escapeHtml(profile.legal_note)}
        </div>
      </section>
    `;

    if (hasSpecies && currentBreakdown) {
      html += renderBreakdownSection(currentBreakdown, breakdownKeys);
    }

    html += `
      <section>
        <h3 class="section-heading">
          <span>Current Conditions</span>
          <span>${currentHour.time.slice(11, 16)} Lisbon</span>
        </h3>
        <div class="weather-grid">
          <div class="weather-tile">
            <div class="weather-label">Est. Water Temp</div>
            <div class="weather-value">${waterTemp.toFixed(1)}°C</div>
            <div class="weather-sub">Air ${currentHour.temp_c.toFixed(1)}°C · ${wtTrendSign}${wtTrend.toFixed(1)}° / 3d</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">Barometric Pressure</div>
            <div class="weather-value">${currentHour.pressure_hpa.toFixed(1)} hPa</div>
            <div class="weather-sub ${pressureTrend.cls}">${pressureTrend.text}</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">Wind</div>
            <div class="weather-value">${currentHour.wind_kmh.toFixed(1)} km/h${escapeHtml(windDir)}</div>
            <div class="weather-sub">${currentHour.wind_kmh >= 5 && currentHour.wind_kmh <= 18 ? "Ideal light chop" : currentHour.wind_kmh < 5 ? "Calm surface" : "Strong wind"}</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">Rain &amp; Runoff</div>
            <div class="weather-value">${precipMm.toFixed(1)} mm/h</div>
            <div class="weather-sub ${rainStatus.cls}">${rainStatus.text}</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">Cloud Cover</div>
            <div class="weather-value">${currentHour.cloud_cover_pct}%</div>
            <div class="weather-sub">Optimal H₂O: ${profile.opt_temp_min}–${profile.opt_temp_max}°C</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">Moon &amp; Solunar</div>
            <div class="weather-value">${moonPhase ? escapeHtml(moonPhase) : "—"}</div>
            <div class="weather-sub">Major: ${escapeHtml(solunarMajorText)}</div>
          </div>
        </div>
      </section>
    `;

    if (hasSpecies && next24.length > 0) {
      const peakThreshold = Math.max(75, (bestIn24?.score ?? 100) - 3);

      const sparkBars = next24
        .map((h) => {
          const s = h.scores[state.selectedSpecies];
          const cls = getScoreClass(s);
          const isPeak = s >= peakThreshold && s === bestIn24.score;
          return `
            <div class="spark-col" title="${h.time.slice(11, 16)} — Score ${s}">
              <div class="spark-bar ${cls} ${isPeak ? "is-peak" : ""}" style="height: ${Math.max(8, s)}%"></div>
            </div>
          `;
        })
        .join("");

      const rows = next24
        .map((h, idx) => {
          const s = h.scores[state.selectedSpecies];
          const cls = getScoreClass(s);
          const isGolden = h.light_phase === "dawn" || h.light_phase === "dusk";
          const isBest = s >= peakThreshold && s >= (bestIn24.score - 2);
          const isNewDay = idx > 0 && h.time.slice(0, 10) !== next24[idx - 1].time.slice(0, 10);
          const pSign = h.pressure_diff_3h > 0 ? "+" : "";

          const rowClasses = [
            idx === 0 ? "row-now" : "",
            isBest ? "row-best" : isGolden ? "row-golden" : "",
          ]
            .filter(Boolean)
            .join(" ");

          const isMajor = h.solunar_period === "major";
          const subParts = [];
          if (idx === 0) subParts.push("Now");
          else if (isNewDay) subParts.push(h.time.slice(5, 10));
          if (isGolden) subParts.push(h.light_phase === "dawn" ? "Dawn" : "Dusk");
          if (isMajor) subParts.push("Solunar");
          const subTag = subParts.join(" · ");
          const rainVal = (h.precip_mm ?? 0) > 0 ? `${h.precip_mm.toFixed(1)}mm` : "—";
          const windLabel = `${Math.round(h.wind_kmh)}${h.wind_dir && h.wind_dir !== "--" ? " " + h.wind_dir : ""}`;

          return `
            <tr class="${rowClasses}">
              <td class="time-cell">
                ${h.time.slice(11, 16)}
                ${subTag ? `<span class="time-sub ${isGolden ? "golden-tag" : isMajor ? "solunar-tag" : ""}">${subTag}</span>` : ""}
              </td>
              <td>
                <span class="score-pill ${cls}">${s}</span>${isBest ? '<span class="best-star" title="Top fishing window">★</span>' : ""}
              </td>
              <td class="num-cell">${h.temp_c.toFixed(1)}°</td>
              <td class="num-cell">${pSign}${h.pressure_diff_3h.toFixed(1)}</td>
              <td class="num-cell">${rainVal}</td>
              <td class="num-cell">${escapeHtml(windLabel)}</td>
            </tr>
          `;
        })
        .join("");

      const firstTime = next24[0].time.slice(11, 16);
      const midTime = next24[Math.floor(next24.length / 2)].time.slice(11, 16);
      const lastTime = next24[next24.length - 1].time.slice(11, 16);

      html += `
        <section>
          <h3 class="section-heading">
            <span>24-Hour Activity Forecast</span>
            <span>★ Best windows</span>
          </h3>
          <div class="sparkbar-wrap" aria-hidden="true">
            <div class="sparkbar-chart">${sparkBars}</div>
            <div class="sparkbar-axis">
              <span>${firstTime}</span>
              <span>${midTime}</span>
              <span>${lastTime}</span>
            </div>
          </div>
          <div class="timeline-table-wrap">
            <table class="timeline-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Score</th>
                  <th>Air</th>
                  <th>Δ3h</th>
                  <th>Rain</th>
                  <th>Wind</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }

    els.panelBody.innerHTML = html;

    // Bind quick species switch buttons when viewing an unavailable species
    els.panelBody.querySelectorAll("[data-switch-species]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSelectedSpecies(btn.dataset.switchSpecies);
      });
    });
  }

  /* -------------------- Bootstrap -------------------- */

  function bindGlobalEvents() {
    els.fitSpotsBtn.addEventListener("click", fitAllSpots);
    els.closePanelBtn.addEventListener("click", closeDetailPanel);
    els.panelBackdrop.addEventListener("click", closeDetailPanel);
    els.drawerHandle.addEventListener("click", closeDetailPanel);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.selectedSpotId) {
        closeDetailPanel();
      }
    });
  }

  async function init() {
    initMap();
    bindGlobalEvents();
    showStatus("Loading forecast data…");

    try {
      const response = await fetch(FORECAST_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      state.forecast = await response.json();
      hideStatus();

      els.updatedBadge.textContent = formatGeneratedAt(
        state.forecast.generated_at,
        state.forecast.timezone || "Europe/Lisbon"
      );

      renderSpeciesSelector();
      renderMarkers();
    } catch (err) {
      console.error("Failed to load forecast.json:", err);
      els.updatedBadge.textContent = "Data unavailable";
      showStatus(
        "Could not load data/forecast.json. Serve this folder over HTTP (e.g. python -m http.server) and reload."
      );
    }
  }

  init();
})();
