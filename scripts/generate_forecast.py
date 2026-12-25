"""Generate freshwater predator fishing forecasts from Open-Meteo data.

Reads spots and species profiles from config.json, fetches hourly weather and
daily sunrise/sunset times from Open-Meteo using only Python standard libraries,
computes 0-100 hourly activity scores per species, and writes data/forecast.json.
"""

from __future__ import annotations

import json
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
REQUEST_TIMEOUT_SECONDS = 15
MAX_RETRIES = 3


def fetch_weather(
    lat: float,
    lon: float,
    tz_name: str,
    forecast_days: int,
) -> dict[str, Any]:
    """Fetch hourly weather and daily sunrise/sunset from Open-Meteo."""
    params = urllib.parse.urlencode(
        {
            "latitude": lat,
            "longitude": lon,
            "hourly": "temperature_2m,pressure_msl,cloud_cover,wind_speed_10m",
            "daily": "sunrise,sunset",
            "timezone": tz_name,
            "past_days": 1,
            "forecast_days": forecast_days,
        }
    )
    url = f"{OPEN_METEO_URL}?{params}"
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "AchaPeixe/1.0 (freshwater fishing forecast)"},
    )

    last_error: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            with urllib.request.urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError) as exc:
            last_error = exc
            if attempt < MAX_RETRIES:
                time.sleep(1.5 * attempt)

    raise RuntimeError(f"Failed to fetch Open-Meteo data after {MAX_RETRIES} attempts: {last_error}")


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


def score_hour(
    temp: float,
    pressure_diff_3h: float,
    cloud_cover: float,
    wind: float,
    light_phase: str,
    profile: dict[str, Any],
) -> int:
    """Calculate a 0-100 predator activity score for one hour."""
    # 1. Temperature score (0-100)
    t_min = profile["opt_temp_min"]
    t_max = profile["opt_temp_max"]
    if t_min <= temp <= t_max:
        temp_score = 100.0
    else:
        dist = min(abs(temp - t_min), abs(temp - t_max))
        temp_score = max(0.0, 100.0 - (dist * 10.0))

    # 2. Barometric pressure trend (3-hour delta in hPa)
    if -3.0 <= pressure_diff_3h <= -0.5:
        press_score = 100.0  # Falling slowly before a front (ideal)
    elif -0.5 < pressure_diff_3h <= 0.5:
        press_score = 75.0   # Stable
    elif pressure_diff_3h < -3.0:
        press_score = 60.0   # Rapid drop (storm incoming)
    else:
        press_score = 40.0   # Rising rapidly (post-front slowdown)

    # 3. Light / cloud cover score using actual sunrise/sunset phase
    is_golden = light_phase in ("dawn", "dusk")
    if profile["prefers_low_light"]:
        if is_golden:
            light_score = 95.0
        elif light_phase == "night":
            light_score = 70.0
        else:
            light_score = min(100.0, 30.0 + (cloud_cover * 0.7))
    else:
        if is_golden:
            light_score = 85.0
        elif light_phase == "night":
            light_score = 35.0
        else:
            light_score = max(40.0, 90.0 - (cloud_cover * 0.3))

    # 4. Wind score (km/h: light chop is helpful; calm is fair; strong wind hurts)
    if 5.0 <= wind <= 18.0:
        wind_score = 95.0
    elif wind < 5.0:
        wind_score = 70.0
    else:
        wind_score = max(20.0, 100.0 - ((wind - 18.0) * 4.0))

    weights = profile["weights"]
    total = (
        temp_score * weights["temp"]
        + press_score * weights["pressure"]
        + light_score * weights["light"]
        + wind_score * weights["wind"]
    )
    return max(0, min(100, round(total)))


