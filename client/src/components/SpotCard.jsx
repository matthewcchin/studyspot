import { Link } from "react-router-dom";
import RatingBadge from "./RatingBadge.jsx";
import TagPill from "./TagPill.jsx";

const SpotCard = ({ spot, savedIds = [], onSave, onUnsave, variant = "grid" }) => {
  const tags = (spot.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean);
  const isSaved = savedIds.includes(spot.id);

  const handleSave = (event) => {
    event.preventDefault();
    if (isSaved) {
      onUnsave?.(spot.id);
    } else {
      onSave?.(spot.id);
    }
  };

  return (
    <Link to={`/spots/${spot.id}`} className={`spot-card ${variant}`}>
      <div className="spot-card__top">
        <div>
          <h3>{spot.name}</h3>
          <p className="spot-location">
            {spot.city} · {spot.neighborhood || "District"}
          </p>
        </div>
        <button type="button" className={`save-btn ${isSaved ? "saved" : ""}`} onClick={handleSave}>
          {isSaved ? "Saved" : "Save"}
        </button>
      </div>
      <p className="spot-description">{spot.description}</p>
      <div className="tag-row">
        {tags.slice(0, 4).map((tag) => (
          <TagPill key={tag} label={tag} />
        ))}
      </div>
      <div className="spot-meta">
        <RatingBadge rating={spot.avg_rating} count={spot.review_count} />
        <div className="metrics">
          <span>Wi-Fi {spot.wifi_rating}/5</span>
          <span>Noise {spot.noise_level}/5</span>
          <span>Outlets {spot.power_outlets}/5</span>
        </div>
      </div>
    </Link>
  );
};

export default SpotCard;
