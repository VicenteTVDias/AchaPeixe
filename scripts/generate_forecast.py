"""Generate freshwater fishing forecasts from Open-Meteo data + solunar astronomy.

Reads spots and species profiles from config.json, fetches 7 past days + forecast
days of hourly weather (temperature, pressure, cloud cover, wind speed/direction,
precipitation) and daily sunrise/sunset from Open-Meteo using only Python standard
libraries, computes 6-factor 0-100 hourly activity scores per species, and writes
data/forecast.json.
"""

from __future__ import annotations

import json
import math
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT_DIR / "config.json"
OUTPUT_PATH = ROOT_DIR / "data" / "forecast.json"

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
REQUEST_TIMEOUT_SECONDS = 25
MAX_RETRIES = 3
BATCH_SIZE = 10

BREAKDOWN_KEYS = ["temp", "pressure", "light", "wind", "rain", "solunar"]
COMPASS_POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
HEAT_PENALTY_SLOPES = {
    "high": 18.0,    # Cold/cool-water fish (trout, pike): steep hypoxia/thermal stress
    "medium": 14.5,  # Moderate tolerance (zander, barbel, boga)
    "low": 12.0,     # Warm-water tolerant (black bass, carp, crucian carp)
}

# Reference New Moon epoch (2000-01-06 18:14 UTC) and synodic month length in days
SYNODIC_MONTH = 29.530588853
NEW_MOON_JD = 2451550.259722


def fetch_weather_batch(
    spots_batch: list[dict[str, Any]],
    tz_name: str,
    past_days: int,
    forecast_days: int,
) -> list[dict[str, Any]]:
    """Fetch hourly weather & daily sunrise/sunset for a batch of spots in one call."""
    lats = ",".join(str(s["lat"]) for s in spots_batch)
    lons = ",".join(str(s["lon"]) for s in spots_batch)
    params = urllib.parse.urlencode(
        {
            "latitude": lats,
            "longitude": lons,
            "hourly": (
                "temperature_2m,pressure_msl,cloud_cover,"
                "wind_speed_10m,wind_direction_10m,precipitation"
            ),
            "daily": "sunrise,sunset",
            "timezone": tz_name,
            "past_days": past_days,
            "forecast_days": forecast_days,
        }
    )
    url = f"{OPEN_METEO_URL}?{params}"
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "AchaPeixe/2.1 (freshwater fishing forecast)"},
    )

    last_error: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            with urllib.request.urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data if isinstance(data, list) else [data]
        except (urllib.error.URLError, TimeoutError) as exc:
            last_error = exc
            if attempt < MAX_RETRIES:
                time.sleep(2.0 * attempt)

    raise RuntimeError(
        f"Failed to fetch Open-Meteo batch after {MAX_RETRIES} attempts: {last_error}"
    )


# -------------------- Astronomy & Solunar Math --------------------


def _datetime_to_jd(dt_utc: datetime) -> float:
    """Convert a UTC datetime to Julian Date."""
    return dt_utc.timestamp() / 86400.0 + 2440587.5


def _moon_phase_name(phase_fraction: float) -> str:
    """Map normalized lunar cycle [0, 1) to a human-readable moon phase name."""
    if phase_fraction < 0.03 or phase_fraction >= 0.97:
        return "New Moon"
    if phase_fraction < 0.22:
        return "Waxing Crescent"
    if phase_fraction < 0.28:
        return "First Quarter"
    if phase_fraction < 0.47:
        return "Waxing Gibbous"
    if phase_fraction < 0.53:
        return "Full Moon"
    if phase_fraction < 0.72:
        return "Waning Gibbous"
    if phase_fraction < 0.78:
        return "Last Quarter"
    return "Waning Crescent"