def build_spot_forecast(
    spot: dict[str, Any],
    weather: dict[str, Any],
    species_profiles: dict[str, Any],
    golden_window_minutes: int,
) -> dict[str, Any]:
    """Transform Open-Meteo response into scored daily and hourly forecast records."""
    daily_raw = weather["daily"]
    hourly_raw = weather["hourly"]

    # Map each date string (YYYY-MM-DD) to its sunrise and sunset datetimes.
    # Because we request past_days=1 for 3-hour pressure deltas, skip index 0
    # (yesterday) in the exported forecast while still using it for lookback.
    sun_by_date: dict[str, tuple[datetime, datetime]] = {}
    for date_str, sr_str, ss_str in zip(
        daily_raw["time"], daily_raw["sunrise"], daily_raw["sunset"]
    ):
        sun_by_date[date_str] = (
            datetime.fromisoformat(sr_str),
            datetime.fromisoformat(ss_str),
        )

    forecast_dates = set(daily_raw["time"][1:]) if len(daily_raw["time"]) > 1 else set(daily_raw["time"])

    times = hourly_raw["time"]
    temps = hourly_raw["temperature_2m"]
    pressures = hourly_raw["pressure_msl"]
    clouds = hourly_raw["cloud_cover"]
    winds = hourly_raw["wind_speed_10m"]

    hourly_records: list[dict[str, Any]] = []
    best_by_day: dict[str, dict[str, dict[str, Any]]] = {
        date_str: {} for date_str in daily_raw["time"] if date_str in forecast_dates
    }

    for i, time_str in enumerate(times):
        date_str = time_str[:10]
        if date_str not in forecast_dates:
            continue

        temp = temps[i]
        pressure = pressures[i]
        cloud = clouds[i]
        wind = winds[i]
        if None in (temp, pressure, cloud, wind):
            continue

        prev_pressure = pressures[i - 3] if i >= 3 and pressures[i - 3] is not None else pressure
        pressure_diff_3h = pressure - prev_pressure

        dt = datetime.fromisoformat(time_str)
        sunrise_dt, sunset_dt = sun_by_date[date_str]
        light_phase = get_light_phase(dt, sunrise_dt, sunset_dt, golden_window_minutes)

        scores: dict[str, int] = {}
        for species_id in spot["species"]:
            profile = species_profiles[species_id]
            score = score_hour(
                temp=temp,
                pressure_diff_3h=pressure_diff_3h,
                cloud_cover=cloud,
                wind=wind,
                light_phase=light_phase,
                profile=profile,
            )
            scores[species_id] = score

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
                "pressure_hpa": round(pressure, 1),
                "pressure_diff_3h": round(pressure_diff_3h, 1),
                "cloud_cover_pct": round(cloud),
                "wind_kmh": round(wind, 1),
                "light_phase": light_phase,
                "scores": scores,
            }
        )

    daily_records: list[dict[str, Any]] = []
    for date_str, sr_str, ss_str in zip(
        daily_raw["time"], daily_raw["sunrise"], daily_raw["sunset"]
    ):
        if date_str not in forecast_dates:
            continue
        daily_records.append(
            {
                "date": date_str,
                "sunrise": sr_str,
                "sunset": ss_str,
                "best_windows": best_by_day.get(date_str, {}),
            }
        )

    return {
        "id": spot["id"],
        "name": spot["name"],
        "type": spot["type"],
        "lat": spot["lat"],
        "lon": spot["lon"],
        "species": spot["species"],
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
    golden_window_minutes = int(settings.get("golden_hour_window_minutes", 90))
    species_profiles = config["species_profiles"]

    spot_forecasts: list[dict[str, Any]] = []
    for spot in config["spots"]:
        print(f"Fetching weather for {spot['name']} ({spot['lat']}, {spot['lon']})...")
        weather = fetch_weather(
            lat=spot["lat"],
            lon=spot["lon"],
            tz_name=tz_name,
            forecast_days=forecast_days,
        )
        spot_forecasts.append(
            build_spot_forecast(
                spot=spot,
                weather=weather,
                species_profiles=species_profiles,
                golden_window_minutes=golden_window_minutes,
            )
        )

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "timezone": tz_name,
        "source": "Open-Meteo",
        "species_profiles": species_profiles,
        "spots": spot_forecasts,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"Wrote forecast for {len(spot_forecasts)} spots to {output_path}")
    return payload


if __name__ == "__main__":
    generate_forecast()
