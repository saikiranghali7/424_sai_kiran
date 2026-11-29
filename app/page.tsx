import Link from "next/link";
import WeatherSearch from "./weather/WeatherSearch";

export default function Home() {
  return (
    <main className="page-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Weather home">
          <span className="brand-icon">☀</span>
          <span>Weather<span className="brand-light">ly</span></span>
        </Link>
        <span className="topbar-label">CITY WEATHER</span>
      </header>
      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-dot" /> WEATHER, AT A GLANCE</div>
        <h1>Find your city.<br /><span>Feel the forecast.</span></h1>
        <p className="hero-copy">A little sunshine, a little clarity. Get current conditions for anywhere in the world.</p>
        <WeatherSearch />
      </section>
      <footer className="footer">
        <span>Weather data by Open-Meteo</span>
        <span>Made for WAF-II Experiential Learning</span>
      </footer>
    </main>
  );
}
