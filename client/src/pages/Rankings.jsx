import { useEffect, useState } from "react";
import SpotCard from "../components/SpotCard.jsx";
import { getRankings } from "../lib/api.js";

const CITY_OPTIONS = ["All", "Seattle", "Portland", "San Francisco", "Austin"];

const Rankings = ({ savedIds, onSave, onUnsave }) => {
  const [spots, setSpots] = useState([]);
  const [city, setCity] = useState("All");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const loadRankings = async () => {
      setStatus("loading");
      const result = await getRankings({ city: city === "All" ? "" : city, limit: 12 });
      if (result.error) {
        setStatus("error");
        return;
      }
      setSpots(result.spots);
      setStatus("ready");
    };
    loadRankings();
  }, [city]);

  return (
    <div className="page">
      <section className="section">
        <div className="section-header">
          <div>
            <h2>Rankings by focus score</h2>
            <p>Top-rated desks for deep work, meetings, or quiet study sessions.</p>
          </div>
          <div className="filter-row">
            {CITY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={city === option ? "filter-btn active" : "filter-btn"}
                onClick={() => setCity(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        {status === "loading" && <p className="status">Loading rankings...</p>}
        {status === "error" && <p className="status">Unable to load rankings right now.</p>}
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

export default Rankings;
