import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import RatingBadge from "../components/RatingBadge.jsx";
import ReviewCard from "../components/ReviewCard.jsx";
import TagPill from "../components/TagPill.jsx";
import { createReview, getSpot } from "../lib/api.js";

const SpotDetail = ({ isAuthed, token, savedIds, onSave }) => {
  const { id } = useParams();
  const [spot, setSpot] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState("loading");
  const [form, setForm] = useState({ rating: 5, notes: "", work_time: "Morning" });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadSpot = async () => {
      const result = await getSpot(id);
      if (result.error) {
        setStatus("error");
        return;
      }
      setSpot(result.spot);
      setReviews(result.reviews);
      setStatus("ready");
    };
    loadSpot();
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAuthed) {
      setMessage("Sign in to leave a review.");
      return;
    }
    const result = await createReview(id, form, token);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setReviews(result.reviews);
    setForm({ rating: 5, notes: "", work_time: "Morning" });
    setMessage("Review added.");
  };

  if (status === "loading") {
    return <p className="status">Loading spot details...</p>;
  }
  if (status === "error" || !spot) {
    return <p className="status">Spot not found.</p>;
  }

  const tags = (spot.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean);
  const isSaved = savedIds.includes(spot.id);

  return (
    <div className="page">
      <section className="section detail-hero">
        <div>
          <p className="eyebrow">{spot.city}</p>
          <h2>{spot.name}</h2>
          <p className="subhead">{spot.description}</p>
          <div className="tag-row">
            {tags.map((tag) => (
              <TagPill key={tag} label={tag} />
            ))}
          </div>
        </div>
        <div className="detail-panel">
          <RatingBadge rating={spot.avg_rating} count={spot.review_count} />
          <div className="detail-metrics">
            <div>
              <span>Wi-Fi</span>
              <strong>{spot.wifi_rating}/5</strong>
            </div>
            <div>
              <span>Noise</span>
              <strong>{spot.noise_level}/5</strong>
            </div>
            <div>
              <span>Power</span>
              <strong>{spot.power_outlets}/5</strong>
            </div>
            <div>
              <span>Seating</span>
              <strong>{spot.seating}/5</strong>
            </div>
          </div>
          <button type="button" className="primary" onClick={() => onSave?.(spot.id)} disabled={isSaved}>
            {isSaved ? "Saved" : "Save to list"}
          </button>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h3>Community reviews</h3>
            <p>Notes about focus time, vibe, and productivity hacks.</p>
          </div>
        </div>
        <div className="review-layout">
          <div className="review-grid">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
          <form className="review-form" onSubmit={handleSubmit}>
            <h4>Add your review</h4>
            <label>
              Rating
              <select
                value={form.rating}
                onChange={(event) => setForm((prev) => ({ ...prev, rating: Number(event.target.value) }))}
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Best time to work
              <select
                value={form.work_time}
                onChange={(event) => setForm((prev) => ({ ...prev, work_time: event.target.value }))}
              >
                {[
                  "Morning",
                  "Midday",
                  "Afternoon",
                  "Evening",
                  "Anytime"
                ].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Notes
              <textarea
                rows="4"
                value={form.notes}
                onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                placeholder="What helped you focus here?"
              />
            </label>
            {message && <p className="status">{message}</p>}
            <button type="submit" className="primary">
              Post review
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default SpotDetail;