def _moon_local_hour_angle_deg(jd: float, lon_deg: float) -> float:
    """Approximate Moon Local Hour Angle in degrees [0, 360).

    Uses low-precision ecliptic lunar coordinates (Meeus) converted to Right
    Ascension and compared with Local Mean Sidereal Time. Accurate to ~10-15 min,
    which is well within hourly forecast granularity.
    """
    d = jd - 2451545.0  # Days since J2000.0

    # Mean elements of the Moon (degrees)
    L = (218.316 + 13.176396 * d) % 360.0      # Mean longitude
    M = (134.963 + 13.064993 * d) % 360.0      # Mean anomaly
    F = (93.272 + 13.229350 * d) % 360.0       # Mean distance from ascending node

    m_rad = math.radians(M)
    f_rad = math.radians(F)

    # Ecliptic longitude & latitude (degrees)
    ecl_lon = L + 6.289 * math.sin(m_rad)
    ecl_lat = 5.128 * math.sin(f_rad)

    # Obliquity of the ecliptic
    eps = math.radians(23.4397 - 0.0000004 * d)
    lon_rad = math.radians(ecl_lon)
    lat_rad = math.radians(ecl_lat)

    # Convert ecliptic -> equatorial Right Ascension (degrees)
    y = math.sin(lon_rad) * math.cos(eps) - math.tan(lat_rad) * math.sin(eps)
    x = math.cos(lon_rad)
    ra_deg = math.degrees(math.atan2(y, x)) % 360.0

    # Greenwich Mean Sidereal Time -> Local Sidereal Time (degrees)
    gmst_deg = (280.46061837 + 360.98564736629 * d) % 360.0
    lst_deg = (gmst_deg + lon_deg) % 360.0

    return (lst_deg - ra_deg) % 360.0


def _angular_dist_deg(a: float, b: float) -> float:
    """Shortest angular distance between two angles on [0, 360)."""
    diff = abs(a - b) % 360.0
    return min(diff, 360.0 - diff)


def compute_solunar(dt_utc: datetime, lon_deg: float) -> dict[str, Any]:
    """Compute moon illumination, phase name, solunar period, and 0-100 score."""
    jd = _datetime_to_jd(dt_utc)
    moon_age = (jd - NEW_MOON_JD) % SYNODIC_MONTH
    phase_fraction = moon_age / SYNODIC_MONTH

    # Illumination 0..100%
    illumination = (1.0 - math.cos(2.0 * math.pi * phase_fraction)) * 50.0
    phase_name = _moon_phase_name(phase_fraction)

    # Lunar gravity/tidal strength peaks at both New (0.0) and Full (0.5) Moon
    tidal_strength = abs(math.cos(2.0 * math.pi * phase_fraction))  # 1.0 at New/Full, 0.0 at Quarters
    base_score = 55.0 + (25.0 * tidal_strength)  # 55..80

    # Local Hour Angle: 0 = overhead (major), 180 = underfoot (major),
    # 90 = moonset (minor), 270 = moonrise (minor). 15 deg ≈ 1 hour.
    lha = _moon_local_hour_angle_deg(jd, lon_deg)
    dist_major = min(_angular_dist_deg(lha, 0.0), _angular_dist_deg(lha, 180.0))
    dist_minor = min(_angular_dist_deg(lha, 90.0), _angular_dist_deg(lha, 270.0))

    if dist_major <= 15.0:
        period = "major"
        score = min(100.0, base_score + 25.0)
    elif dist_minor <= 10.0:
        period = "minor"
        score = min(100.0, base_score + 12.0)
    else:
        period = "none"
        score = base_score

    return {
        "phase_name": phase_name,
        "illumination_pct": round(illumination),
        "period": period,
        "score": score,
    }


# -------------------- Weather & Scoring Helpers --------------------


