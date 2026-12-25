(() => {
  const FORECAST_URL = "data/forecast.json";
  const DEFAULT_CENTER = [39.65, -8.15];
  const DEFAULT_ZOOM = 7;
  const STORAGE_LANG_KEY = "achapeixe_lang";
  const STORAGE_FAVS_KEY = "achapeixe_favorites";

  // Flagship spots prioritized as regional anchors when zoomed out
  const FLAGSHIP_SPOTS = new Set([
    "minho_cerveira",
    "barragem_alto_lindoso",
    "douro_regua",
    "barragem_azibo",
    "tejo_cartaxo",
    "barragem_castelo_bode",
    "barragem_aguieira",
    "lagoa_comprida",
    "barragem_sao_domingos",
    "barragem_montargil",
    "barragem_alqueva",
    "barragem_santa_clara",
    "barragem_odeleite",
  ]);

  /* -------------------- i18n Dictionary (EN / PT) -------------------- */

  const I18N = {
    en: {
      locale: "en-GB",
      loading: "Loading forecast…",
      loadingData: "Loading forecast data…",
      dataUnavailable: "Data unavailable",
      loadError:
        "Could not load data/forecast.json. Serve this folder over HTTP (e.g. python -m http.server) and reload.",
      updated: (str) => `Updated ${str}`,
      predators: "Predators",
      nonPredators: "Non-Predators",
      topSpots: "Top Spots",
      centerMap: "Center",
      now: "Now",
      today: "Today",
      tomorrow: "Tomorrow",
      peakWindow: "★ Best Window",
      peakShort: "Peak",
      filterAll: "All",
      filterRiver: "Rivers",
      filterReservoir: "Reservoirs",
      filterFavs: "★ Favs",
      river: "River",
      reservoir: "Reservoir",
      notAtSpot: "Not at this spot",
      primeBite: "Prime Bite",
      highActivity: "High Activity",
      moderateActivity: "Moderate Activity",
      slowConditions: "Slow Conditions",
      dawn: "Dawn (Golden)",
      dusk: "Dusk (Golden)",
      day: "Daylight",
      night: "Night",
      dawnShort: "Dawn",
      duskShort: "Dusk",
      solunarMajor: "Solunar Major",
      solunarMinor: "Solunar Minor",
      solunarTag: "Solunar",
      sunrise: "Sunrise",
      sunset: "Sunset",
      bestDayWindow: (time, score) => `★ Best window: ${time} (Score ${score})`,
      notListedIntro: (species, spot) =>
        `<strong>${species}</strong> is not listed for ${spot}. Switch to an active species at this spot:`,
      viewSpecies: (name) => `View ${name}`,
      legalNoteTitle: "ICNF Legal Note",
      closedSeasonActive: "Closed Season Active",
      checkLocalSeason: "Check Local Closed Season",
      whyThisScore: "Why This Score?",
      sixFactorModel: "6-Factor Model",
      boostedAndHeld: (top, low) => `Boosted by ${top} · held back by ${low}`,
      strongestFactors: (top) => `Strongest factors: ${top}`,
      mainLimiter: (low) => `Main limiting factor: ${low}`,
      factors: {
        temp: "Water Temp",
        pressure: "Pressure",
        light: "Light",
        wind: "Wind",
        rain: "Rain / Flow",
        solunar: "Solunar",
      },
      conditionsHeading: "Conditions",
      estWaterTemp: "Est. Water Temp",
      airLabel: "Air",
      barometricPressure: "Barometric Pressure",
      wind: "Wind",
      rainRunoff: "Rain & Runoff",
      cloudCover: "Cloud Cover",
      optWater: "Optimal H₂O",
      moonSolunar: "Moon & Solunar",
      majorLabel: "Major",
      noneToday: "None today",
      idealChop: "Ideal light chop",
      calmSurface: "Calm surface",
      strongWind: "Strong wind",
      pressureFalling: "Falling",
      pressurePostFront: "Post-front",
      pressureStable: "Stable",
      pressureStorm: "Storm drop",
      pressureRising: "Rising",
      muddyRiver: (mm) => `Muddy river (${mm}mm / 48h)`,
      stainedFlow: (mm) => `Stained flow (${mm}mm / 48h)`,
      lightDrizzle: (mm) => `Light drizzle · ${mm}mm / 48h`,
      heavyRain: (mm) => `Heavy rain · ${mm}mm / 48h`,
      rainTotal48h: (mm) => `48h total: ${mm} mm`,
      timelineNext24: "24-Hour Activity Forecast",
      timelineDay: (label) => `${label} Hourly Forecast`,
      clickHint: "Click any hour to inspect",
      inspectingBanner: (time) => `Inspecting ${time}`,
      resetInspect: "Reset",
      thTime: "Time",
      thScore: "Score",
      thAir: "Air",
      thDelta: "Δ3h",
      thRain: "Rain",
      thWind: "Wind",
      lbEmptyFavs:
        "No favorite spots yet. Click a spot on the map and tap ☆ to star your favorites.",
      lbEmptyFilter: "No spots match this filter.",
      mapStandard: "Standard Map (OSM)",
      mapSatellite: "Satellite (Esri)",
      zoomHint: (shown, total) => `Showing ${shown} of ${total} spots · Zoom in to see all`,
      moonPhases: {
        "New Moon": "New Moon",
        "Waxing Crescent": "Waxing Crescent",
        "First Quarter": "First Quarter",
        "Waxing Gibbous": "Waxing Gibbous",
        "Full Moon": "Full Moon",
        "Waning Gibbous": "Waning Gibbous",
        "Last Quarter": "Last Quarter",
        "Waning Crescent": "Waning Crescent",
      },
    },
    pt: {
      locale: "pt-PT",
      loading: "A carregar previsão…",
      loadingData: "A carregar dados de previsão…",
      dataUnavailable: "Dados indisponíveis",
      loadError:
        "Não foi possível carregar data/forecast.json. Sirva esta pasta via HTTP (ex: python -m http.server) e recarregue.",
      updated: (str) => `Atualizado ${str}`,
      predators: "Predadores",
      nonPredators: "Não-Predadores",
      topSpots: "Melhores Locais",
      centerMap: "Centrar",
      now: "Agora",
      today: "Hoje",
      tomorrow: "Amanhã",
      peakWindow: "★ Melhor Hora",
      peakShort: "Pico",
      filterAll: "Todos",
      filterRiver: "Rios",
      filterReservoir: "Barragens",
      filterFavs: "★ Favs",
      river: "Rio",
      reservoir: "Albufeira",
      notAtSpot: "Sem registo neste local",
      primeBite: "Pico de Atividade",
      highActivity: "Atividade Alta",
      moderateActivity: "Atividade Moderada",
      slowConditions: "Atividade Fraca",
      dawn: "Amanhecer (Ouro)",
      dusk: "Entardecer (Ouro)",
      day: "Dia",
      night: "Noite",
      dawnShort: "Alvor",
      duskShort: "Ocaso",
      solunarMajor: "Solunar Maior",
      solunarMinor: "Solunar Menor",
      solunarTag: "Solunar",
      sunrise: "Nascer",
      sunset: "Pôr",
      bestDayWindow: (time, score) => `★ Melhor hora: ${time} (Score ${score})`,
      notListedIntro: (species, spot) =>
        `<strong>${species}</strong> não está listado para ${spot}. Mude para uma espécie disponível neste local:`,
      viewSpecies: (name) => `Ver ${name}`,
      legalNoteTitle: "Nota Legal ICNF",
      closedSeasonActive: "Período de Defeso Ativo",
      checkLocalSeason: "Confirmar Defeso Local",
      whyThisScore: "Porquê Este Score?",
      sixFactorModel: "Modelo 6 Fatores",
      boostedAndHeld: (top, low) => `Impulsionado por ${top} · limitado por ${low}`,
      strongestFactors: (top) => `Fatores mais fortes: ${top}`,
      mainLimiter: (low) => `Principal fator limitador: ${low}`,
      factors: {
        temp: "Temp. Água",
        pressure: "Pressão",
        light: "Luz",
        wind: "Vento",
        rain: "Chuva / Caudal",
        solunar: "Solunar",
      },
      conditionsHeading: "Condições",
      estWaterTemp: "Temp. Água Est.",
      airLabel: "Ar",
      barometricPressure: "Pressão Atmosférica",
      wind: "Vento",
      rainRunoff: "Chuva e Caudal",
      cloudCover: "Nebulosidade",
      optWater: "H₂O Ideal",
      moonSolunar: "Lua e Solunar",
      majorLabel: "Maior",
      noneToday: "Nenhum hoje",
      idealChop: "Ondulação ideal",
      calmSurface: "Água espelhada",
      strongWind: "Vento forte",
      pressureFalling: "A descer",
      pressurePostFront: "Pós-frente",
      pressureStable: "Estável",
      pressureStorm: "Queda rápida",
      pressureRising: "A subir",
      muddyRiver: (mm) => `Rio barrento (${mm}mm / 48h)`,
      stainedFlow: (mm) => `Água turva (${mm}mm / 48h)`,
      lightDrizzle: (mm) => `Chuvisco · ${mm}mm / 48h`,
      heavyRain: (mm) => `Chuva forte · ${mm}mm / 48h`,
      rainTotal48h: (mm) => `Total 48h: ${mm} mm`,
      timelineNext24: "Previsão Próximas 24h",
      timelineDay: (label) => `Previsão Horária — ${label}`,
      clickHint: "Clique numa hora para inspecionar",
      inspectingBanner: (time) => `A inspecionar ${time}`,
      resetInspect: "Voltar",
      thTime: "Hora",
      thScore: "Score",
      thAir: "Ar",
      thDelta: "Δ3h",
      thRain: "Chuva",
      thWind: "Vento",
      lbEmptyFavs:
        "Ainda sem favoritos. Clique num local no mapa e toque em ☆ para guardar.",
      lbEmptyFilter: "Nenhum local corresponde a este filtro.",
      mapStandard: "Mapa Padrão (OSM)",
      mapSatellite: "Satélite (Esri)",
      zoomHint: (shown, total) => `A mostrar ${shown} de ${total} locais · Aproxime para ver todos`,
      moonPhases: {
        "New Moon": "Lua Nova",
        "Waxing Crescent": "Lua Crescente",
        "First Quarter": "Quarto Crescente",
        "Waxing Gibbous": "Gibosa Crescente",
        "Full Moon": "Lua Cheia",
        "Waning Gibbous": "Gibosa Minguante",
        "Last Quarter": "Quarto Minguante",
        "Waning Crescent": "Lua Minguante",
      },
    },
  };

  function loadInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === "pt" || saved === "en") return saved;
    } catch {
      /* ignore */
    }
    return navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
  }

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_FAVS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveFavorites(favSet) {
    try {
      localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify([...favSet]));
    } catch {
      /* ignore */
    }
  }

  const state = {
    lang: loadInitialLang(),
    favorites: loadFavorites(),
    forecast: null,
    selectedSpecies: "black_bass",
    selectedSpotId: null,
    selectedDay: "now", // "now" | "YYYY-MM-DD"
    dayTimeMode: "peak", // "peak" | "hour" (used when selectedDay !== "now")
    selectedHourNum: 12, // 0..23
    inspectedHourTime: null, // "YYYY-MM-DDTHH:00" when user clicks a timeline row/bar
    waterFilter: "all", // "all" | "river" | "reservoir" | "favorites"
    leaderboardOpen: false,
    map: null,
    layerControl: null,
    osmLayer: null,
    satelliteLayer: null,
    markersById: new Map(),
    spotsBounds: null,
  };

  const els = {
    app: document.getElementById("app"),
    topBar: document.getElementById("top-bar"),
    bottomDock: document.getElementById("bottom-dock"),
    updatedBadge: document.getElementById("updated-badge"),
    speciesSelector: document.getElementById("species-selector"),
    dayTabs: document.getElementById("day-tabs"),
    dockWaterFilter: document.getElementById("dock-water-filter"),
    leaderboardWaterFilter: document.getElementById("leaderboard-water-filter"),
    hourScrubberRow: document.getElementById("hour-scrubber-row"),
    peakModeBtn: document.getElementById("peak-mode-btn"),
    scrubberHourLabel: document.getElementById("scrubber-hour-label"),
    hourSlider: document.getElementById("hour-slider"),
    fitSpotsBtn: document.getElementById("fit-spots-btn"),
    leaderboardToggleBtn: document.getElementById("leaderboard-toggle-btn"),
    leaderboardBtnLabel: document.getElementById("leaderboard-btn-label"),
    leaderboardPanel: document.getElementById("leaderboard-panel"),
    leaderboardHandle: document.getElementById("leaderboard-handle"),
    leaderboardTitle: document.getElementById("leaderboard-title"),
    leaderboardSubtitle: document.getElementById("leaderboard-subtitle"),
    leaderboardBody: document.getElementById("leaderboard-body"),
    closeLeaderboardBtn: document.getElementById("close-leaderboard-btn"),
    detailPanel: document.getElementById("detail-panel"),
    panelBackdrop: document.getElementById("panel-backdrop"),
    closePanelBtn: document.getElementById("close-panel-btn"),
    favSpotBtn: document.getElementById("fav-spot-btn"),
    drawerHandle: document.getElementById("drawer-handle"),
    spotTypeBadge: document.getElementById("spot-type-badge"),
    spotMapsLink: document.getElementById("spot-maps-link"),
    spotName: document.getElementById("spot-name"),
    panelBody: document.getElementById("panel-body"),
    statusBanner: document.getElementById("status-banner"),
    zoomHintPill: document.getElementById("zoom-hint-pill"),
  };

  const t = () => I18N[state.lang] || I18N.en;

  /* -------------------- Layout Measurements (Zero Overlap!) -------------------- */

  function syncLayoutMetrics() {
    if (els.topBar) {
      document.documentElement.style.setProperty(
        "--topbar-height",
        `${Math.ceil(els.topBar.getBoundingClientRect().height)}px`
      );
    }
    if (els.bottomDock) {
      document.documentElement.style.setProperty(
        "--bottomdock-height",
        `${Math.ceil(els.bottomDock.getBoundingClientRect().height)}px`
      );
    }
  }

  /* -------------------- Time, Species & Formatting Helpers -------------------- */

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

    return Math.max(0, hourly.length - 24);
  }

  function formatGeneratedAt(isoString, timeZone) {
    try {
      const dt = new Date(isoString);
      const formatted = new Intl.DateTimeFormat(t().locale, {
        timeZone,
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(dt);
      return t().updated(formatted);
    } catch {
      return "";
    }
  }

  function formatDayLabel(dateStr, index) {
    if (index === 0) return t().today;
    if (index === 1) return t().tomorrow;
    try {
      const dt = new Date(`${dateStr}T12:00:00Z`);
      return new Intl.DateTimeFormat(t().locale, {
        weekday: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(dt);
    } catch {
      return dateStr.slice(5);
    }
  }

  function getSpeciesDisplayName(profile, short = false) {
    if (!profile) return "";
    if (state.lang === "pt") {
      if (profile.name_pt) return profile.name_pt;
      const match = profile.name.match(/\(([^)]+)\)/);
      return match ? match[1] : profile.name;
    }
    if (short) {
      return profile.name.replace(/\s*\([^)]*\)\s*/, "").trim();
    }
    return profile.name;
  }

  function getLegalNote(profile) {
    if (!profile) return "";
    if (state.lang === "pt" && profile.legal_note_pt) return profile.legal_note_pt;
    return profile.legal_note || "";
  }

  function evaluateSeasonForDate(dateStr, waterType, profile) {
    const cs = profile?.closed_season;
    if (!cs) return { status: "open", label: "" };
    const allowed = cs.water_types || ["river", "reservoir"];
    if (!allowed.includes(waterType)) return { status: "open", label: "" };

    const mmdd = dateStr.slice(5, 10);
    const inRange =
      cs.start <= cs.end
        ? mmdd >= cs.start && mmdd <= cs.end
        : mmdd >= cs.start || mmdd <= cs.end;
    if (!inRange) return { status: "open", label: "" };
    return {
      status: cs.advisory ? "advisory" : "closed",
      label: state.lang === "pt" && cs.label_pt ? cs.label_pt : cs.label,
    };
  }

  function getScoreClass(score) {
    if (score === null || score === undefined) return "score-na";
    if (score >= 75) return "score-high";
    if (score >= 50) return "score-mid";
    return "score-low";
  }

  function getScoreLabel(score) {
    const tr = t();
    if (score === null || score === undefined) return tr.notAtSpot;
    if (score >= 85) return tr.primeBite;
    if (score >= 75) return tr.highActivity;
    if (score >= 50) return tr.moderateActivity;
    return tr.slowConditions;
  }

  function formatLightPhase(phase) {
    const tr = t();
    return tr[phase] || phase;
  }

  function formatMoonPhase(phaseName) {
    if (!phaseName) return "";
    return t().moonPhases[phaseName] || phaseName;
  }

  function formatPressureTrend(diff3h, diff12h) {
    const tr = t();
    const sign3 = diff3h > 0 ? "+" : "";
    const detail12 =
      diff12h !== undefined && diff12h !== null
        ? ` · ${diff12h > 0 ? "+" : ""}${diff12h.toFixed(1)} / 12h`
        : "";
    const formatted = `${sign3}${diff3h.toFixed(1)} / 3h${detail12}`;
    if (diff3h >= -3.5 && diff3h <= -0.5) {
      return { text: `${tr.pressureFalling} (${formatted})`, cls: "trend-ideal" };
    }
    if (diff3h > -0.5 && diff3h <= 0.5) {
      if (diff12h >= 3.0) {
        return { text: `${tr.pressurePostFront} (${formatted})`, cls: "trend-rising" };
      }
      return { text: `${tr.pressureStable} (${formatted})`, cls: "trend-stable" };
    }
    if (diff3h < -3.5) {
      return { text: `${tr.pressureStorm} (${formatted})`, cls: "trend-stable" };
    }
    return { text: `${tr.pressureRising} (${formatted})`, cls: "trend-rising" };
  }

  function formatRainStatus(precipMm, rain48hMm, waterType) {
    const tr = t();
    const mm48 = rain48hMm.toFixed(1);
    if (waterType === "river" && rain48hMm >= 30) {
      return { text: tr.muddyRiver(mm48), cls: "trend-rising" };
    }
    if (waterType === "river" && rain48hMm >= 15) {
      return { text: tr.stainedFlow(mm48), cls: "trend-stable" };
    }
    if (precipMm >= 0.1 && precipMm <= 2.0) {
      return { text: tr.lightDrizzle(mm48), cls: "trend-ideal" };
    }
    if (precipMm > 5.0) {
      return { text: tr.heavyRain(mm48), cls: "trend-rising" };
    }
    return { text: tr.rainTotal48h(mm48), cls: "trend-stable" };
  }

  function formatCompactHours(hoursList) {
    if (!hoursList || hoursList.length === 0) return t().noneToday;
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

  /* -------------------- Spot Filtering & Target Hour Resolution -------------------- */

  function spotMatchesFilter(spot) {
    if (state.waterFilter === "river") return spot.type === "river";
    if (state.waterFilter === "reservoir") return spot.type === "reservoir";
    if (state.waterFilter === "favorites") return state.favorites.has(spot.id);
    return true;
  }

  function getActiveHourForSpot(spot, speciesId) {
    const tz = state.forecast.timezone || "Europe/Lisbon";
    const hasSpecies = spot.species.includes(speciesId);

    if (state.selectedDay === "now") {
      const idx = findCurrentHourIndex(spot.hourly, tz);
      const hour = idx !== -1 ? spot.hourly[idx] : spot.hourly[0];
      return {
        hour,
        score: hasSpecies && hour ? hour.scores[speciesId] : null,
        badgeSub: "",
      };
    }

    const dayHours = spot.hourly.filter((h) => h.time.startsWith(state.selectedDay));
    if (dayHours.length === 0) {
      const fallback = spot.hourly[0];
      return {
        hour: fallback,
        score: hasSpecies && fallback ? fallback.scores[speciesId] : null,
        badgeSub: "",
      };
    }

    if (state.dayTimeMode === "peak") {
      if (!hasSpecies) {
        const noon = dayHours.find((h) => h.time.endsWith("T12:00")) || dayHours[0];
        return { hour: noon, score: null, badgeSub: "" };
      }
      let best = dayHours[0];
      dayHours.forEach((h) => {
        if (h.scores[speciesId] > best.scores[speciesId]) best = h;
      });
      return {
        hour: best,
        score: best.scores[speciesId],
        badgeSub: `${best.time.slice(11, 13)}h`,
      };
    }

    // Specific scrubbed hour
    const hh = String(state.selectedHourNum).padStart(2, "0");
    const exact = dayHours.find((h) => h.time.slice(11, 13) === hh) || dayHours[0];
    return {
      hour: exact,
      score: hasSpecies ? exact.scores[speciesId] : null,
      badgeSub: "",
    };
  }

  /* -------------------- Map Setup -------------------- */

  function getRegionKey(lat) {
    if (lat >= 40.7) return "north";
    if (lat >= 38.65) return "center";
    return "south";
  }

  function selectVisibleSpotsForZoom(filteredSpots) {
    const zoom = state.map ? state.map.getZoom() : DEFAULT_ZOOM;
    // Zoomed in locally: show every single spot
    if (zoom >= 9 || filteredSpots.length <= 9) {
      return new Set(filteredSpots.map((s) => s.id));
    }

    const visibleIds = new Set();
    const placedPoints = [];

    const tryPlace = (spot, minDistPx, force = false) => {
      const pt = state.map.latLngToContainerPoint([spot.lat, spot.lon]);
      if (!force) {
        for (const existing of placedPoints) {
          if (pt.distanceTo(existing) < minDistPx) return false;
        }
      }
      visibleIds.add(spot.id);
      placedPoints.push(pt);
      return true;
    };

    const scoreMap = new Map();
    filteredSpots.forEach((spot) => {
      scoreMap.set(spot.id, getActiveHourForSpot(spot, state.selectedSpecies).score);
    });

    const sortCandidates = (list) =>
      [...list].sort((a, b) => {
        const aHas = scoreMap.get(a.id) !== null ? 1 : 0;
        const bHas = scoreMap.get(b.id) !== null ? 1 : 0;
        if (bHas !== aHas) return bHas - aHas;

        const aRank = (scoreMap.get(a.id) ?? 0) + (FLAGSHIP_SPOTS.has(a.id) ? 8 : 0);
        const bRank = (scoreMap.get(b.id) ?? 0) + (FLAGSHIP_SPOTS.has(b.id) ? 8 : 0);
        return bRank - aRank;
      });

    // Always show selected spot & favorites first
    filteredSpots.forEach((spot) => {
      if (spot.id === state.selectedSpotId || state.favorites.has(spot.id)) {
        tryPlace(spot, 0, true);
      }
    });

    if (zoom <= 7) {
      // Whole Portugal overview: show 2-3 key spots per region (North / Center / South)
      const regions = { north: [], center: [], south: [] };
      filteredSpots.forEach((spot) => {
        if (!visibleIds.has(spot.id)) {
          regions[getRegionKey(spot.lat)].push(spot);
        }
      });

      const MAX_PER_REGION = 3;
      const MIN_DIST_PX = 58;

      Object.keys(regions).forEach((reg) => {
        let countInRegion = filteredSpots.filter(
          (s) => visibleIds.has(s.id) && getRegionKey(s.lat) === reg
        ).length;

        const ordered = sortCandidates(regions[reg]);
        for (const spot of ordered) {
          if (countInRegion >= MAX_PER_REGION) break;
          if (tryPlace(spot, MIN_DIST_PX, false)) {
            countInRegion += 1;
          }
        }
      });
    } else {
      // Mid zoom (z === 8): smoothly reveal more spots across each region without overlap
      const MIN_DIST_PX = 52;
      const ordered = sortCandidates(
        filteredSpots.filter((s) => !visibleIds.has(s.id))
      );
      for (const spot of ordered) {
        tryPlace(spot, MIN_DIST_PX, false);
      }
    }

    return visibleIds;
  }

  function initMap() {
    state.osmLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }
    );

    state.satelliteLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 18,
        attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
      }
    );

    state.map = L.map("map", {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      layers: [state.osmLayer],
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(state.map);
    rebuildLayerControl();

    state.map.on("click", () => {
      if (state.selectedSpotId) closeDetailPanel();
    });

    const syncZoomClass = () => {
      const container = state.map.getContainer();
      const z = state.map.getZoom();
      container.classList.toggle("map-zoom-far", z <= 7);
      container.classList.toggle("map-zoom-mid", z === 8);
      if (state.forecast) {
        renderMarkers();
      }
    };
    state.map.on("zoomend", syncZoomClass);
    syncZoomClass();
  }

  function rebuildLayerControl() {
    if (state.layerControl) {
      state.map.removeControl(state.layerControl);
    }
    state.layerControl = L.control
      .layers(
        {
          [t().mapStandard]: state.osmLayer,
          [t().mapSatellite]: state.satelliteLayer,
        },
        null,
        { position: "topright" }
      )
      .addTo(state.map);
  }

  function createMarkerIcon(spot, score, badgeSub, isSelected, isFav) {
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
            <span>${displayScore}</span>
            ${badgeSub ? `<span class="spot-badge-sub">${escapeHtml(badgeSub)}</span>` : ""}
            ${isFav ? `<span class="spot-fav-pip" aria-hidden="true">★</span>` : ""}
          </div>
          <div class="spot-label">${escapeHtml(shortName)}</div>
        </div>
      `,
    });
  }

  function renderMarkers() {
    if (!state.forecast) return;
    const spots = state.forecast.spots || [];
    const latLngs = spots.map((s) => [s.lat, s.lon]);

    if (latLngs.length > 0 && !state.spotsBounds) {
      state.spotsBounds = L.latLngBounds(latLngs);
      fitAllSpots();
    }

    const filteredSpots = spots.filter(spotMatchesFilter);
    const zoomVisibleIds = selectVisibleSpotsForZoom(filteredSpots);

    spots.forEach((spot) => {
      const visible = zoomVisibleIds.has(spot.id);
      const { score, badgeSub } = getActiveHourForSpot(spot, state.selectedSpecies);
      const isSelected = spot.id === state.selectedSpotId;
      const isFav = state.favorites.has(spot.id);
      const icon = createMarkerIcon(spot, score, badgeSub, isSelected, isFav);

      let marker = state.markersById.get(spot.id);
      if (!marker) {
        marker = L.marker([spot.lat, spot.lon], {
          icon,
          zIndexOffset: isSelected ? 500 : score !== null ? score : 0,
        });
        marker.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          selectSpot(spot.id);
        });
        state.markersById.set(spot.id, marker);
      } else {
        marker.setIcon(icon);
        marker.setZIndexOffset(isSelected ? 500 : score !== null ? score : 0);
      }

      if (visible) {
        if (!state.map.hasLayer(marker)) marker.addTo(state.map);
      } else if (state.map.hasLayer(marker)) {
        state.map.removeLayer(marker);
      }
    });

    // Update zoom hint pill when spots are summarized
    if (els.zoomHintPill) {
      const hiddenCount = filteredSpots.length - zoomVisibleIds.size;
      if (hiddenCount > 0) {
        els.zoomHintPill.textContent = t().zoomHint(
          zoomVisibleIds.size,
          filteredSpots.length
        );
        els.zoomHintPill.hidden = false;
      } else {
        els.zoomHintPill.hidden = true;
      }
    }
  }

  function fitAllSpots() {
    if (!state.forecast || !state.map) return;
    const visibleSpots = (state.forecast.spots || []).filter(spotMatchesFilter);
    const targetSpots = visibleSpots.length > 0 ? visibleSpots : state.forecast.spots || [];
    if (targetSpots.length === 0) return;

    const bounds = L.latLngBounds(targetSpots.map((s) => [s.lat, s.lon]));
    const isMobile = window.innerWidth <= 768;
    const topPad = (els.topBar?.getBoundingClientRect().height || 60) + 46;
    const bottomPad = (els.bottomDock?.getBoundingClientRect().height || 60) + 46;

    state.map.fitBounds(bounds, {
      paddingTopLeft: isMobile ? [36, topPad] : [70, topPad],
      paddingBottomRight: isMobile
        ? [36, bottomPad]
        : [state.selectedSpotId ? 470 : 70, bottomPad],
      maxZoom: 11,
    });
  }

  /* -------------------- Controls Rendering -------------------- */

  function renderLanguageControls() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const isActive = btn.dataset.lang === state.lang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    const tr = t();
    els.leaderboardBtnLabel.textContent = tr.topSpots;
    els.leaderboardTitle.textContent = tr.topSpots;
    els.fitSpotsBtn.textContent = tr.centerMap;
    els.peakModeBtn.textContent = tr.peakWindow;

    if (state.forecast) {
      els.updatedBadge.textContent = formatGeneratedAt(
        state.forecast.generated_at,
        state.forecast.timezone || "Europe/Lisbon"
      );
    }
  }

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
          const shortName = getSpeciesDisplayName(profiles[id], true);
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
      renderGroup(predators, t().predators) +
      (predators.length && nonPredators.length
        ? '<span class="species-divider" aria-hidden="true"></span>'
        : "") +
      renderGroup(nonPredators, t().nonPredators);

    els.speciesSelector.querySelectorAll(".species-btn").forEach((btn) => {
      btn.addEventListener("click", () => setSelectedSpecies(btn.dataset.species));
    });

    syncLayoutMetrics();
  }

  function renderDayTabs() {
    const days = state.forecast.spots?.[0]?.daily || [];
    const tabs = [
      { key: "now", label: t().now },
      ...days.map((d, idx) => ({
        key: d.date,
        label: formatDayLabel(d.date, idx),
      })),
    ];

    els.dayTabs.innerHTML = tabs
      .map((tab) => {
        const active = state.selectedDay === tab.key;
        return `
          <button
            type="button"
            role="tab"
            class="day-tab ${active ? "active" : ""}"
            data-day="${escapeHtml(tab.key)}"
            aria-selected="${active}"
          >
            ${escapeHtml(tab.label)}
          </button>
        `;
      })
      .join("");

    els.dayTabs.querySelectorAll(".day-tab").forEach((btn) => {
      btn.addEventListener("click", () => setSelectedDay(btn.dataset.day));
    });

    renderScrubberState();
  }

  function renderScrubberState() {
    const showScrubber = state.selectedDay !== "now";
    els.hourScrubberRow.hidden = !showScrubber;

    const isPeak = state.dayTimeMode === "peak";
    els.peakModeBtn.classList.toggle("active", isPeak);
    els.peakModeBtn.setAttribute("aria-pressed", String(isPeak));
    els.hourSlider.value = String(state.selectedHourNum);
    els.scrubberHourLabel.textContent = isPeak
      ? t().peakShort
      : `${String(state.selectedHourNum).padStart(2, "0")}:00`;
    els.scrubberHourLabel.classList.toggle("dimmed", isPeak);

    syncLayoutMetrics();
  }

  function renderFilterPills() {
    const tr = t();
    const options = [
      { id: "all", label: tr.filterAll },
      { id: "river", label: tr.filterRiver },
      { id: "reservoir", label: tr.filterReservoir },
      { id: "favorites", label: tr.filterFavs },
    ];

    const html = options
      .map((opt) => {
        const active = state.waterFilter === opt.id;
        return `
          <button
            type="button"
            class="filter-pill ${active ? "active" : ""}"
            data-filter="${opt.id}"
            aria-pressed="${active}"
          >
            ${escapeHtml(opt.label)}
          </button>
        `;
      })
      .join("");

    [els.dockWaterFilter, els.leaderboardWaterFilter].forEach((container) => {
      if (!container) return;
      container.innerHTML = html;
      container.querySelectorAll(".filter-pill").forEach((btn) => {
        btn.addEventListener("click", () => setWaterFilter(btn.dataset.filter));
      });
    });
  }

  /* -------------------- State Mutators -------------------- */

  function setLanguage(lang) {
    if (lang !== "pt" && lang !== "en") return;
    state.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      /* ignore */
    }
    renderLanguageControls();
    rebuildLayerControl();
    if (!state.forecast) return;
    renderSpeciesSelector();
    renderDayTabs();
    renderFilterPills();
    renderMarkers();
    if (state.leaderboardOpen) renderLeaderboard();
    if (state.selectedSpotId) renderDetailPanel(state.selectedSpotId);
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
    if (state.leaderboardOpen) renderLeaderboard();
    if (state.selectedSpotId) renderDetailPanel(state.selectedSpotId);
  }

  function setSelectedDay(dayKey) {
    state.selectedDay = dayKey;
    state.inspectedHourTime = null;
    if (dayKey !== "now") {
      state.dayTimeMode = "peak";
    }
    renderDayTabs();
    renderMarkers();
    if (state.leaderboardOpen) renderLeaderboard();
    if (state.selectedSpotId) renderDetailPanel(state.selectedSpotId);
  }

  function setWaterFilter(filterId) {
    state.waterFilter = filterId;
    renderFilterPills();
    renderMarkers();
    if (state.leaderboardOpen) renderLeaderboard();
  }

  function toggleFavorite(spotId) {
    if (state.favorites.has(spotId)) {
      state.favorites.delete(spotId);
    } else {
      state.favorites.add(spotId);
    }
    saveFavorites(state.favorites);
    renderMarkers();
    if (state.leaderboardOpen) renderLeaderboard();
    if (state.selectedSpotId === spotId) updateFavoriteButton(spotId);
  }

  function updateFavoriteButton(spotId) {
    const isFav = state.favorites.has(spotId);
    els.favSpotBtn.textContent = isFav ? "★" : "☆";
    els.favSpotBtn.classList.toggle("favorited", isFav);
    els.favSpotBtn.setAttribute("aria-pressed", String(isFav));
  }

  /* -------------------- Top Spots Leaderboard Drawer -------------------- */

  function toggleLeaderboard(forceOpen) {
    const nextOpen = forceOpen !== undefined ? forceOpen : !state.leaderboardOpen;
    state.leaderboardOpen = nextOpen;

    els.leaderboardToggleBtn.classList.toggle("active", nextOpen);
    els.leaderboardToggleBtn.setAttribute("aria-expanded", String(nextOpen));
    els.leaderboardPanel.classList.toggle("open", nextOpen);
    els.leaderboardPanel.setAttribute("aria-hidden", String(!nextOpen));

    const isMobile = window.innerWidth <= 768;
    if (nextOpen) {
      if (isMobile && state.selectedSpotId) closeDetailPanel();
      renderLeaderboard();
      showBackdrop();
    } else if (!state.selectedSpotId) {
      hideBackdrop();
    }
  }

  function renderLeaderboard() {
    if (!state.forecast) return;
    const profile = state.forecast.species_profiles[state.selectedSpecies];
    const speciesName = getSpeciesDisplayName(profile, true);
    const days = state.forecast.spots?.[0]?.daily || [];
    const dayIdx = days.findIndex((d) => d.date === state.selectedDay);
    const timeLabel =
      state.selectedDay === "now"
        ? t().now
        : state.dayTimeMode === "peak"
          ? `${formatDayLabel(state.selectedDay, dayIdx)} · ${t().peakShort}`
          : `${formatDayLabel(state.selectedDay, dayIdx)} · ${String(state.selectedHourNum).padStart(2, "0")}:00`;

    els.leaderboardSubtitle.textContent = `${speciesName} · ${timeLabel}`;

    const spots = (state.forecast.spots || []).filter(spotMatchesFilter);
    if (spots.length === 0) {
      els.leaderboardBody.innerHTML = `<div class="lb-empty">${
        state.waterFilter === "favorites" ? t().lbEmptyFavs : t().lbEmptyFilter
      }</div>`;
      return;
    }

    const ranked = spots
      .map((spot) => {
        const active = getActiveHourForSpot(spot, state.selectedSpecies);
        return {
          spot,
          score: active.score,
          hour: active.hour,
          isFav: state.favorites.has(spot.id),
        };
      })
      .sort((a, b) => {
        // Favorites first only when score ties, otherwise highest score first
        const sa = a.score ?? -1;
        const sb = b.score ?? -1;
        if (sb !== sa) return sb - sa;
        return (b.isFav ? 1 : 0) - (a.isFav ? 1 : 0);
      });

    els.leaderboardBody.innerHTML = ranked
      .map((entry, idx) => {
        const { spot, score, hour, isFav } = entry;
        const scoreCls = getScoreClass(score);
        const typeLabel = spot.type === "river" ? t().river : t().reservoir;
        const wt = (hour?.water_temp_c ?? hour?.temp_c ?? 0).toFixed(1);
        const wind = `${Math.round(hour?.wind_kmh ?? 0)}km/h${hour?.wind_dir && hour.wind_dir !== "--" ? " " + hour.wind_dir : ""}`;
        const timeStr = hour ? hour.time.slice(11, 16) : "--:--";
        const isActive = spot.id === state.selectedSpotId;

        return `
          <button type="button" class="lb-card ${isActive ? "active" : ""}" data-lb-spot="${escapeHtml(spot.id)}">
            <span class="lb-rank">#${idx + 1}</span>
            <div class="lb-info">
              <div class="lb-title-row">
                <span class="lb-spot-name">${escapeHtml(spot.name)}</span>
                ${isFav ? '<span class="lb-fav-star" aria-hidden="true">★</span>' : ""}
              </div>
              <div class="lb-meta">
                <span>${escapeHtml(typeLabel)}</span>
                <span>· ${timeStr}</span>
                <span>· H₂O ${wt}°</span>
                <span>· ${escapeHtml(wind)}</span>
              </div>
            </div>
            <div class="lb-score ${scoreCls}">${score !== null ? score : "—"}</div>
          </button>
        `;
      })
      .join("");

    els.leaderboardBody.querySelectorAll("[data-lb-spot]").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.dataset.lbSpot;
        if (window.innerWidth <= 768) toggleLeaderboard(false);
        selectSpot(id);
      });
    });
  }

  /* -------------------- Detail Panel / Drawer -------------------- */

  function showBackdrop() {
    els.panelBackdrop.hidden = false;
    requestAnimationFrame(() => els.panelBackdrop.classList.add("visible"));
  }

  function hideBackdrop() {
    els.panelBackdrop.classList.remove("visible");
    setTimeout(() => {
      if (!state.selectedSpotId && !state.leaderboardOpen) {
        els.panelBackdrop.hidden = true;
      }
    }, 220);
  }

  function selectSpot(spotId) {
    state.selectedSpotId = spotId;
    state.inspectedHourTime = null;
    renderMarkers();
    renderDetailPanel(spotId);
    openDetailPanel();
    if (state.leaderboardOpen) renderLeaderboard();

    const spot = state.forecast.spots.find((s) => s.id === spotId);
    if (spot) {
      const isMobile = window.innerWidth <= 768;
      const zoom = Math.max(state.map.getZoom(), 10);
      const targetPoint = state.map.project([spot.lat, spot.lon], zoom);
      const offsetPoint = isMobile
        ? targetPoint.add([0, 120])
        : targetPoint.add([160, 0]);
      const targetLatLng = state.map.unproject(offsetPoint, zoom);
      state.map.setView(targetLatLng, zoom, { animate: true, duration: 0.35 });
    }
  }

  function openDetailPanel() {
    els.detailPanel.classList.add("open");
    els.detailPanel.setAttribute("aria-hidden", "false");
    els.app.classList.add("detail-open");
    showBackdrop();
  }

  function closeDetailPanel() {
    state.selectedSpotId = null;
    state.inspectedHourTime = null;
    els.detailPanel.classList.remove("open");
    els.detailPanel.setAttribute("aria-hidden", "true");
    els.app.classList.remove("detail-open");
    if (!state.leaderboardOpen) hideBackdrop();
    renderMarkers();
    if (state.leaderboardOpen) renderLeaderboard();
  }

  function renderBreakdownSection(breakdownValues, breakdownKeys) {
    if (!breakdownValues || !breakdownKeys) return "";
    const tr = t();
    const items = breakdownKeys.map((key, idx) => ({
      key,
      label: tr.factors[key] || key,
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

    const joinWord = state.lang === "pt" ? " e " : " & ";
    let summary = "";
    if (topDrivers.length && limiters.length) {
      summary = tr.boostedAndHeld(topDrivers.join(joinWord), limiters[0]);
    } else if (topDrivers.length) {
      summary = tr.strongestFactors(topDrivers.join(joinWord));
    } else if (limiters.length) {
      summary = tr.mainLimiter(limiters[0]);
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
          <span>${escapeHtml(tr.whyThisScore)}</span>
          <span>${escapeHtml(tr.sixFactorModel)}</span>
        </h3>
        ${summary ? `<p class="breakdown-summary">${escapeHtml(summary)}</p>` : ""}
        <div class="factor-grid">${barsHtml}</div>
      </section>
    `;
  }

  function renderDetailPanel(spotId) {
    const spot = state.forecast.spots.find((s) => s.id === spotId);
    if (!spot) return;

    const tr = t();
    const tz = state.forecast.timezone || "Europe/Lisbon";
    const profile = state.forecast.species_profiles[state.selectedSpecies];
    const hasSpecies = spot.species.includes(state.selectedSpecies);

    // Determine timeline slice (next 24h when "now", or full 24h of selected day)
    let timelineHours = [];
    let timelineHeading = tr.timelineNext24;
    if (state.selectedDay === "now") {
      const startIdx = findCurrentHourIndex(spot.hourly, tz);
      timelineHours = spot.hourly.slice(startIdx, startIdx + 24);
    } else {
      timelineHours = spot.hourly.filter((h) => h.time.startsWith(state.selectedDay));
      const dayIdx = spot.daily.findIndex((d) => d.date === state.selectedDay);
      timelineHeading = tr.timelineDay(formatDayLabel(state.selectedDay, dayIdx));
    }

    const defaultActive = getActiveHourForSpot(spot, state.selectedSpecies);
    const inspectedHour = state.inspectedHourTime
      ? timelineHours.find((h) => h.time === state.inspectedHourTime)
      : null;
    const displayHour = inspectedHour || defaultActive.hour || timelineHours[0];
    if (!displayHour) return;

    const activeDate = displayHour.time.slice(0, 10);
    const dayInfo = spot.daily.find((d) => d.date === activeDate) || spot.daily[0];
    const currentScore = hasSpecies ? displayHour.scores[state.selectedSpecies] : null;
    const scoreClass = getScoreClass(currentScore);
    const isGoldenNow =
      displayHour.light_phase === "dawn" || displayHour.light_phase === "dusk";

    // Header
    els.spotTypeBadge.textContent = spot.type === "river" ? tr.river : tr.reservoir;
    els.spotName.textContent = spot.name;
    els.spotMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lon}`;
    els.spotMapsLink.textContent = `${spot.lat.toFixed(3)}, ${spot.lon.toFixed(3)} ↗`;
    updateFavoriteButton(spot.id);

    // Best hour in visible timeline
    let bestInSlice = null;
    if (hasSpecies) {
      timelineHours.forEach((h) => {
        const s = h.scores[state.selectedSpecies];
        if (bestInSlice === null || s > bestInSlice.score) {
          bestInSlice = { time: h.time, score: s };
        }
      });
    }

    const sunriseStr = dayInfo ? dayInfo.sunrise.slice(11, 16) : "--:--";
    const sunsetStr = dayInfo ? dayInfo.sunset.slice(11, 16) : "--:--";
    const moonPhase = formatMoonPhase(dayInfo?.moon_phase);
    const moonIllum = dayInfo?.moon_illumination_pct;
    const solunarMajorText = formatCompactHours(dayInfo?.solunar_major);

    const pressureTrend = formatPressureTrend(
      displayHour.pressure_diff_3h,
      displayHour.pressure_diff_12h
    );
    const waterTemp = displayHour.water_temp_c ?? displayHour.temp_c;
    const wtTrend = displayHour.water_temp_trend_3d ?? 0;
    const wtTrendSign = wtTrend > 0 ? "+" : "";
    const precipMm = displayHour.precip_mm ?? 0;
    const rain48hMm = displayHour.rain_48h_mm ?? 0;
    const rainStatus = formatRainStatus(precipMm, rain48hMm, spot.type);
    const windDir =
      displayHour.wind_dir && displayHour.wind_dir !== "--" ? ` ${displayHour.wind_dir}` : "";
    const solunarPeriod = displayHour.solunar_period || "none";

    const seasonInfo = evaluateSeasonForDate(activeDate, spot.type, profile);
    const seasonStatus = seasonInfo.status;

    const breakdownKeys = state.forecast.breakdown_keys || [
      "temp",
      "pressure",
      "light",
      "wind",
      "rain",
      "solunar",
    ];
    const currentBreakdown = hasSpecies
      ? displayHour.breakdowns?.[state.selectedSpecies]
      : null;

    let html = "";

    if (inspectedHour) {
      html += `
        <div class="inspect-banner">
          <span>${escapeHtml(tr.inspectingBanner(`${inspectedHour.time.slice(5, 10)} ${inspectedHour.time.slice(11, 16)}`))}</span>
          <button type="button" class="inspect-reset-btn" id="reset-inspect-btn">${escapeHtml(tr.resetInspect)}</button>
        </div>
      `;
    }

    html += `
      <section class="hero-card">
        <div class="score-circle ${scoreClass}">
          <span class="score-num">${currentScore !== null ? currentScore : "—"}</span>
          <span class="score-sub">${currentScore !== null ? "/ 100" : "N/A"}</span>
        </div>
        <div class="hero-details">
          <div class="hero-species">${escapeHtml(getSpeciesDisplayName(profile, false))}</div>
          <div class="hero-rating">
            <span>${escapeHtml(getScoreLabel(currentScore))}</span>
            <span class="phase-pill ${isGoldenNow ? "golden" : ""}">
              ${escapeHtml(formatLightPhase(displayHour.light_phase))}
            </span>
            ${
              solunarPeriod !== "none"
                ? `<span class="phase-pill solunar">◐ ${escapeHtml(solunarPeriod === "major" ? tr.solunarMajor : tr.solunarMinor)}</span>`
                : ""
            }
          </div>
          <div class="sun-row">
            <span>${escapeHtml(tr.sunrise)} ${sunriseStr}</span>
            <span>${escapeHtml(tr.sunset)} ${sunsetStr}</span>
            ${moonPhase ? `<span>${escapeHtml(moonPhase)} (${moonIllum}%)</span>` : ""}
          </div>
          ${
            bestInSlice
              ? `<div class="best-window-chip">${escapeHtml(tr.bestDayWindow(bestInSlice.time.slice(11, 16), bestInSlice.score))}</div>`
              : ""
          }
        </div>
      </section>
    `;

    if (!hasSpecies) {
      const availableBtns = spot.species
        .map((id) => {
          const name = getSpeciesDisplayName(state.forecast.species_profiles[id], true);
          return `<button type="button" class="quick-species-btn" data-switch-species="${escapeHtml(id)}">${escapeHtml(tr.viewSpecies(name))}</button>`;
        })
        .join("");

      html += `
        <section class="na-notice">
          ${tr.notListedIntro(escapeHtml(getSpeciesDisplayName(profile, true)), escapeHtml(spot.name))}
          <div class="na-quick-picks">${availableBtns}</div>
        </section>
      `;
    }

    const legalCardClass =
      seasonStatus === "closed" ? "legal-card legal-closed" : "legal-card";
    const seasonBadgeHtml =
      seasonStatus === "closed"
        ? `<span class="season-pill season-closed">${escapeHtml(tr.closedSeasonActive)}</span>`
        : seasonStatus === "advisory"
          ? `<span class="season-pill season-advisory">${escapeHtml(tr.checkLocalSeason)}</span>`
          : "";

    html += `
      <section class="${legalCardClass}" role="note">
        <span class="legal-icon" aria-hidden="true">⚖</span>
        <div>
          <div class="legal-header-row">
            <span class="legal-label">${escapeHtml(tr.legalNoteTitle)}</span>
            ${seasonBadgeHtml}
          </div>
          ${escapeHtml(getLegalNote(profile))}
        </div>
      </section>
    `;

    if (hasSpecies && currentBreakdown) {
      html += renderBreakdownSection(currentBreakdown, breakdownKeys);
    }

    html += `
      <section>
        <h3 class="section-heading">
          <span>${escapeHtml(tr.conditionsHeading)}</span>
          <span>${displayHour.time.slice(11, 16)} Lisbon</span>
        </h3>
        <div class="weather-grid">
          <div class="weather-tile">
            <div class="weather-label">${escapeHtml(tr.estWaterTemp)}</div>
            <div class="weather-value">${waterTemp.toFixed(1)}°C</div>
            <div class="weather-sub">${escapeHtml(tr.airLabel)} ${displayHour.temp_c.toFixed(1)}°C · ${wtTrendSign}${wtTrend.toFixed(1)}° / 3d</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">${escapeHtml(tr.barometricPressure)}</div>
            <div class="weather-value">${displayHour.pressure_hpa.toFixed(1)} hPa</div>
            <div class="weather-sub ${pressureTrend.cls}">${escapeHtml(pressureTrend.text)}</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">${escapeHtml(tr.wind)}</div>
            <div class="weather-value">${displayHour.wind_kmh.toFixed(1)} km/h${escapeHtml(windDir)}</div>
            <div class="weather-sub">${escapeHtml(displayHour.wind_kmh >= 5 && displayHour.wind_kmh <= 18 ? tr.idealChop : displayHour.wind_kmh < 5 ? tr.calmSurface : tr.strongWind)}</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">${escapeHtml(tr.rainRunoff)}</div>
            <div class="weather-value">${precipMm.toFixed(1)} mm/h</div>
            <div class="weather-sub ${rainStatus.cls}">${escapeHtml(rainStatus.text)}</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">${escapeHtml(tr.cloudCover)}</div>
            <div class="weather-value">${displayHour.cloud_cover_pct}%</div>
            <div class="weather-sub">${escapeHtml(tr.optWater)}: ${profile.opt_temp_min}–${profile.opt_temp_max}°C</div>
          </div>
          <div class="weather-tile">
            <div class="weather-label">${escapeHtml(tr.moonSolunar)}</div>
            <div class="weather-value">${moonPhase ? escapeHtml(moonPhase) : "—"}</div>
            <div class="weather-sub">${escapeHtml(tr.majorLabel)}: ${escapeHtml(solunarMajorText)}</div>
          </div>
        </div>
      </section>
    `;

    if (hasSpecies && timelineHours.length > 0) {
      const peakThreshold = Math.max(75, (bestInSlice?.score ?? 100) - 3);

      const sparkBars = timelineHours
        .map((h) => {
          const s = h.scores[state.selectedSpecies];
          const cls = getScoreClass(s);
          const isPeak = s >= peakThreshold && s === bestInSlice.score;
          const isInspected = h.time === displayHour.time;
          return `
            <div class="spark-col" data-inspect-hour="${escapeHtml(h.time)}" title="${h.time.slice(11, 16)} — Score ${s}">
              <div class="spark-bar ${cls} ${isPeak ? "is-peak" : ""} ${isInspected ? "is-inspected" : ""}" style="height: ${Math.max(8, s)}%"></div>
            </div>
          `;
        })
        .join("");

      const rows = timelineHours
        .map((h, idx) => {
          const s = h.scores[state.selectedSpecies];
          const cls = getScoreClass(s);
          const isGolden = h.light_phase === "dawn" || h.light_phase === "dusk";
          const isBest = s >= peakThreshold && s >= bestInSlice.score - 2;
          const isInspected = h.time === displayHour.time;
          const isNewDay =
            idx > 0 && h.time.slice(0, 10) !== timelineHours[idx - 1].time.slice(0, 10);
          const pSign = h.pressure_diff_3h > 0 ? "+" : "";

          const rowClasses = [
            isInspected ? "row-inspected" : "",
            !isInspected && isBest ? "row-best" : !isInspected && isGolden ? "row-golden" : "",
          ]
            .filter(Boolean)
            .join(" ");

          const isMajor = h.solunar_period === "major";
          const subParts = [];
          if (state.selectedDay === "now" && idx === 0) subParts.push(tr.now);
          else if (isNewDay) subParts.push(h.time.slice(5, 10));
          if (isGolden) subParts.push(h.light_phase === "dawn" ? tr.dawnShort : tr.duskShort);
          if (isMajor) subParts.push(tr.solunarTag);
          const subTag = subParts.join(" · ");
          const rainVal = (h.precip_mm ?? 0) > 0 ? `${h.precip_mm.toFixed(1)}mm` : "—";
          const windLabel = `${Math.round(h.wind_kmh)}${h.wind_dir && h.wind_dir !== "--" ? " " + h.wind_dir : ""}`;

          return `
            <tr class="${rowClasses}" data-inspect-hour="${escapeHtml(h.time)}">
              <td class="time-cell">
                ${h.time.slice(11, 16)}
                ${subTag ? `<span class="time-sub ${isGolden ? "golden-tag" : isMajor ? "solunar-tag" : ""}">${escapeHtml(subTag)}</span>` : ""}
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

      const firstTime = timelineHours[0].time.slice(11, 16);
      const midTime = timelineHours[Math.floor(timelineHours.length / 2)].time.slice(11, 16);
      const lastTime = timelineHours[timelineHours.length - 1].time.slice(11, 16);

      html += `
        <section>
          <h3 class="section-heading">
            <span>${escapeHtml(timelineHeading)}</span>
            <span>${escapeHtml(tr.clickHint)}</span>
          </h3>
          <div class="sparkbar-wrap">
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
                  <th>${escapeHtml(tr.thTime)}</th>
                  <th>${escapeHtml(tr.thScore)}</th>
                  <th>${escapeHtml(tr.thAir)}</th>
                  <th>${escapeHtml(tr.thDelta)}</th>
                  <th>${escapeHtml(tr.thRain)}</th>
                  <th>${escapeHtml(tr.thWind)}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }

    els.panelBody.innerHTML = html;

    // Bind interactive controls inside panel
    els.panelBody.querySelectorAll("[data-switch-species]").forEach((btn) => {
      btn.addEventListener("click", () => setSelectedSpecies(btn.dataset.switchSpecies));
    });

    els.panelBody.querySelectorAll("[data-inspect-hour]").forEach((el) => {
      el.addEventListener("click", () => {
        const hourTime = el.dataset.inspectHour;
        state.inspectedHourTime =
          hourTime === defaultActive.hour?.time ? null : hourTime;
        renderDetailPanel(spotId);
      });
    });

    const resetBtn = document.getElementById("reset-inspect-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.inspectedHourTime = null;
        renderDetailPanel(spotId);
      });
    }
  }

  /* -------------------- Bootstrap -------------------- */

  function bindGlobalEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
    });

    els.fitSpotsBtn.addEventListener("click", fitAllSpots);
    if (els.zoomHintPill) {
      els.zoomHintPill.addEventListener("click", () => state.map.zoomIn(2));
    }
    els.closePanelBtn.addEventListener("click", closeDetailPanel);
    els.drawerHandle.addEventListener("click", closeDetailPanel);
    els.leaderboardToggleBtn.addEventListener("click", () => toggleLeaderboard());
    els.closeLeaderboardBtn.addEventListener("click", () => toggleLeaderboard(false));
    els.leaderboardHandle.addEventListener("click", () => toggleLeaderboard(false));

    els.favSpotBtn.addEventListener("click", () => {
      if (state.selectedSpotId) toggleFavorite(state.selectedSpotId);
    });

    els.peakModeBtn.addEventListener("click", () => {
      state.dayTimeMode = state.dayTimeMode === "peak" ? "hour" : "peak";
      state.inspectedHourTime = null;
      renderScrubberState();
      renderMarkers();
      if (state.leaderboardOpen) renderLeaderboard();
      if (state.selectedSpotId) renderDetailPanel(state.selectedSpotId);
    });

    els.hourSlider.addEventListener("input", (e) => {
      state.selectedHourNum = parseInt(e.target.value, 10);
      state.dayTimeMode = "hour";
      state.inspectedHourTime = null;
      renderScrubberState();
      renderMarkers();
      if (state.leaderboardOpen) renderLeaderboard();
      if (state.selectedSpotId) renderDetailPanel(state.selectedSpotId);
    });

    els.panelBackdrop.addEventListener("click", () => {
      if (state.selectedSpotId) closeDetailPanel();
      if (state.leaderboardOpen) toggleLeaderboard(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (state.selectedSpotId) closeDetailPanel();
        else if (state.leaderboardOpen) toggleLeaderboard(false);
      }
    });

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(syncLayoutMetrics);
      ro.observe(els.topBar);
      ro.observe(els.bottomDock);
    }
    window.addEventListener("resize", syncLayoutMetrics);
  }

  async function init() {
    renderLanguageControls();
    initMap();
    bindGlobalEvents();
    syncLayoutMetrics();
    showStatus(t().loadingData);

    try {
      const response = await fetch(FORECAST_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      state.forecast = await response.json();
      hideStatus();

      renderLanguageControls();
      renderSpeciesSelector();
      renderDayTabs();
      renderFilterPills();
      renderMarkers();
      syncLayoutMetrics();
    } catch (err) {
      console.error("Failed to load forecast.json:", err);
      els.updatedBadge.textContent = t().dataUnavailable;
      showStatus(t().loadError);
    }
  }

  init();
})();
