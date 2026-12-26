(() => {
  const FORECAST_URL = "data/forecast.json";
  const DEFAULT_CENTER = [39.65, -8.15];
  const DEFAULT_ZOOM = 7;
  const STORAGE_LANG_KEY = "achapeixe_lang";
  const STORAGE_FAVS_KEY = "achapeixe_favorites";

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
      allSpecies: "All Species",
      predators: "Predators",
      nonPredators: "Non-Predators",
      speciesAtSpot: "Species at This Spot",
      activeOfTotal: (active, total) => `${active}/${total} active`,
      tapToFocus: "Click to inspect",
      seasonClosedShort: "Closed",
      seasonAdvisoryShort: "Season?",
      nearbySpots: "Nearby Spots",
      bestInRadius: (km) => `Best spot within ${km} km right now`,
      noNearbySpots: (km) => `No other spots within ${km} km. Try a wider radius.`,
      deltaPts: (n) => `+${n} pts`,
      deltaSpecies: (n) => `+${n} sp`,
      nearMe: "Near Me",
      locating: "Locating…",
      geoActive: "Using your GPS location",
      geoDenied: "Location access unavailable — showing default order.",
      geoUnsupported: "Geolocation is not supported in this browser.",
      sortOptimal: "Optimal",
      sortScore: "Best Score",
      sortSpecies: "Most Species",
      sortNearest: "Nearest",
      compareOptimal: "Compare / Optimal",
      matrixTitle: "Species × Location Matrix",
      matrixSpotsCount: (n) => `${n} spot${n === 1 ? "" : "s"}`,
      optLocationKicker: "Optimal Location (Variety + Score)",
      optCatchKicker: "Optimal Catch (Top Single Score)",
      goToSpot: "Go to Spot →",
      scopeLabel: "Scope",
      scopeAll: "All Portugal",
      scopeNearMe: "Near Me",
      scopeNearSpot: (name) => `Near ${name}`,
      radiusLabel: "Radius",
      radiusAll: "All",
      speciesCatLabel: "Species",
      sortLabel: "Sort",
      mxSortOptimal: "Optimal",
      mxSortCatch: "Top Catch",
      mxSortActive: "Active",
      mxSortDist: "Distance",
      mxColSpot: "Spot",
      mxColOptimal: "Optimal",
      mxColActive: "Active",
      mxEmpty: "No spots match these filters. Try widening the radius or changing filters.",
      mxClosedTip: "Closed season",
      mxAdvisoryTip: "Check local closed season",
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
      clusterTooltip: (count, best) =>
        best !== null
          ? `${count} spots · Best score: ${best} (click to zoom)`
          : `${count} spots (click to zoom)`,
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
      allSpecies: "Todas",
      predators: "Predadores",
      nonPredators: "Não-Predadores",
      speciesAtSpot: "Espécies Neste Local",
      activeOfTotal: (active, total) => `${active}/${total} ativas`,
      tapToFocus: "Clique para detalhar",
      seasonClosedShort: "Defeso",
      seasonAdvisoryShort: "Defeso?",
      nearbySpots: "Locais Próximos",
      bestInRadius: (km) => `Melhor local num raio de ${km} km agora`,
      noNearbySpots: (km) => `Sem outros locais num raio de ${km} km. Experimente aumentar o raio.`,
      deltaPts: (n) => `+${n} pts`,
      deltaSpecies: (n) => `+${n} esp`,
      nearMe: "Perto de Mim",
      locating: "A localizar…",
      geoActive: "A usar a sua localização GPS",
      geoDenied: "Localização indisponível — a mostrar ordem padrão.",
      geoUnsupported: "Geolocalização não suportada neste browser.",
      sortOptimal: "Ótimo",
      sortScore: "Melhor Score",
      sortSpecies: "Mais Espécies",
      sortNearest: "Mais Próximo",
      compareOptimal: "Comparar / Ótimo",
      matrixTitle: "Matriz Espécies × Locais",
      matrixSpotsCount: (n) => `${n} loca${n === 1 ? "l" : "is"}`,
      optLocationKicker: "Local Ótimo (Variedade + Score)",
      optCatchKicker: "Melhor Captura (Score Máximo)",
      goToSpot: "Ir para Local →",
      scopeLabel: "Área",
      scopeAll: "Todo Portugal",
      scopeNearMe: "Perto de Mim",
      scopeNearSpot: (name) => `Perto de ${name}`,
      radiusLabel: "Raio",
      radiusAll: "Todos",
      speciesCatLabel: "Espécies",
      sortLabel: "Ordenar",
      mxSortOptimal: "Ótimo",
      mxSortCatch: "Melhor Peixe",
      mxSortActive: "Ativas",
      mxSortDist: "Distância",
      mxColSpot: "Local",
      mxColOptimal: "Ótimo",
      mxColActive: "Ativas",
      mxEmpty: "Nenhum local corresponde a estes filtros. Tente aumentar o raio ou alterar os filtros.",
      mxClosedTip: "Período de defeso",
      mxAdvisoryTip: "Confirmar defeso local",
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
      clusterTooltip: (count, best) =>
        best !== null
          ? `${count} locais · Melhor score: ${best} (clique para aproximar)`
          : `${count} locais (clique para aproximar)`,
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
    selectedSpecies: "all", // "all" | speciesId
    focusedSpecies: null, // panel-level focused species override
    selectedSpotId: null,
    lastSelectedSpotId: null,
    selectedDay: "now", // "now" | "YYYY-MM-DD"
    dayTimeMode: "peak", // "peak" | "hour" (used when selectedDay !== "now")
    selectedHourNum: 12, // 0..23
    inspectedHourTime: null, // "YYYY-MM-DDTHH:00" when user clicks a timeline row/bar
    waterFilter: "all", // "all" | "river" | "reservoir" | "favorites"
    leaderboardSort: "optimal", // "optimal" | "score" | "species" | "nearest"
    nearbyRadiusKm: 50, // 25 | 50 | 75
    userLocation: null, // { lat, lon }
    userMarker: null,
    geoStatus: "idle", // "idle" | "loading" | "active" | "error"
    geoMessage: "",
    leaderboardOpen: false,
    matrixOpen: false,
    matrixScope: "all", // "all" | "near_me" | "near_spot"
    matrixRadiusKm: 50, // 30 | 50 | 100 | 0 (All)
    matrixCategory: "all", // "all" | "predator" | "non_predator"
    matrixSortKey: "optimal", // "optimal" | "catch" | "active" | "distance" | speciesId
    matrixSortDir: "desc", // "desc" | "asc"
    map: null,
    clusterGroup: null,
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
    leaderboardSortBar: document.getElementById("leaderboard-sort-bar"),
    nearMeBtn: document.getElementById("near-me-btn"),
    nearMeLabel: document.getElementById("near-me-label"),
    geoStatusNote: document.getElementById("geo-status-note"),
    hourScrubberRow: document.getElementById("hour-scrubber-row"),
    peakModeBtn: document.getElementById("peak-mode-btn"),
    scrubberHourLabel: document.getElementById("scrubber-hour-label"),
    hourSlider: document.getElementById("hour-slider"),
    fitSpotsBtn: document.getElementById("fit-spots-btn"),
    leaderboardToggleBtn: document.getElementById("leaderboard-toggle-btn"),
    leaderboardBtnLabel: document.getElementById("leaderboard-btn-label"),
    matrixToggleBtn: document.getElementById("matrix-toggle-btn"),
    matrixBtnLabel: document.getElementById("matrix-btn-label"),
    matrixModal: document.getElementById("matrix-modal"),
    matrixBackdrop: document.getElementById("matrix-backdrop"),
    closeMatrixBtn: document.getElementById("close-matrix-btn"),
    matrixTitle: document.getElementById("matrix-title"),
    matrixTimeBadge: document.getElementById("matrix-time-badge"),
    matrixCountBadge: document.getElementById("matrix-count-badge"),
    matrixSummary: document.getElementById("matrix-summary"),
    matrixControls: document.getElementById("matrix-controls"),
    matrixTableWrap: document.getElementById("matrix-table-wrap"),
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

  /* -------------------- Distance & Drive Time Utilities -------------------- */

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function estimateDrive(straightKm) {
    const roadKm = Math.max(1, Math.round(straightKm * 1.25));
    const mins = Math.max(2, Math.round((roadKm / 65) * 60));
    const timeStr =
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`
        : `~${mins} min`;
    return {
      roadKm,
      mins,
      shortKm: `~${roadKm} km`,
      label: `~${roadKm} km · ${timeStr}`,
    };
  }

  function getReferencePoint() {
    if (state.userLocation) {
      return { lat: state.userLocation.lat, lon: state.userLocation.lon, source: "gps" };
    }
    if (state.selectedSpotId && state.forecast) {
      const spot = state.forecast.spots.find((s) => s.id === state.selectedSpotId);
      if (spot) return { lat: spot.lat, lon: spot.lon, source: "spot", spotId: spot.id };
    }
    return null;
  }

  function requestUserLocation(autoSortNearest = true) {
    if (!navigator.geolocation) {
      state.geoStatus = "error";
      state.geoMessage = t().geoUnsupported;
      renderGeoControls();
      return;
    }

    state.geoStatus = "loading";
    state.geoMessage = "";
    renderGeoControls();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.userLocation = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        state.geoStatus = "active";
        state.geoMessage = t().geoActive;

        if (autoSortNearest) {
          state.leaderboardSort = "nearest";
        }

        if (state.map) {
          if (state.userMarker) state.map.removeLayer(state.userMarker);
          state.userMarker = L.circleMarker(
            [state.userLocation.lat, state.userLocation.lon],
            {
              radius: 7,
              color: "#ffffff",
              weight: 2.5,
              fillColor: "#38bdf8",
              fillOpacity: 1,
            }
          )
            .bindTooltip(t().nearMe)
            .addTo(state.map);

          state.map.setView(
            [state.userLocation.lat, state.userLocation.lon],
            Math.max(state.map.getZoom(), 9),
            { animate: true }
          );
        }

        renderGeoControls();
        renderLeaderboardSortPills();
        if (state.leaderboardOpen) renderLeaderboard();
        if (state.matrixOpen) renderMatrix();
      },
      () => {
        state.geoStatus = "error";
        state.geoMessage = t().geoDenied;
        renderGeoControls();
        if (state.matrixOpen) renderMatrix();
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }

  /* -------------------- Spot Filtering & Target Hour Resolution -------------------- */

  function spotMatchesFilter(spot) {
    if (state.waterFilter === "river") return spot.type === "river";
    if (state.waterFilter === "reservoir") return spot.type === "reservoir";
    if (state.waterFilter === "favorites") return state.favorites.has(spot.id);
    return true;
  }

  function getOpenCandidateSpecies(spot, dateStr) {
    const profiles = state.forecast.species_profiles || {};
    const strictlyOpen = spot.species.filter(
      (id) => evaluateSeasonForDate(dateStr, spot.type, profiles[id]).status === "open"
    );
    if (strictlyOpen.length > 0) return strictlyOpen;

    const notClosed = spot.species.filter(
      (id) => evaluateSeasonForDate(dateStr, spot.type, profiles[id]).status !== "closed"
    );
    return notClosed.length > 0 ? notClosed : spot.species;
  }

  function evaluateAllSpeciesAtHour(spot, hour) {
    const totalSpecies = spot.species.length;
    if (!hour || totalSpecies === 0) {
      return { score: null, bestSpeciesId: null, activeCount: 0, totalSpecies };
    }

    const dateStr = hour.time.slice(0, 10);
    const candidates = getOpenCandidateSpecies(spot, dateStr);

    let bestScore = null;
    let bestSpeciesId = null;
    let activeCount = 0;

    candidates.forEach((id) => {
      const s = hour.scores?.[id];
      if (s === null || s === undefined) return;
      if (s >= 70) activeCount += 1;
      if (bestScore === null || s > bestScore) {
        bestScore = s;
        bestSpeciesId = id;
      }
    });

    return { score: bestScore, bestSpeciesId, activeCount, totalSpecies };
  }

  function getActiveHourForSpot(spot, speciesId) {
    const tz = state.forecast.timezone || "Europe/Lisbon";
    const totalSpecies = spot.species.length;

    if (speciesId === "all") {
      if (state.selectedDay === "now") {
        const idx = findCurrentHourIndex(spot.hourly, tz);
        const hour = idx !== -1 ? spot.hourly[idx] : spot.hourly[0];
        const summary = evaluateAllSpeciesAtHour(spot, hour);
        return {
          hour,
          ...summary,
          badgeSub: summary.score !== null ? `${summary.activeCount}/${totalSpecies}` : "",
        };
      }

      const dayHours = spot.hourly.filter((h) => h.time.startsWith(state.selectedDay));
      if (dayHours.length === 0) {
        const fallback = spot.hourly[0];
        const summary = evaluateAllSpeciesAtHour(spot, fallback);
        return { hour: fallback, ...summary, badgeSub: "" };
      }

      if (state.dayTimeMode === "peak") {
        let bestHour = dayHours[0];
        let bestSummary = evaluateAllSpeciesAtHour(spot, bestHour);
        dayHours.forEach((h) => {
          const sum = evaluateAllSpeciesAtHour(spot, h);
          if ((sum.score ?? -1) > (bestSummary.score ?? -1)) {
            bestHour = h;
            bestSummary = sum;
          }
        });
        return {
          hour: bestHour,
          ...bestSummary,
          badgeSub: bestSummary.score !== null ? `${bestHour.time.slice(11, 13)}h` : "",
        };
      }

      const hh = String(state.selectedHourNum).padStart(2, "0");
      const exact = dayHours.find((h) => h.time.slice(11, 13) === hh) || dayHours[0];
      const summary = evaluateAllSpeciesAtHour(spot, exact);
      return {
        hour: exact,
        ...summary,
        badgeSub: summary.score !== null ? `${summary.activeCount}/${totalSpecies}` : "",
      };
    }

    const hasSpecies = spot.species.includes(speciesId);

    if (state.selectedDay === "now") {
      const idx = findCurrentHourIndex(spot.hourly, tz);
      const hour = idx !== -1 ? spot.hourly[idx] : spot.hourly[0];
      return {
        hour,
        score: hasSpecies && hour ? hour.scores[speciesId] : null,
        bestSpeciesId: hasSpecies ? speciesId : null,
        activeCount: null,
        totalSpecies,
        badgeSub: "",
      };
    }

    const dayHours = spot.hourly.filter((h) => h.time.startsWith(state.selectedDay));
    if (dayHours.length === 0) {
      const fallback = spot.hourly[0];
      return {
        hour: fallback,
        score: hasSpecies && fallback ? fallback.scores[speciesId] : null,
        bestSpeciesId: hasSpecies ? speciesId : null,
        activeCount: null,
        totalSpecies,
        badgeSub: "",
      };
    }

    if (state.dayTimeMode === "peak") {
      if (!hasSpecies) {
        const noon = dayHours.find((h) => h.time.endsWith("T12:00")) || dayHours[0];
        return {
          hour: noon,
          score: null,
          bestSpeciesId: null,
          activeCount: null,
          totalSpecies,
          badgeSub: "",
        };
      }
      let best = dayHours[0];
      dayHours.forEach((h) => {
        if (h.scores[speciesId] > best.scores[speciesId]) best = h;
      });
      return {
        hour: best,
        score: best.scores[speciesId],
        bestSpeciesId: speciesId,
        activeCount: null,
        totalSpecies,
        badgeSub: `${best.time.slice(11, 13)}h`,
      };
    }

    // Specific scrubbed hour
    const hh = String(state.selectedHourNum).padStart(2, "0");
    const exact = dayHours.find((h) => h.time.slice(11, 13) === hh) || dayHours[0];
    return {
      hour: exact,
      score: hasSpecies ? exact.scores[speciesId] : null,
      bestSpeciesId: hasSpecies ? speciesId : null,
      activeCount: null,
      totalSpecies,
      badgeSub: "",
    };
  }

  /* -------------------- Map Setup -------------------- */

  function createClusterIcon(cluster) {
    const count = cluster.getChildCount();
    const children = cluster.getAllChildMarkers();
    let bestScore = null;
    children.forEach((m) => {
      const s = m.options.spotScore;
      if (s !== null && s !== undefined && (bestScore === null || s > bestScore)) {
        bestScore = s;
      }
    });

    // Proportional diameter based on spot count (46px .. 84px)
    const size = Math.min(84, Math.max(46, Math.round(38 + Math.sqrt(count) * 10)));
    const fontSize = Math.min(20, Math.max(14, Math.round(size * 0.3)));
    const tooltip = t().clusterTooltip(count, bestScore);

    return L.divIcon({
      className: "spot-cluster-icon",
      iconSize: L.point(size, size),
      html: `<div class="spot-cluster-bubble" style="font-size:${fontSize}px" title="${escapeHtml(tooltip)}">${count}</div>`,
    });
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

    state.clusterGroup = L.markerClusterGroup({
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      spiderfyOnMaxZoom: true,
      animate: true,
      animateAddingMarkers: false,
      disableClusteringAtZoom: 10,
      maxClusterRadius: (zoom) => {
        if (zoom <= 6) return 110;
        if (zoom === 7) return 85;
        if (zoom === 8) return 60;
        return 42;
      },
      iconCreateFunction: createClusterIcon,
    });
    state.map.addLayer(state.clusterGroup);

    state.map.on("click", () => {
      if (state.selectedSpotId) closeDetailPanel();
    });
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
    if (!state.forecast || !state.clusterGroup) return;
    const spots = state.forecast.spots || [];
    const latLngs = spots.map((s) => [s.lat, s.lon]);

    const filteredSpots = spots.filter(spotMatchesFilter);
    const filteredIds = new Set(filteredSpots.map((s) => s.id));

    spots.forEach((spot) => {
      const visible = filteredIds.has(spot.id);
      const { score, badgeSub } = getActiveHourForSpot(spot, state.selectedSpecies);
      const isSelected = spot.id === state.selectedSpotId;
      const isFav = state.favorites.has(spot.id);
      const icon = createMarkerIcon(spot, score, badgeSub, isSelected, isFav);

      let marker = state.markersById.get(spot.id);
      if (!marker) {
        marker = L.marker([spot.lat, spot.lon], {
          icon,
          spotScore: score,
          zIndexOffset: isSelected ? 500 : score !== null ? score : 0,
        });
        marker.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          selectSpot(spot.id);
        });
        state.markersById.set(spot.id, marker);
      } else {
        marker.options.spotScore = score;
        marker.setIcon(icon);
        marker.setZIndexOffset(isSelected ? 500 : score !== null ? score : 0);
      }

      const inCluster = state.clusterGroup.hasLayer(marker);
      if (visible && !inCluster) {
        state.clusterGroup.addLayer(marker);
      } else if (!visible && inCluster) {
        state.clusterGroup.removeLayer(marker);
      }
    });

    state.clusterGroup.refreshClusters();

    if (latLngs.length > 0 && !state.spotsBounds) {
      state.spotsBounds = L.latLngBounds(latLngs);
      fitAllSpots();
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
    if (els.matrixBtnLabel) els.matrixBtnLabel.textContent = tr.compareOptimal;
    if (els.matrixTitle) els.matrixTitle.textContent = tr.matrixTitle;
    els.fitSpotsBtn.textContent = tr.centerMap;
    els.peakModeBtn.textContent = tr.peakWindow;
    renderGeoControls();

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

    if (
      state.selectedSpecies !== "all" &&
      !speciesIds.includes(state.selectedSpecies)
    ) {
      state.selectedSpecies = "all";
    }

    const predators = speciesIds.filter((id) => profiles[id].category !== "non_predator");
    const nonPredators = speciesIds.filter((id) => profiles[id].category === "non_predator");

    const allActive = state.selectedSpecies === "all";
    const allBtnHtml = `
      <button
        type="button"
        class="species-btn species-btn-all ${allActive ? "active" : ""}"
        data-species="all"
        aria-pressed="${allActive}"
      >
        ${escapeHtml(t().allSpecies)}
      </button>
      <span class="species-divider" aria-hidden="true"></span>
    `;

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
      allBtnHtml +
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

  function renderGeoControls() {
    const tr = t();
    if (els.nearMeBtn && els.nearMeLabel) {
      els.nearMeBtn.classList.toggle("active", state.geoStatus === "active");
      els.nearMeLabel.textContent =
        state.geoStatus === "loading" ? tr.locating : tr.nearMe;
    }
    if (els.geoStatusNote) {
      if (state.geoStatus === "error" && state.geoMessage) {
        els.geoStatusNote.textContent = state.geoMessage;
        els.geoStatusNote.classList.remove("info");
        els.geoStatusNote.hidden = false;
      } else if (state.geoStatus === "active") {
        els.geoStatusNote.textContent = tr.geoActive;
        els.geoStatusNote.classList.add("info");
        els.geoStatusNote.hidden = false;
      } else {
        els.geoStatusNote.hidden = true;
      }
    }
  }

  function renderLeaderboardSortPills() {
    if (!els.leaderboardSortBar) return;
    const tr = t();
    const refPoint = getReferencePoint();

    // If "nearest" was active but reference point disappeared, fall back to optimal
    if (state.leaderboardSort === "nearest" && !refPoint) {
      state.leaderboardSort = "optimal";
    }

    const options = [
      { id: "optimal", label: tr.sortOptimal },
      { id: "score", label: tr.sortScore },
      { id: "species", label: tr.sortSpecies },
      { id: "nearest", label: tr.sortNearest },
    ];

    els.leaderboardSortBar.innerHTML = options
      .map((opt) => {
        const active = state.leaderboardSort === opt.id;
        return `
          <button
            type="button"
            class="sort-pill ${active ? "active" : ""}"
            data-sort="${opt.id}"
            aria-pressed="${active}"
          >
            ${escapeHtml(opt.label)}
          </button>
        `;
      })
      .join("");

    els.leaderboardSortBar.querySelectorAll(".sort-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sortId = btn.dataset.sort;
        if (sortId === "nearest" && !getReferencePoint()) {
          requestUserLocation(true);
          return;
        }
        state.leaderboardSort = sortId;
        renderLeaderboardSortPills();
        if (state.leaderboardOpen) renderLeaderboard();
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
    renderLeaderboardSortPills();
    renderMarkers();
    if (state.leaderboardOpen) renderLeaderboard();
    if (state.selectedSpotId) renderDetailPanel(state.selectedSpotId);
    if (state.matrixOpen) renderMatrix();
  }

  function setSelectedSpecies(speciesId) {
    if (
      speciesId !== "all" &&
      !state.forecast?.species_profiles?.[speciesId]
    ) {
      return;
    }
    state.selectedSpecies = speciesId;
    state.focusedSpecies = null;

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
    if (state.matrixOpen) renderMatrix();
  }

  function setWaterFilter(filterId) {
    state.waterFilter = filterId;
    renderFilterPills();
    renderMarkers();
    if (state.leaderboardOpen) renderLeaderboard();
    if (state.matrixOpen) renderMatrix();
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
    const isAllMode = state.selectedSpecies === "all";
    const profiles = state.forecast.species_profiles || {};
    const speciesLabel = isAllMode
      ? t().allSpecies
      : getSpeciesDisplayName(profiles[state.selectedSpecies], true);
    const days = state.forecast.spots?.[0]?.daily || [];
    const dayIdx = days.findIndex((d) => d.date === state.selectedDay);
    const timeLabel =
      state.selectedDay === "now"
        ? t().now
        : state.dayTimeMode === "peak"
          ? `${formatDayLabel(state.selectedDay, dayIdx)} · ${t().peakShort}`
          : `${formatDayLabel(state.selectedDay, dayIdx)} · ${String(state.selectedHourNum).padStart(2, "0")}:00`;

    els.leaderboardSubtitle.textContent = `${speciesLabel} · ${timeLabel}`;

    const spots = (state.forecast.spots || []).filter(spotMatchesFilter);
    renderLeaderboardSortPills();
    if (spots.length === 0) {
      els.leaderboardBody.innerHTML = `<div class="lb-empty">${
        state.waterFilter === "favorites" ? t().lbEmptyFavs : t().lbEmptyFilter
      }</div>`;
      return;
    }

    const refPoint = getReferencePoint();

    const ranked = spots
      .map((spot) => {
        const active = getActiveHourForSpot(spot, state.selectedSpecies);
        // Compute open-season active count even in single-species mode for "Most Species" & "Optimal"
        const allAtHour = evaluateAllSpeciesAtHour(spot, active.hour);
        const activeCount = active.activeCount ?? allAtHour.activeCount;
        const distKm = refPoint
          ? haversineKm(refPoint.lat, refPoint.lon, spot.lat, spot.lon)
          : null;
        return {
          spot,
          score: active.score,
          hour: active.hour,
          bestSpeciesId: active.bestSpeciesId,
          activeCount,
          totalSpecies: active.totalSpecies,
          distKm,
          isFav: state.favorites.has(spot.id),
        };
      })
      .sort((a, b) => {
        const sa = a.score ?? -1;
        const sb = b.score ?? -1;

        if (state.leaderboardSort === "nearest" && a.distKm !== null && b.distKm !== null) {
          if (Math.abs(a.distKm - b.distKm) > 0.05) return a.distKm - b.distKm;
          return sb - sa;
        }
        if (state.leaderboardSort === "species") {
          if (b.activeCount !== a.activeCount) return b.activeCount - a.activeCount;
          return sb - sa;
        }
        if (state.leaderboardSort === "score") {
          if (sb !== sa) return sb - sa;
          return b.activeCount - a.activeCount;
        }
        // "optimal": balances peak score + active species count
        const optA = sa + a.activeCount * 3;
        const optB = sb + b.activeCount * 3;
        if (optB !== optA) return optB - optA;
        if (sb !== sa) return sb - sa;
        return (b.isFav ? 1 : 0) - (a.isFav ? 1 : 0);
      });

    els.leaderboardBody.innerHTML = ranked
      .map((entry, idx) => {
        const { spot, score, hour, bestSpeciesId, activeCount, totalSpecies, distKm, isFav } =
          entry;
        const scoreCls = getScoreClass(score);
        const typeLabel = spot.type === "river" ? t().river : t().reservoir;
        const wt = (hour?.water_temp_c ?? hour?.temp_c ?? 0).toFixed(1);
        const wind = `${Math.round(hour?.wind_kmh ?? 0)}km/h${hour?.wind_dir && hour.wind_dir !== "--" ? " " + hour.wind_dir : ""}`;
        const timeStr = hour ? hour.time.slice(11, 16) : "--:--";
        const isActive = spot.id === state.selectedSpotId;

        const topSpeciesName =
          isAllMode && bestSpeciesId && profiles[bestSpeciesId]
            ? getSpeciesDisplayName(profiles[bestSpeciesId], true)
            : "";
        const allModeMeta =
          isAllMode && topSpeciesName
            ? `<span class="lb-top-species">${escapeHtml(topSpeciesName)} · ${escapeHtml(t().activeOfTotal(activeCount ?? 0, totalSpecies))}</span>`
            : "";
        const distChip =
          distKm !== null && distKm > 0.2
            ? `<span class="lb-dist-chip">· ${escapeHtml(estimateDrive(distKm).shortKm)}</span>`
            : "";

        return `
          <button type="button" class="lb-card ${isActive ? "active" : ""}" data-lb-spot="${escapeHtml(spot.id)}">
            <span class="lb-rank">#${idx + 1}</span>
            <div class="lb-info">
              <div class="lb-title-row">
                <span class="lb-spot-name">${escapeHtml(spot.name)}</span>
                ${isFav ? '<span class="lb-fav-star" aria-hidden="true">★</span>' : ""}
              </div>
              <div class="lb-meta">
                ${allModeMeta}
                <span>${escapeHtml(typeLabel)}</span>
                ${distChip}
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

  function selectSpot(spotId, focusSpeciesId = null) {
    state.selectedSpotId = spotId;
    state.lastSelectedSpotId = spotId;
    state.inspectedHourTime = null;
    state.focusedSpecies = focusSpeciesId;
    renderMarkers();
    renderDetailPanel(spotId);
    openDetailPanel();
    if (state.leaderboardOpen) renderLeaderboard();

    const spot = state.forecast.spots.find((s) => s.id === spotId);
    const marker = state.markersById.get(spotId);
    if (spot) {
      const panWithOffset = () => {
        const isMobile = window.innerWidth <= 768;
        const zoom = Math.max(state.map.getZoom(), 10);
        const targetPoint = state.map.project([spot.lat, spot.lon], zoom);
        const offsetPoint = isMobile
          ? targetPoint.add([0, 120])
          : targetPoint.add([160, 0]);
        const targetLatLng = state.map.unproject(offsetPoint, zoom);
        state.map.setView(targetLatLng, zoom, { animate: true, duration: 0.35 });
      };

      if (marker && state.clusterGroup?.hasLayer(marker) && state.map.getZoom() < 10) {
        state.clusterGroup.zoomToShowLayer(marker, panWithOffset);
      } else {
        panWithOffset();
      }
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
    state.focusedSpecies = null;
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

  function renderSpotSpeciesSection(spot, displayHour, activeDate, focusedSpeciesId) {
    const tr = t();
    const profiles = state.forecast.species_profiles || {};
    if (!spot.species || spot.species.length === 0) return "";

    const rows = spot.species
      .map((id) => {
        const profile = profiles[id];
        const score = displayHour.scores?.[id] ?? null;
        const season = evaluateSeasonForDate(activeDate, spot.type, profile);
        return { id, profile, score, season };
      })
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

    const openSummary = evaluateAllSpeciesAtHour(spot, displayHour);

    const rowsHtml = rows
      .map(({ id, profile, score, season }) => {
        const isFocused = id === focusedSpeciesId;
        const scoreCls = getScoreClass(score);
        const name = getSpeciesDisplayName(profile, true);
        const seasonTag =
          season.status === "closed"
            ? `<span class="sp-season-tag sp-season-closed">${escapeHtml(tr.seasonClosedShort)}</span>`
            : season.status === "advisory"
              ? `<span class="sp-season-tag sp-season-advisory">${escapeHtml(tr.seasonAdvisoryShort)}</span>`
              : "";

        return `
          <button
            type="button"
            class="spot-species-row ${isFocused ? "focused" : ""}"
            data-focus-species="${escapeHtml(id)}"
            aria-pressed="${isFocused}"
          >
            <div class="sp-row-name-wrap">
              <span class="sp-row-name">${escapeHtml(name)}</span>
              ${seasonTag}
            </div>
            <div class="sp-row-bar-track" aria-hidden="true">
              <div class="sp-row-bar-fill ${scoreCls}" style="width: ${Math.max(4, score ?? 0)}%"></div>
            </div>
            <span class="score-pill ${scoreCls}">${score !== null ? score : "—"}</span>
          </button>
        `;
      })
      .join("");

    return `
      <section class="spot-species-card">
        <h3 class="section-heading">
          <span>${escapeHtml(tr.speciesAtSpot)}</span>
          <span>${escapeHtml(tr.activeOfTotal(openSummary.activeCount, openSummary.totalSpecies))} · ${escapeHtml(tr.tapToFocus)}</span>
        </h3>
        <div class="spot-species-list">${rowsHtml}</div>
      </section>
    `;
  }

  function renderNearbySpotsSection(currentSpot, displayHour) {
    const tr = t();
    const profiles = state.forecast.species_profiles || {};
    const radius = state.nearbyRadiusKm;
    const isAllMode = state.selectedSpecies === "all";
    const compareTime = displayHour.time;

    const evalAtCompareHour = (spot) => {
      const matchedHour =
        spot.hourly.find((h) => h.time === compareTime) ||
        getActiveHourForSpot(spot, state.selectedSpecies).hour;
      if (isAllMode) {
        return evaluateAllSpeciesAtHour(spot, matchedHour);
      }
      const has = spot.species.includes(state.selectedSpecies);
      const score = has && matchedHour ? matchedHour.scores[state.selectedSpecies] : null;
      const allInfo = evaluateAllSpeciesAtHour(spot, matchedHour);
      return {
        score,
        bestSpeciesId: has ? state.selectedSpecies : null,
        activeCount: allInfo.activeCount,
        totalSpecies: spot.species.length,
      };
    };

    const currentEval = evalAtCompareHour(currentSpot);
    const currentScore = currentEval.score ?? -1;
    const currentActive = currentEval.activeCount ?? 0;

    const neighbors = (state.forecast.spots || [])
      .filter((s) => s.id !== currentSpot.id)
      .map((spot) => {
        const straightKm = haversineKm(
          currentSpot.lat,
          currentSpot.lon,
          spot.lat,
          spot.lon
        );
        if (straightKm > radius) return null;
        const ev = evalAtCompareHour(spot);
        const scoreDelta =
          ev.score !== null && currentScore >= 0 ? ev.score - currentScore : 0;
        const activeDelta = (ev.activeCount ?? 0) - currentActive;
        const isBetter =
          ev.score !== null &&
          (scoreDelta > 0 || (isAllMode && scoreDelta === 0 && activeDelta > 0));
        return {
          spot,
          straightKm,
          drive: estimateDrive(straightKm),
          score: ev.score,
          bestSpeciesId: ev.bestSpeciesId,
          activeCount: ev.activeCount,
          totalSpecies: ev.totalSpecies,
          scoreDelta,
          activeDelta,
          isBetter,
        };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (a.isBetter !== b.isBetter) return a.isBetter ? -1 : 1;
        if (a.isBetter && b.isBetter) {
          if (b.scoreDelta !== a.scoreDelta) return b.scoreDelta - a.scoreDelta;
          if (b.activeDelta !== a.activeDelta) return b.activeDelta - a.activeDelta;
        }
        return a.straightKm - b.straightKm;
      });

    const anyBetter = neighbors.some((n) => n.isBetter);
    const shown = neighbors.slice(0, 4);

    const radiusBtns = [25, 50, 75]
      .map(
        (km) => `
          <button
            type="button"
            class="radius-pill ${km === radius ? "active" : ""}"
            data-nearby-radius="${km}"
            aria-pressed="${km === radius}"
          >
            ${km} km
          </button>
        `
      )
      .join("");

    const bestBannerHtml =
      neighbors.length > 0 && !anyBetter && currentEval.score !== null
        ? `<div class="nearby-best-banner">✓ ${escapeHtml(tr.bestInRadius(radius))}</div>`
        : "";

    const listHtml =
      shown.length === 0
        ? `<div class="nearby-empty">${escapeHtml(tr.noNearbySpots(radius))}</div>`
        : `<div class="nearby-list">${shown
            .map((item) => {
              const scoreCls = getScoreClass(item.score);
              const deltas = [];
              if (item.scoreDelta > 0) deltas.push(tr.deltaPts(item.scoreDelta));
              if (isAllMode && item.activeDelta > 0) {
                deltas.push(tr.deltaSpecies(item.activeDelta));
              }
              const deltaHtml = deltas.length
                ? `<span class="nearby-delta">${escapeHtml(deltas.join(" · "))}</span>`
                : "";
              const topSp =
                isAllMode && item.bestSpeciesId && profiles[item.bestSpeciesId]
                  ? `<span>· ${escapeHtml(getSpeciesDisplayName(profiles[item.bestSpeciesId], true))} (${item.activeCount}/${item.totalSpecies})</span>`
                  : "";

              return `
                <button
                  type="button"
                  class="nearby-row ${item.isBetter ? "is-better" : ""}"
                  data-nearby-spot="${escapeHtml(item.spot.id)}"
                >
                  <div class="nearby-info">
                    <div class="nearby-name-row">
                      <span class="nearby-name">${escapeHtml(item.spot.name)}</span>
                    </div>
                    <div class="nearby-meta">
                      <span class="nearby-drive">${escapeHtml(item.drive.label)}</span>
                      ${topSp}
                    </div>
                  </div>
                  <div class="nearby-right">
                    ${deltaHtml}
                    <span class="score-pill ${scoreCls}">${item.score !== null ? item.score : "—"}</span>
                  </div>
                </button>
              `;
            })
            .join("")}</div>`;

    return `
      <section class="nearby-card">
        <div class="nearby-header">
          <h3 class="section-heading"><span>${escapeHtml(tr.nearbySpots)}</span></h3>
          <div class="radius-pills" role="group" aria-label="Nearby radius">${radiusBtns}</div>
        </div>
        ${bestBannerHtml}
        ${listHtml}
      </section>
    `;
  }

  function renderDetailPanel(spotId) {
    const spot = state.forecast.spots.find((s) => s.id === spotId);
    if (!spot) return;

    const tr = t();
    const tz = state.forecast.timezone || "Europe/Lisbon";
    const profiles = state.forecast.species_profiles || {};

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

    // Resolve panel-level focused species:
    // - If user clicked a species row inside this panel, honor state.focusedSpecies
    // - Else if global selectedSpecies is a specific species, focus that species
    // - Else ("all" mode), auto-focus the highest-scoring open-season species at displayHour
    let focusedSpeciesId = state.focusedSpecies;
    if (!focusedSpeciesId || !profiles[focusedSpeciesId]) {
      if (state.selectedSpecies !== "all") {
        focusedSpeciesId = state.selectedSpecies;
      } else {
        const allEval = evaluateAllSpeciesAtHour(spot, displayHour);
        focusedSpeciesId = allEval.bestSpeciesId || spot.species[0];
      }
    }

    const profile = profiles[focusedSpeciesId];
    if (!profile) return;
    const hasSpecies = spot.species.includes(focusedSpeciesId);

    const dayInfo = spot.daily.find((d) => d.date === activeDate) || spot.daily[0];
    const currentScore = hasSpecies ? displayHour.scores[focusedSpeciesId] : null;
    const scoreClass = getScoreClass(currentScore);
    const isGoldenNow =
      displayHour.light_phase === "dawn" || displayHour.light_phase === "dusk";

    // Header
    els.spotTypeBadge.textContent = spot.type === "river" ? tr.river : tr.reservoir;
    els.spotName.textContent = spot.name;
    els.spotMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lon}`;
    els.spotMapsLink.textContent = `${spot.lat.toFixed(3)}, ${spot.lon.toFixed(3)} ↗`;
    updateFavoriteButton(spot.id);

    // Best hour in visible timeline for the focused species
    let bestInSlice = null;
    if (hasSpecies) {
      timelineHours.forEach((h) => {
        const s = h.scores[focusedSpeciesId];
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
      ? displayHour.breakdowns?.[focusedSpeciesId]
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

    // Spot-First overview: ALL species at this spot ranked highest -> lowest
    html += renderSpotSpeciesSection(spot, displayHour, activeDate, focusedSpeciesId);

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
          const name = getSpeciesDisplayName(profiles[id], true);
          return `<button type="button" class="quick-species-btn" data-focus-species="${escapeHtml(id)}">${escapeHtml(tr.viewSpecies(name))}</button>`;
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

    // Nearby Alternatives ("Worth driving nearby?")
    html += renderNearbySpotsSection(spot, displayHour);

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
            <div class="weather-sub">${escapeHtml(displayHour.wind_kmh >= 8 && displayHour.wind_kmh <= 22 ? tr.idealChop : displayHour.wind_kmh < 8 ? tr.calmSurface : tr.strongWind)}</div>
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
          const s = h.scores[focusedSpeciesId];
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
          const s = h.scores[focusedSpeciesId];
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

    // Clicking any species row inside the spot panel switches focused species
    // for this spot only, without leaving "all" mode on the map.
    els.panelBody.querySelectorAll("[data-focus-species]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.focusedSpecies = btn.dataset.focusSpecies;
        renderDetailPanel(spotId);
      });
    });

    els.panelBody.querySelectorAll("[data-nearby-radius]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.nearbyRadiusKm = parseInt(btn.dataset.nearbyRadius, 10);
        renderDetailPanel(spotId);
      });
    });

    els.panelBody.querySelectorAll("[data-nearby-spot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectSpot(btn.dataset.nearbySpot);
      });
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

  /* -------------------- Species × Location Matrix Modal -------------------- */

  function getActiveTimeLabel() {
    if (state.selectedDay === "now") return t().now;
    const days = state.forecast?.spots?.[0]?.daily || [];
    const dayIdx = days.findIndex((d) => d.date === state.selectedDay);
    const dayLabel = formatDayLabel(state.selectedDay, dayIdx);
    return state.dayTimeMode === "peak"
      ? `${dayLabel} · ${t().peakShort}`
      : `${dayLabel} · ${String(state.selectedHourNum).padStart(2, "0")}:00`;
  }

  function openMatrixModal() {
    if (!state.forecast) return;
    state.matrixOpen = true;
    els.matrixModal.hidden = false;
    els.matrixToggleBtn.classList.add("active");
    els.matrixToggleBtn.setAttribute("aria-expanded", "true");
    renderMatrix();
  }

  function closeMatrixModal() {
    state.matrixOpen = false;
    els.matrixModal.hidden = true;
    els.matrixToggleBtn.classList.remove("active");
    els.matrixToggleBtn.setAttribute("aria-expanded", "false");
  }

  function getMatrixRefPoint() {
    if (state.matrixScope === "near_me" && state.userLocation) {
      return { lat: state.userLocation.lat, lon: state.userLocation.lon };
    }
    if (state.matrixScope === "near_spot") {
      const refId = state.selectedSpotId || state.lastSelectedSpotId;
      const refSpot = state.forecast.spots.find((s) => s.id === refId);
      if (refSpot) return { lat: refSpot.lat, lon: refSpot.lon, spot: refSpot };
    }
    return getReferencePoint();
  }

  function evaluateSpotForMatrix(spot, visibleSpeciesIds) {
    const tz = state.forecast.timezone || "Europe/Lisbon";
    const profiles = state.forecast.species_profiles || {};
    const cells = {};

    // Resolve hour(s) matching the bottom dock's active Day / Hour / Peak mode
    let sharedHour = null;
    let dayHours = null;
    if (state.selectedDay === "now") {
      const idx = findCurrentHourIndex(spot.hourly, tz);
      sharedHour = idx !== -1 ? spot.hourly[idx] : spot.hourly[0];
    } else {
      dayHours = spot.hourly.filter((h) => h.time.startsWith(state.selectedDay));
      if (state.dayTimeMode === "hour") {
        const hh = String(state.selectedHourNum).padStart(2, "0");
        sharedHour = dayHours.find((h) => h.time.slice(11, 13) === hh) || dayHours[0];
      }
    }

    const openEntries = [];
    let presentCount = 0;

    visibleSpeciesIds.forEach((spId) => {
      if (!spot.species.includes(spId)) {
        cells[spId] = null;
        return;
      }
      presentCount += 1;

      let chosenHour = sharedHour;
      if (!chosenHour && dayHours && dayHours.length > 0) {
        // Peak mode for a selected day: each species gets its peak hour of that day
        chosenHour = dayHours[0];
        dayHours.forEach((h) => {
          if ((h.scores?.[spId] ?? -1) > (chosenHour.scores?.[spId] ?? -1)) {
            chosenHour = h;
          }
        });
      }

      const score = chosenHour?.scores?.[spId] ?? null;
      const dateStr = chosenHour ? chosenHour.time.slice(0, 10) : state.selectedDay;
      const season = evaluateSeasonForDate(dateStr, spot.type, profiles[spId]);
      const cell = {
        score,
        time: chosenHour ? chosenHour.time.slice(11, 16) : "",
        seasonStatus: season.status,
      };
      cells[spId] = cell;

      if (score !== null && season.status !== "closed") {
        openEntries.push({ spId, score, time: cell.time });
      }
    });

    openEntries.sort((a, b) => b.score - a.score);
    const bestOpen = openEntries[0] || null;
    const top3 = openEntries.slice(0, 3);
    const avgTop3 =
      top3.length > 0
        ? top3.reduce((acc, item) => acc + item.score, 0) / top3.length
        : null;
    const activeCount = openEntries.filter((e) => e.score >= 70).length;

    return {
      spot,
      cells,
      presentCount,
      openEntries,
      bestOpenScore: bestOpen ? bestOpen.score : null,
      bestOpenSpeciesId: bestOpen ? bestOpen.spId : null,
      bestOpenTime: bestOpen ? bestOpen.time : "",
      avgTop3,
      activeCount,
    };
  }

  function renderMatrix() {
    if (!state.forecast || !state.matrixOpen) return;
    const tr = t();
    const profiles = state.forecast.species_profiles || {};
    const allSpeciesIds = Object.keys(profiles);

    const visibleSpeciesIds = allSpeciesIds.filter((id) => {
      if (state.matrixCategory === "predator") return profiles[id].category !== "non_predator";
      if (state.matrixCategory === "non_predator") return profiles[id].category === "non_predator";
      return true;
    });

    // Validate scope fallback if GPS / refSpot isn't available
    const refSpotId = state.selectedSpotId || state.lastSelectedSpotId;
    const refSpotObj = refSpotId
      ? state.forecast.spots.find((s) => s.id === refSpotId)
      : null;
    if (state.matrixScope === "near_spot" && !refSpotObj) {
      state.matrixScope = "all";
    }
    if (state.matrixScope === "near_me" && !state.userLocation) {
      state.matrixScope = "all";
    }

    const refPoint = getMatrixRefPoint();
    const isScopedRadius =
      state.matrixScope !== "all" && state.matrixRadiusKm > 0 && refPoint;

    // Filter spots by water/fav filter + optional geographic radius
    let filteredSpots = (state.forecast.spots || []).filter(spotMatchesFilter);
    if (isScopedRadius) {
      filteredSpots = filteredSpots.filter(
        (spot) =>
          haversineKm(refPoint.lat, refPoint.lon, spot.lat, spot.lon) <=
          state.matrixRadiusKm
      );
    }

    // Evaluate all filtered rows
    const rawRows = filteredSpots.map((spot) => {
      const ev = evaluateSpotForMatrix(spot, visibleSpeciesIds);
      const distKm = refPoint
        ? haversineKm(refPoint.lat, refPoint.lon, spot.lat, spot.lon)
        : null;
      return { ...ev, distKm };
    });

    const maxSpecies = Math.max(
      1,
      ...rawRows.map((r) => r.presentCount || 0)
    );

    const rows = rawRows.map((r) => {
      let optimalScore = null;
      if (r.bestOpenScore !== null && r.avgTop3 !== null) {
        const varietyPct = (r.activeCount / maxSpecies) * 100;
        optimalScore = Math.round(
          0.55 * r.avgTop3 + 0.30 * r.bestOpenScore + 0.15 * varietyPct
        );
      }
      return { ...r, optimalScore };
    });

    // Extract instant recommendations: Optimal Location & Optimal Catch
    let bestLocationRow = null;
    let bestCatch = null;

    rows.forEach((r) => {
      if (r.optimalScore !== null) {
        if (
          !bestLocationRow ||
          r.optimalScore > bestLocationRow.optimalScore ||
          (r.optimalScore === bestLocationRow.optimalScore &&
            r.activeCount > bestLocationRow.activeCount)
        ) {
          bestLocationRow = r;
        }
      }
      if (r.bestOpenScore !== null) {
        if (
          !bestCatch ||
          r.bestOpenScore > bestCatch.score ||
          (r.bestOpenScore === bestCatch.score &&
            (r.optimalScore ?? 0) > (bestCatch.row.optimalScore ?? 0))
        ) {
          bestCatch = {
            row: r,
            spot: r.spot,
            speciesId: r.bestOpenSpeciesId,
            score: r.bestOpenScore,
            time: r.bestOpenTime,
          };
        }
      }
    });

    // Sort rows according to active sort key & direction
    const sortKey = state.matrixSortKey;
    const dir = state.matrixSortDir === "asc" ? 1 : -1;

    rows.sort((a, b) => {
      if (sortKey === "distance") {
        const da = a.distKm ?? 99999;
        const db = b.distKm ?? 99999;
        if (Math.abs(da - db) > 0.05) return (da - db) * (state.matrixSortDir === "desc" ? -1 : 1);
        return (b.optimalScore ?? -1) - (a.optimalScore ?? -1);
      }
      if (sortKey === "optimal") {
        const va = a.optimalScore ?? -1;
        const vb = b.optimalScore ?? -1;
        if (va !== vb) return (va - vb) * dir;
        return (b.activeCount - a.activeCount);
      }
      if (sortKey === "catch") {
        const va = a.bestOpenScore ?? -1;
        const vb = b.bestOpenScore ?? -1;
        if (va !== vb) return (va - vb) * dir;
        return (b.optimalScore ?? -1) - (a.optimalScore ?? -1);
      }
      if (sortKey === "active") {
        if (a.activeCount !== b.activeCount) return (a.activeCount - b.activeCount) * dir;
        return (b.optimalScore ?? -1) - (a.optimalScore ?? -1);
      }
      // Sorting by an individual species column
      const ca = a.cells[sortKey];
      const cb = b.cells[sortKey];
      const va = ca && ca.seasonStatus !== "closed" ? (ca.score ?? -1) : -2;
      const vb = cb && cb.seasonStatus !== "closed" ? (cb.score ?? -1) : -2;
      if (va !== vb) return (va - vb) * dir;
      return (b.optimalScore ?? -1) - (a.optimalScore ?? -1);
    });

    // Update header badges
    els.matrixTimeBadge.textContent = getActiveTimeLabel();
    els.matrixCountBadge.textContent = tr.matrixSpotsCount(rows.length);

    // Render Top Summary Banner
    const locDistText =
      bestLocationRow && bestLocationRow.distKm !== null && bestLocationRow.distKm > 0.2
        ? `<span>· ${escapeHtml(estimateDrive(bestLocationRow.distKm).label)}</span>`
        : "";
    const catchDistText =
      bestCatch && bestCatch.row.distKm !== null && bestCatch.row.distKm > 0.2
        ? `<span>· ${escapeHtml(estimateDrive(bestCatch.row.distKm).label)}</span>`
        : "";

    const locCardHtml = bestLocationRow
      ? `
        <div class="rec-card rec-location">
          <div class="rec-info">
            <div class="rec-kicker">★ ${escapeHtml(tr.optLocationKicker)}</div>
            <div class="rec-main">${escapeHtml(bestLocationRow.spot.name)}</div>
            <div class="rec-sub">
              <span>${escapeHtml(tr.activeOfTotal(bestLocationRow.activeCount, bestLocationRow.presentCount))}</span>
              ${locDistText}
            </div>
          </div>
          <div class="rec-actions">
            <span class="mx-opt-badge ${getScoreClass(bestLocationRow.optimalScore)}">${bestLocationRow.optimalScore}</span>
            <button type="button" class="rec-go-btn" data-mx-jump-spot="${escapeHtml(bestLocationRow.spot.id)}">${escapeHtml(tr.goToSpot)}</button>
          </div>
        </div>
      `
      : `<div class="rec-card"><div class="rec-info"><div class="rec-kicker">${escapeHtml(tr.optLocationKicker)}</div><div class="rec-main">—</div></div></div>`;

    const catchCardHtml = bestCatch
      ? `
        <div class="rec-card rec-catch">
          <div class="rec-info">
            <div class="rec-kicker">⚡ ${escapeHtml(tr.optCatchKicker)}</div>
            <div class="rec-main">${escapeHtml(getSpeciesDisplayName(profiles[bestCatch.speciesId], true))} · ${escapeHtml(bestCatch.spot.name)}</div>
            <div class="rec-sub">
              <span>${bestCatch.time ? `${bestCatch.time} Lisbon` : ""}</span>
              ${catchDistText}
            </div>
          </div>
          <div class="rec-actions">
            <span class="mx-opt-badge ${getScoreClass(bestCatch.score)}">${bestCatch.score}</span>
            <button
              type="button"
              class="rec-go-btn"
              data-mx-jump-spot="${escapeHtml(bestCatch.spot.id)}"
              data-mx-jump-species="${escapeHtml(bestCatch.speciesId)}"
            >${escapeHtml(tr.goToSpot)}</button>
          </div>
        </div>
      `
      : `<div class="rec-card"><div class="rec-info"><div class="rec-kicker">${escapeHtml(tr.optCatchKicker)}</div><div class="rec-main">—</div></div></div>`;

    els.matrixSummary.innerHTML = locCardHtml + catchCardHtml;

    // Render Controls Bar
    const refShortName = refSpotObj ? refSpotObj.name.split("(")[0].trim() : "";
    const scopeBtns = [
      { id: "all", label: tr.scopeAll },
      { id: "near_me", label: `◎ ${tr.scopeNearMe}` },
      ...(refSpotObj ? [{ id: "near_spot", label: tr.scopeNearSpot(refShortName) }] : []),
    ]
      .map(
        (s) =>
          `<button type="button" class="mx-pill ${state.matrixScope === s.id ? "active" : ""}" data-mx-scope="${s.id}">${escapeHtml(s.label)}</button>`
      )
      .join("");

    const radiusGroupHtml =
      state.matrixScope !== "all"
        ? `
          <div class="matrix-ctrl-group">
            <span class="matrix-ctrl-label">${escapeHtml(tr.radiusLabel)}</span>
            <div class="mx-pills">
              ${[30, 50, 100, 0]
                .map(
                  (km) =>
                    `<button type="button" class="mx-pill ${state.matrixRadiusKm === km ? "active" : ""}" data-mx-radius="${km}">${km === 0 ? escapeHtml(tr.radiusAll) : `${km} km`}</button>`
                )
                .join("")}
            </div>
          </div>
        `
        : "";

    const waterBtns = [
      { id: "all", label: tr.filterAll },
      { id: "river", label: tr.filterRiver },
      { id: "reservoir", label: tr.filterReservoir },
      { id: "favorites", label: tr.filterFavs },
    ]
      .map(
        (w) =>
          `<button type="button" class="mx-pill ${state.waterFilter === w.id ? "active" : ""}" data-mx-water="${w.id}">${escapeHtml(w.label)}</button>`
      )
      .join("");

    const catBtns = [
      { id: "all", label: tr.filterAll },
      { id: "predator", label: tr.predators },
      { id: "non_predator", label: tr.nonPredators },
    ]
      .map(
        (c) =>
          `<button type="button" class="mx-pill ${state.matrixCategory === c.id ? "active" : ""}" data-mx-cat="${c.id}">${escapeHtml(c.label)}</button>`
      )
      .join("");

    const sortBtns = [
      { id: "optimal", label: tr.mxSortOptimal },
      { id: "catch", label: tr.mxSortCatch },
      { id: "active", label: tr.mxSortActive },
      ...(refPoint ? [{ id: "distance", label: tr.mxSortDist }] : []),
    ]
      .map(
        (s) =>
          `<button type="button" class="mx-pill ${state.matrixSortKey === s.id ? "active" : ""}" data-mx-sort="${s.id}">${escapeHtml(s.label)}</button>`
      )
      .join("");

    els.matrixControls.innerHTML = `
      <div class="matrix-ctrl-group">
        <span class="matrix-ctrl-label">${escapeHtml(tr.scopeLabel)}</span>
        <div class="mx-pills">${scopeBtns}</div>
      </div>
      ${radiusGroupHtml}
      <div class="matrix-ctrl-group">
        <div class="mx-pills">${waterBtns}</div>
      </div>
      <div class="matrix-ctrl-group">
        <span class="matrix-ctrl-label">${escapeHtml(tr.speciesCatLabel)}</span>
        <div class="mx-pills">${catBtns}</div>
      </div>
      <div class="matrix-ctrl-group">
        <span class="matrix-ctrl-label">${escapeHtml(tr.sortLabel)}</span>
        <div class="mx-pills">${sortBtns}</div>
      </div>
    `;

    // Render Cross-Table
    if (rows.length === 0) {
      els.matrixTableWrap.innerHTML = `<div class="matrix-empty">${escapeHtml(tr.mxEmpty)}</div>`;
    } else {
      const arrow = (key) =>
        state.matrixSortKey === key
          ? state.matrixSortDir === "asc"
            ? " ▲"
            : " ▼"
          : "";

      const speciesHeaders = visibleSpeciesIds
        .map((id) => {
          const shortName = getSpeciesDisplayName(profiles[id], true);
          const isActive = state.matrixSortKey === id;
          return `
            <th>
              <button type="button" class="th-sort-btn ${isActive ? "active" : ""}" data-mx-col-sort="${escapeHtml(id)}">
                ${escapeHtml(shortName)}${arrow(id)}
              </button>
            </th>
          `;
        })
        .join("");

      const bodyRows = rows
        .map((r) => {
          const isTopLoc = bestLocationRow && r.spot.id === bestLocationRow.spot.id;
          const isFav = state.favorites.has(r.spot.id);
          const typeLabel = r.spot.type === "river" ? tr.river : tr.reservoir;
          const distChip =
            r.distKm !== null && r.distKm > 0.2
              ? `<span class="lb-dist-chip">· ${escapeHtml(estimateDrive(r.distKm).shortKm)}</span>`
              : "";

          const speciesCells = visibleSpeciesIds
            .map((spId) => {
              const cell = r.cells[spId];
              if (!cell || cell.score === null) {
                return `<td><span class="mx-cell-na">—</span></td>`;
              }
              const cls = getScoreClass(cell.score);
              const isBestCatchCell =
                bestCatch &&
                bestCatch.spot.id === r.spot.id &&
                bestCatch.speciesId === spId;
              const isClosed = cell.seasonStatus === "closed";
              const isAdvisory = cell.seasonStatus === "advisory";
              const dotHtml = isClosed
                ? `<span class="mx-season-dot closed" title="${escapeHtml(tr.mxClosedTip)}"></span>`
                : isAdvisory
                  ? `<span class="mx-season-dot advisory" title="${escapeHtml(tr.mxAdvisoryTip)}"></span>`
                  : "";
              const cellTitle = `${getSpeciesDisplayName(profiles[spId], true)} @ ${r.spot.name}: ${cell.score}${cell.time ? ` (${cell.time})` : ""}${isClosed ? ` — ${tr.mxClosedTip}` : isAdvisory ? ` — ${tr.mxAdvisoryTip}` : ""}`;

              return `
                <td>
                  <button
                    type="button"
                    class="mx-cell-btn ${isBestCatchCell ? "is-best-catch" : ""} ${isClosed ? "is-closed" : ""}"
                    data-mx-jump-spot="${escapeHtml(r.spot.id)}"
                    data-mx-jump-species="${escapeHtml(spId)}"
                    title="${escapeHtml(cellTitle)}"
                  >
                    <span class="score-pill ${cls}">${cell.score}</span>
                    ${dotHtml}
                  </button>
                </td>
              `;
            })
            .join("");

          return `
            <tr class="${isTopLoc ? "mx-row-top" : ""}">
              <td class="col-spot">
                <button type="button" class="mx-spot-btn" data-mx-jump-spot="${escapeHtml(r.spot.id)}">
                  <div class="mx-spot-name">
                    <span>${escapeHtml(r.spot.name)}</span>
                    ${isFav ? '<span class="lb-fav-star" aria-hidden="true">★</span>' : ""}
                  </div>
                  <div class="mx-spot-sub">
                    <span>${escapeHtml(typeLabel)}</span>
                    ${distChip}
                  </div>
                </button>
              </td>
              <td>
                <span class="mx-opt-badge ${getScoreClass(r.optimalScore)}">${r.optimalScore !== null ? r.optimalScore : "—"}</span>
              </td>
              <td class="mx-active-col">${r.activeCount}/${r.presentCount}</td>
              ${speciesCells}
            </tr>
          `;
        })
        .join("");

      els.matrixTableWrap.innerHTML = `
        <table class="matrix-table">
          <thead>
            <tr>
              <th class="col-spot">${escapeHtml(tr.mxColSpot)}</th>
              <th>
                <button type="button" class="th-sort-btn ${state.matrixSortKey === "optimal" ? "active" : ""}" data-mx-col-sort="optimal">
                  ${escapeHtml(tr.mxColOptimal)}${arrow("optimal")}
                </button>
              </th>
              <th>
                <button type="button" class="th-sort-btn ${state.matrixSortKey === "active" ? "active" : ""}" data-mx-col-sort="active">
                  ${escapeHtml(tr.mxColActive)}${arrow("active")}
                </button>
              </th>
              ${speciesHeaders}
            </tr>
          </thead>
          <tbody>${bodyRows}</tbody>
        </table>
      `;
    }

    // Bind interactive matrix events
    els.matrixControls.querySelectorAll("[data-mx-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scope = btn.dataset.mxScope;
        if (scope === "near_me" && !state.userLocation) {
          state.matrixScope = "near_me";
          requestUserLocation(false);
          return;
        }
        state.matrixScope = scope;
        renderMatrix();
      });
    });

    els.matrixControls.querySelectorAll("[data-mx-radius]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matrixRadiusKm = parseInt(btn.dataset.mxRadius, 10);
        renderMatrix();
      });
    });

    els.matrixControls.querySelectorAll("[data-mx-water]").forEach((btn) => {
      btn.addEventListener("click", () => setWaterFilter(btn.dataset.mxWater));
    });

    els.matrixControls.querySelectorAll("[data-mx-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matrixCategory = btn.dataset.mxCat;
        renderMatrix();
      });
    });

    const applySortKey = (key) => {
      if (state.matrixSortKey === key) {
        state.matrixSortDir = state.matrixSortDir === "desc" ? "asc" : "desc";
      } else {
        state.matrixSortKey = key;
        state.matrixSortDir = key === "distance" ? "asc" : "desc";
      }
      renderMatrix();
    };

    els.matrixControls.querySelectorAll("[data-mx-sort]").forEach((btn) => {
      btn.addEventListener("click", () => applySortKey(btn.dataset.mxSort));
    });

    els.matrixTableWrap.querySelectorAll("[data-mx-col-sort]").forEach((btn) => {
      btn.addEventListener("click", () => applySortKey(btn.dataset.mxColSort));
    });

    els.matrixModal.querySelectorAll("[data-mx-jump-spot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const spotId = btn.dataset.mxJumpSpot;
        const speciesId = btn.dataset.mxJumpSpecies || null;
        closeMatrixModal();
        selectSpot(spotId, speciesId);
      });
    });
  }

  /* -------------------- Bootstrap -------------------- */

  function bindGlobalEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
    });

    els.fitSpotsBtn.addEventListener("click", fitAllSpots);
    els.closePanelBtn.addEventListener("click", closeDetailPanel);
    els.drawerHandle.addEventListener("click", closeDetailPanel);
    els.leaderboardToggleBtn.addEventListener("click", () => toggleLeaderboard());
    els.closeLeaderboardBtn.addEventListener("click", () => toggleLeaderboard(false));
    els.leaderboardHandle.addEventListener("click", () => toggleLeaderboard(false));
    if (els.matrixToggleBtn) {
      els.matrixToggleBtn.addEventListener("click", () =>
        state.matrixOpen ? closeMatrixModal() : openMatrixModal()
      );
    }
    if (els.closeMatrixBtn) {
      els.closeMatrixBtn.addEventListener("click", closeMatrixModal);
    }
    if (els.matrixBackdrop) {
      els.matrixBackdrop.addEventListener("click", closeMatrixModal);
    }
    if (els.nearMeBtn) {
      els.nearMeBtn.addEventListener("click", () => requestUserLocation(true));
    }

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
      if (state.matrixOpen) renderMatrix();
    });

    els.hourSlider.addEventListener("input", (e) => {
      state.selectedHourNum = parseInt(e.target.value, 10);
      state.dayTimeMode = "hour";
      state.inspectedHourTime = null;
      renderScrubberState();
      renderMarkers();
      if (state.leaderboardOpen) renderLeaderboard();
      if (state.selectedSpotId) renderDetailPanel(state.selectedSpotId);
      if (state.matrixOpen) renderMatrix();
    });

    els.panelBackdrop.addEventListener("click", () => {
      if (state.selectedSpotId) closeDetailPanel();
      if (state.leaderboardOpen) toggleLeaderboard(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (state.matrixOpen) closeMatrixModal();
        else if (state.selectedSpotId) closeDetailPanel();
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