def degrees_to_compass(deg: float | None) -> str:
    """Convert meteorological wind direction degrees to 8-point compass string."""
    if deg is None:
        return "--"
    idx = int(((deg + 22.5) % 360.0) // 45.0)
    return COMPASS_POINTS[idx]


def estimate_water_temps(
    temps: list[float | None],
    clouds: list[float | None],
    times: list[str],
    water_type: str,
) -> list[float | None]:
    """Estimate hourly water temperature via exponentially weighted air temp + solar nudge.

    Reservoirs have higher thermal inertia (~6-day half-life) than rivers (~3-day).
    A modest afternoon warming nudge accounts for shallow sunlit margins.
    """
    half_life_hours = 72.0 if water_type == "river" else 144.0
    alpha = 1.0 - math.pow(0.5, 1.0 / half_life_hours)
    diurnal_amp = 0.6 if water_type == "river" else 0.35

    # Seed EMA with the average of the first 24 available readings
    initial_vals = [t for t in temps[:24] if t is not None]
    if not initial_vals:
        return [None] * len(temps)

    ema = sum(initial_vals) / len(initial_vals)
    result: list[float | None] = []

    for temp, cloud, time_str in zip(temps, clouds, times):
        if temp is None:
            result.append(round(ema, 1))
            continue

        ema = alpha * temp + (1.0 - alpha) * ema
        hour = int(time_str[11:13])
        clear_factor = 1.0 - ((cloud if cloud is not None else 50.0) / 100.0) * 0.65
        # Peak shallow warming around 15:00, minimum around 03:00
        diurnal = diurnal_amp * clear_factor * math.sin(math.radians((hour - 9) * 15.0))
        result.append(round(ema + diurnal, 1))

    return result


def get_light_phase(
    dt: datetime,
    sunrise: datetime,
    sunset: datetime,
    golden_window_minutes: int,
) -> str:
    """Classify a timestamp as dawn, day, dusk, or night using actual sun times."""
    window = timedelta(minutes=golden_window_minutes)
    if abs(dt - sunrise) <= window:
        return "dawn"
    if abs(dt - sunset) <= window:
        return "dusk"
    if sunrise + window < dt < sunset - window:
        return "day"
    return "night"


def evaluate_season_status(
    date_str: str,
    water_type: str,
    profile: dict[str, Any],
) -> dict[str, Any]:
    """Check whether a date falls inside a species' configured closed season."""
    cs = profile.get("closed_season")
    if not cs:
        return {"status": "open", "label": ""}

    allowed_types = cs.get("water_types", ["river", "reservoir"])
    if water_type not in allowed_types:
        return {"status": "open", "label": ""}

    mm_dd = date_str[5:10]
    start = cs["start"]
    end = cs["end"]

    # Handle ranges that wrap across New Year (e.g., Sep 01 - Feb 28)
    if start <= end:
        in_closed = start <= mm_dd <= end
    else:
        in_closed = mm_dd >= start or mm_dd <= end

    if not in_closed:
        return {"status": "open", "label": ""}

    return {
        "status": "advisory" if cs.get("advisory") else "closed",
        "label": cs.get("label", "Closed season"),
    }


def validate_species_profiles(species_profiles: dict[str, Any]) -> None:
    """Assert that every species profile has all required weights summing to 1.0."""
    for species_id, profile in species_profiles.items():
        weights = profile.get("weights", {})
        missing = [k for k in BREAKDOWN_KEYS if k not in weights]
        if missing:
            raise ValueError(f"Species '{species_id}' missing weight keys: {missing}")
        total = sum(float(weights[k]) for k in BREAKDOWN_KEYS)
        if not math.isclose(total, 1.0, abs_tol=1e-6):
            raise ValueError(
                f"Species '{species_id}' weights must sum to 1.0 (got {total:.4f})"
            )


def score_temperature(
    water_temp: float,
    water_temp_trend_3d: float,
    profile: dict[str, Any],
) -> float:
    """Score estimated water temperature (0-100) with asymmetric heat-stress penalty."""
    t_min = profile["opt_temp_min"]
    t_max = profile["opt_temp_max"]

    if t_min <= water_temp <= t_max:
        base = 100.0
    elif water_temp < t_min:
        # Gentler cold-water metabolic slowdown below opt_temp_min
        cold_dist = t_min - water_temp
        base = max(10.0, 100.0 - (cold_dist * 8.5))
    else:
        # Steeper asymmetric thermal / low-oxygen stress above opt_temp_max
        heat_dist = water_temp - t_max
        sensitivity = profile.get("heat_sensitivity", "medium")
        heat_slope = HEAT_PENALTY_SLOPES.get(sensitivity, 14.5)
        base = max(0.0, 100.0 - (heat_dist * heat_slope))

    # Multi-day warming trend triggers feeding in cool water; cold snaps cause slowdown
    trend_adj = 0.0
    if water_temp < t_min:
        if water_temp_trend_3d >= 1.0:
            trend_adj = 8.0
        elif water_temp_trend_3d <= -1.2:
            trend_adj = -10.0
    elif water_temp > t_max:
        if water_temp_trend_3d <= -1.0:
            trend_adj = 8.0
        elif water_temp_trend_3d >= 1.2:
            trend_adj = -8.0
    else:
        if water_temp_trend_3d <= -1.8:
            trend_adj = -8.0

    return max(0.0, min(100.0, base + trend_adj))


def score_pressure(
    pressure_hpa: float,
    diff_3h: float,
    diff_12h: float,
) -> float:
    """Score barometric pressure combining 3-hour momentum and 12-hour front context."""
    if pressure_hpa < 996.0 or diff_3h < -3.5:
        return 55.0  # Active storm / severe drop

    if -3.5 <= diff_3h <= -0.5:
        # Pre-front falling pressure: strongest when part of a sustained 12h drop
        return 100.0 if diff_12h <= -1.0 else 92.0

    if -0.5 < diff_3h <= 0.5:
        if diff_12h >= 3.0:
            return 55.0  # Just plateaued after rapid post-front rise (lingering lockjaw)
        if diff_12h <= -2.0:
            return 85.0  # Low pressure / front nearby
        return 78.0      # Genuine stable spell

    # Rising pressure (diff_3h > 0.5)
    if diff_12h >= 3.0:
        return 35.0      # Strong post-front bluebird high (classic lockjaw)
    return 48.0          # Mild pressure rise


def score_light(
    cloud_cover: float,
    light_phase: str,
    profile: dict[str, Any],
) -> float:
    """Score light conditions using actual sunrise/sunset phase and cloud cover."""
    is_golden = light_phase in ("dawn", "dusk")
    if profile["prefers_low_light"]:
        # Low-light predators (zander, pike, trout): peak strongly at dawn/dusk,
        # active at night/overcast, penalized under bright clear midday sun.
        if is_golden:
            return 98.0
        if light_phase == "night":
            return 80.0
        return min(84.0, 22.0 + (cloud_cover * 0.62))

    # Diurnal / sight-tolerant species (bass, carp, barbel, boga, crucian carp):
    # strong daytime feeding with gentle boost at golden hours & light cloud cover.
    if is_golden:
        return 94.0
    if light_phase == "night":
        return 35.0
    if cloud_cover <= 45.0:
        return 82.0 + (cloud_cover / 45.0) * 6.0  # 82 -> 88
    return 88.0 - ((cloud_cover - 45.0) / 55.0) * 14.0  # 88 -> 74


def score_wind(wind_kmh: float) -> float:
    """Score wind speed: steady 8-22 km/h chop maximizes oxygenation & ambush cover."""
    if 8.0 <= wind_kmh <= 22.0:
        return 96.0
    if 4.0 <= wind_kmh < 8.0:
        return 82.0
    if wind_kmh < 4.0:
        return 66.0
    return max(15.0, 96.0 - ((wind_kmh - 22.0) * 3.5))


def score_rain(
    precip_mm: float,
    rain_48h_mm: float,
    water_type: str,
    profile: dict[str, Any],
) -> float:
    """Score current precipitation and 48-hour river/reservoir runoff turbidity."""
    if 0.1 <= precip_mm <= 3.5:
        base = 95.0 if (water_type == "river" or profile["prefers_low_light"]) else 88.0
    elif precip_mm < 0.1:
        base = 76.0
    elif precip_mm <= 6.5:
        base = 64.0
    else:
        base = 32.0

    # Runoff / turbidity adjustment (rivers muddy much faster than reservoirs)
    is_predator = profile.get("category") != "non_predator"
    runoff_penalty = 0.0
    if water_type == "river":
        if rain_48h_mm >= 30.0:
            runoff_penalty = 38.0 if is_predator else 18.0
        elif rain_48h_mm >= 15.0:
            runoff_penalty = 18.0 if is_predator else 8.0
    else:
        if rain_48h_mm >= 40.0:
            runoff_penalty = 14.0 if is_predator else 6.0

    return max(10.0, min(100.0, base - runoff_penalty))


def score_hour_detailed(
    water_temp: float,
    water_temp_trend_3d: float,
    pressure_hpa: float,
    pressure_diff_3h: float,
    pressure_diff_12h: float,
    cloud_cover: float,
    wind_kmh: float,
    precip_mm: float,
    rain_48h_mm: float,
    light_phase: str,
    solunar_score: float,
    water_type: str,
    profile: dict[str, Any],
) -> tuple[int, list[int]]:
    """Calculate overall 0-100 score and per-factor breakdown in BREAKDOWN_KEYS order."""
    sub = {
        "temp": score_temperature(water_temp, water_temp_trend_3d, profile),
        "pressure": score_pressure(pressure_hpa, pressure_diff_3h, pressure_diff_12h),
        "light": score_light(cloud_cover, light_phase, profile),
        "wind": score_wind(wind_kmh),
        "rain": score_rain(precip_mm, rain_48h_mm, water_type, profile),
        "solunar": solunar_score,
    }

    weights = profile["weights"]
    total = sum(sub[k] * weights[k] for k in BREAKDOWN_KEYS)
    overall = max(0, min(100, round(total)))
    breakdown_list = [max(0, min(100, round(sub[k]))) for k in BREAKDOWN_KEYS]
    return overall, breakdown_list


def build_spot_forecast(
    spot: dict[str, Any],
    weather: dict[str, Any],
    species_profiles: dict[str, Any],
    past_days: int,
    golden_window_minutes: int,
) -> dict[str, Any]:
    """Transform Open-Meteo response into scored daily and hourly forecast records."""
    daily_raw = weather["daily"]
    hourly_raw = weather["hourly"]
    utc_offset = timedelta(seconds=int(weather.get("utc_offset_seconds", 0)))

    sun_by_date: dict[str, tuple[datetime, datetime]] = {}
    for date_str, sr_str, ss_str in zip(
        daily_raw["time"], daily_raw["sunrise"], daily_raw["sunset"]
    ):
        sun_by_date[date_str] = (
            datetime.fromisoformat(sr_str),
            datetime.fromisoformat(ss_str),
        )

    # Skip past_days used solely for water-temp EMA, 48h runoff, and pressure lookbacks
    forecast_date_list = (
        daily_raw["time"][past_days:]
        if len(daily_raw["time"]) > past_days
        else daily_raw["time"]
    )
    forecast_dates = set(forecast_date_list)

    times = hourly_raw["time"]
    temps = hourly_raw["temperature_2m"]
    pressures = hourly_raw["pressure_msl"]
    clouds = hourly_raw["cloud_cover"]
    winds = hourly_raw["wind_speed_10m"]
    wind_dirs = hourly_raw.get("wind_direction_10m", [None] * len(times))
    precips = hourly_raw.get("precipitation", [0.0] * len(times))

    water_temps = estimate_water_temps(temps, clouds, times, spot["type"])

    hourly_records: list[dict[str, Any]] = []
    best_by_day: dict[str, dict[str, dict[str, Any]]] = {
        date_str: {} for date_str in forecast_date_list
    }
    solunar_by_day: dict[str, dict[str, Any]] = {
        date_str: {
            "moon_phase": "",
            "moon_illumination_pct": 0,
            "major_hours": [],
            "minor_hours": [],
        }
        for date_str in forecast_date_list
    }

    for i, time_str in enumerate(times):
        date_str = time_str[:10]
        if date_str not in forecast_dates:
            continue

        temp = temps[i]
        water_temp = water_temps[i]
        pressure = pressures[i]
        cloud = clouds[i]
        wind = winds[i]
        if None in (temp, water_temp, pressure, cloud, wind):
            continue

        precip = precips[i] if precips[i] is not None else 0.0
        wind_dir_deg = wind_dirs[i]

        # 3h and 12h pressure deltas
        p_3h = pressures[i - 3] if i >= 3 and pressures[i - 3] is not None else pressure
        p_12h = pressures[i - 12] if i >= 12 and pressures[i - 12] is not None else pressure
        pressure_diff_3h = pressure - p_3h
        pressure_diff_12h = pressure - p_12h

        # 72h (3-day) water temperature trend
        wt_72h = water_temps[i - 72] if i >= 72 and water_temps[i - 72] is not None else water_temp
        water_temp_trend_3d = water_temp - wt_72h

        # 48-hour cumulative rainfall for river/reservoir runoff assessment
        rain_window_start = max(0, i - 47)
        rain_48h_mm = sum(
            p for p in precips[rain_window_start : i + 1] if p is not None
        )

        dt_local = datetime.fromisoformat(time_str)
        dt_utc = (dt_local - utc_offset).replace(tzinfo=timezone.utc)
        sunrise_dt, sunset_dt = sun_by_date[date_str]
        light_phase = get_light_phase(dt_local, sunrise_dt, sunset_dt, golden_window_minutes)

        solunar = compute_solunar(dt_utc, spot["lon"])
        day_sol = solunar_by_day[date_str]
        if dt_local.hour == 12 or not day_sol["moon_phase"]:
            day_sol["moon_phase"] = solunar["phase_name"]
            day_sol["moon_illumination_pct"] = solunar["illumination_pct"]
        if solunar["period"] == "major":
            day_sol["major_hours"].append(time_str[11:16])
        elif solunar["period"] == "minor":
            day_sol["minor_hours"].append(time_str[11:16])

        scores: dict[str, int] = {}
        breakdowns: dict[str, list[int]] = {}
        for species_id in spot["species"]:
            profile = species_profiles[species_id]
            score, breakdown = score_hour_detailed(
                water_temp=water_temp,
                water_temp_trend_3d=water_temp_trend_3d,
                pressure_hpa=pressure,
                pressure_diff_3h=pressure_diff_3h,
                pressure_diff_12h=pressure_diff_12h,
                cloud_cover=cloud,
                wind_kmh=wind,
                precip_mm=precip,
                rain_48h_mm=rain_48h_mm,
                light_phase=light_phase,
                solunar_score=solunar["score"],
                water_type=spot["type"],
                profile=profile,
            )
            scores[species_id] = score
            breakdowns[species_id] = breakdown

            current_best = best_by_day[date_str].get(species_id)
            if current_best is None or score > current_best["score"]:
                best_by_day[date_str][species_id] = {
                    "time": time_str,
                    "score": score,
                }

        hourly_records.append(
            {
                "time": time_str,
                "temp_c": round(temp, 1),
                "water_temp_c": round(water_temp, 1),
                "water_temp_trend_3d": round(water_temp_trend_3d, 1),
                "pressure_hpa": round(pressure, 1),
                "pressure_diff_3h": round(pressure_diff_3h, 1),
                "pressure_diff_12h": round(pressure_diff_12h, 1),
                "cloud_cover_pct": round(cloud),
                "wind_kmh": round(wind, 1),
                "wind_dir_deg": round(wind_dir_deg) if wind_dir_deg is not None else None,
                "wind_dir": degrees_to_compass(wind_dir_deg),
                "precip_mm": round(precip, 1),
                "rain_48h_mm": round(rain_48h_mm, 1),
                "light_phase": light_phase,
                "solunar_period": solunar["period"],
                "scores": scores,
                "breakdowns": breakdowns,
            }
        )

    daily_records: list[dict[str, Any]] = []
    for date_str, sr_str, ss_str in zip(
        daily_raw["time"], daily_raw["sunrise"], daily_raw["sunset"]
    ):
        if date_str not in forecast_dates:
            continue
        day_sol = solunar_by_day[date_str]
        daily_records.append(
            {
                "date": date_str,
                "sunrise": sr_str,
                "sunset": ss_str,
                "moon_phase": day_sol["moon_phase"],
                "moon_illumination_pct": day_sol["moon_illumination_pct"],
                "solunar_major": day_sol["major_hours"],
                "solunar_minor": day_sol["minor_hours"],
                "best_windows": best_by_day.get(date_str, {}),
            }
        )

    first_date = forecast_date_list[0] if forecast_date_list else datetime.now(timezone.utc).strftime("%Y-%m-%d")
    season_status = {
        species_id: evaluate_season_status(first_date, spot["type"], species_profiles[species_id])
        for species_id in spot["species"]
    }

    return {
        "id": spot["id"],
        "name": spot["name"],
        "type": spot["type"],
        "lat": spot["lat"],
        "lon": spot["lon"],
        "species": spot["species"],
        "season_status": season_status,
        "daily": daily_records,
        "hourly": hourly_records,
    }


def generate_forecast(
    config_path: Path = CONFIG_PATH,
    output_path: Path = OUTPUT_PATH,
) -> dict[str, Any]:
    """Load config, fetch forecasts for all spots, and write forecast.json."""
    with config_path.open("r", encoding="utf-8") as f:
        config = json.load(f)

    settings = config.get("settings", {})
    tz_name = settings.get("timezone", "Europe/Lisbon")
    forecast_days = int(settings.get("forecast_days", 3))
    past_days = int(settings.get("past_days", 7))
    golden_window_minutes = int(settings.get("golden_hour_window_minutes", 90))
    species_profiles = config["species_profiles"]
    validate_species_profiles(species_profiles)

    spots = config["spots"]
    spot_forecasts: list[dict[str, Any]] = []
    total_batches = (len(spots) + BATCH_SIZE - 1) // BATCH_SIZE

    for batch_idx, start in enumerate(range(0, len(spots), BATCH_SIZE), start=1):
        batch = spots[start : start + BATCH_SIZE]
        print(f"Fetching batch {batch_idx}/{total_batches} ({len(batch)} spots)...")
        weather_list = fetch_weather_batch(
            spots_batch=batch,
            tz_name=tz_name,
            past_days=past_days,
            forecast_days=forecast_days,
        )
        for spot, weather in zip(batch, weather_list):
            spot_forecasts.append(
                build_spot_forecast(
                    spot=spot,
                    weather=weather,
                    species_profiles=species_profiles,
                    past_days=past_days,
                    golden_window_minutes=golden_window_minutes,
                )
            )
        if batch_idx < total_batches:
            time.sleep(0.4)

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "timezone": tz_name,
        "source": "Open-Meteo + Solunar",
        "model_version": 3,
        "breakdown_keys": BREAKDOWN_KEYS,
        "species_profiles": species_profiles,
        "spots": spot_forecasts,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")

    size_kb = output_path.stat().st_size / 1024.0
    print(f"Wrote forecast for {len(spot_forecasts)} spots to {output_path} ({size_kb:.1f} KB)")
    return payload


if __name__ == "__main__":
    generate_forecast()
