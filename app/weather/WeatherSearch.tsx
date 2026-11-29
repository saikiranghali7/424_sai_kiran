"use client";

import { FormEvent, useState } from "react";
import styles from "./weather.module.css";

type WeatherResult = {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  code: number;
  time: string;
};

type GeoLocation = { name: string; country?: string; latitude: number; longitude: number };

const conditions: Record<number, { label: string; icon: string }> = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Drizzle", icon: "🌦️" },
  55: { label: "Heavy drizzle", icon: "🌧️" },
  56: { label: "Freezing drizzle", icon: "🌧️" },
  57: { label: "Heavy freezing drizzle", icon: "🌧️" },
  61: { label: "Light rain", icon: "🌦️" },
  63: { label: "Rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  66: { label: "Freezing rain", icon: "🌧️" },
  67: { label: "Heavy freezing rain", icon: "🌧️" },
  71: { label: "Light snow", icon: "🌨️" },
  73: { label: "Snow", icon: "🌨️" },
  75: { label: "Heavy snow", icon: "❄️" },
  77: { label: "Snow grains", icon: "❄️" },
  80: { label: "Rain showers", icon: "🌦️" },
  81: { label: "Showers", icon: "🌧️" },
  82: { label: "Heavy showers", icon: "⛈️" },
  85: { label: "Snow showers", icon: "🌨️" },
  86: { label: "Heavy snow showers", icon: "❄️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm with hail", icon: "⛈️" },
  99: { label: "Severe thunderstorm", icon: "⛈️" },
};

export default function WeatherSearch() {
  const [city, setCity] = useState("");
  const [result, setResult] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchWeather(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = city.trim();
    if (!query) {
      setError("Please enter a city name to search.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
      );
      if (!geoResponse.ok) throw new Error("Could not connect to the location service. Please try again.");
      const geoData = await geoResponse.json();
      const place: GeoLocation | undefined = geoData.results?.[0];
      if (!place) throw new Error("City not found. Check the spelling and try another city.");

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
      );
      if (!weatherResponse.ok) throw new Error("Weather data is temporarily unavailable. Please retry.");
      const weatherData = await weatherResponse.json();
      const current = weatherData.current;
      if (!current) throw new Error("No current weather data was returned for this location.");

      setResult({
        city: place.name,
        country: place.country ?? "",
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        code: current.weather_code,
        time: current.time,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const condition = result ? conditions[result.code] ?? { label: "Weather conditions", icon: "🌡️" } : null;

  return (
    <div className={styles.wrapper}>
      <form className={styles.searchForm} onSubmit={searchWeather}>
        <span className={styles.searchIcon} aria-hidden="true">⌕</span>
        <input
          className={styles.input}
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Search a city, e.g. Bengaluru"
          aria-label="City name"
          disabled={loading}
        />
        <button className={styles.searchButton} type="submit" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {loading && <div className={styles.loading} role="status"><span className={styles.spinner} /> Fetching weather data…</div>}
      {error && <div className={styles.error} role="alert">{error}</div>}

      {result && condition && (
        <article className={styles.weatherCard} aria-live="polite">
          <div className={styles.cardTop}>
            <div>
              <div className={styles.locationLabel}>CURRENT WEATHER</div>
              <h2>{result.city}<span>{result.country ? `, ${result.country}` : ""}</span></h2>
              <p className={styles.updated}>Local time · {result.time.replace("T", " ")}</p>
            </div>
            <div className={styles.weatherIcon} aria-label={condition.label}>{condition.icon}</div>
          </div>
          <div className={styles.temperatureRow}>
            <div className={styles.temperature}>{Math.round(result.temperature)}<span>°C</span></div>
            <div className={styles.condition}>
              <strong>{condition.label}</strong>
              <span>Feels like {Math.round(result.feelsLike)}°C</span>
            </div>
          </div>
          <div className={styles.metrics}>
            <div className={styles.metric}><span className={styles.metricIcon}>💧</span><div><span>Humidity</span><strong>{result.humidity}%</strong></div></div>
            <div className={styles.metric}><span className={styles.metricIcon}>🌬️</span><div><span>Wind speed</span><strong>{result.wind} km/h</strong></div></div>
          </div>
        </article>
      )}
    </div>
  );
}
