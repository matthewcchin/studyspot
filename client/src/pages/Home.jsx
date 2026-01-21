import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SpotCard from "../components/SpotCard.jsx";
import { getSpots } from "../lib/api.js";

const Home = ({ savedIds, onSave, onUnsave }) => {
  const [spots, setSpots] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const loadSpots = async () => {
      const result = await getSpots();
      if (result.error) {
        setStatus("error");
        return;
      }
      setSpots(result.spots);
      setStatus("ready");
    };
    loadSpots();
  }, []);

  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Beli-style ratings for work-friendly spots</p>
          <h1>Rank study spots and remote desks like a local editor.</h1>
          <p className="subhead">
            Track Wi-Fi, noise, and outlet access with community reviews. Build your personal atlas of places where you
            get real work done.
          </p>
          <div className="hero-actions">
            <Link className="primary" to="/auth">
              Start a list
            </Link>
            <Link className="ghost" to="/rankings">
              Explore rankings
            </Link>
          </div>
        </div>
        <div className="hero-panel">
          <div className="hero-card">
            <span className="label">Today's spotlight</span>
            <h3>The Quiet Atrium</h3>
            <p>Sun-drenched desks, reliable Wi-Fi, and strict hush zones until noon.</p>
            <div className="hero-stat">4.7 / 5 overall focus</div>
          </div>
          <div className="hero-card muted">
            <span className="label">Top tags</span>
            <div className="tag-row">
              <span className="tag-pill">sunny</span>
              <span className="tag-pill">quiet</span>
              <span className="tag-pill">calls</span>
              <span className="tag-pill">library</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2>Freshly reviewed</h2>
            <p>Latest additions and community notes across cities.</p>
          </div>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-label">Active cities</span>
              <strong>4</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Reviews today</span>
              <strong>18</strong>
            </div>
          </div>
        </div>
        {status === "loading" && <p className="status">Loading spots...</p>}
        {status === "error" && <p className="status">Unable to load spots right now.</p>}
        {status === "ready" && (
          <div className="spot-grid">
            {spots.map((spot) => (
              <SpotCard key={spot.id} spot={spot} savedIds={savedIds} onSave={onSave} onUnsave={onUnsave} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
