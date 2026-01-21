import { useState } from "react";
import SpotCard from "../components/SpotCard.jsx";
import { createSpot } from "../lib/api.js";

const emptyForm = {
  name: "",
  city: "",
  neighborhood: "",
  address: "",
  description: "",
  tags: "",
  wifi_rating: 4,
  noise_level: 3,
  power_outlets: 4,
  seating: 4,
  sunlight: 3,
  price_level: 2,
  lat: 0,
  lng: 0
};

const Profile = ({ profile, token, onSave, onUnsave }) => {
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token) {
      setMessage("Sign in to add spots.");
      return;
    }
    const result = await createSpot(form, token);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setMessage("Spot added. Refresh to see it in your list.");
    setForm(emptyForm);
  };

  const savedSpotIds = profile?.savedSpots?.map((spot) => spot.id) || [];

  if (!token) {
    return (
      <div className="page">
        <section className="section">
          <h2>Sign in to build your list</h2>
          <p className="subhead">Save your favorite desks, track reviews, and add new locations.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="section profile-hero">
        <div>
          <p className="eyebrow">Your StudySpot</p>
          <h2>{profile?.user?.name || "Member"}</h2>
          <p className="subhead">{profile?.user?.email}</p>
        </div>
        <div className="profile-metrics">
          <div>
            <span>Saved spots</span>
            <strong>{profile?.savedSpots?.length || 0}</strong>
          </div>
          <div>
            <span>Added spots</span>
            <strong>{profile?.mySpots?.length || 0}</strong>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h3>Your saved list</h3>
            <p>Quick links to the spots you want to return to.</p>
          </div>
        </div>
        <div className="spot-grid">
          {(profile?.savedSpots || []).map((spot) => (
            <SpotCard key={spot.id} spot={spot} savedIds={savedSpotIds} onSave={onSave} onUnsave={onUnsave} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h3>Spots you added</h3>
            <p>Manage your contributions to the community atlas.</p>
          </div>
        </div>
        <div className="spot-grid">
          {(profile?.mySpots || []).map((spot) => (
            <SpotCard key={spot.id} spot={spot} savedIds={savedSpotIds} onSave={onSave} onUnsave={onUnsave} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h3>Add a new spot</h3>
            <p>Share a new desk with the community in under a minute.</p>
          </div>
        </div>
        <form className="spot-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Spot name
              <input
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Name"
                required
              />
            </label>
            <label>
              City
              <input
                value={form.city}
                onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
                placeholder="City"
                required
              />
            </label>
            <label>
              Neighborhood
              <input
                value={form.neighborhood}
                onChange={(event) => setForm((prev) => ({ ...prev, neighborhood: event.target.value }))}
                placeholder="Neighborhood"
              />
            </label>
            <label>
              Address
              <input
                value={form.address}
                onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
                placeholder="Address"
              />
            </label>
            <label className="full">
              Description
              <textarea
                rows="3"
                value={form.description}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="What makes it work-friendly?"
              />
            </label>
            <label className="full">
              Tags (comma separated)
              <input
                value={form.tags}
                onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
                placeholder="quiet, sunny, calls"
              />
            </label>
          </div>
          <div className="rating-grid">
            {[
              { key: "wifi_rating", label: "Wi-Fi" },
              { key: "noise_level", label: "Noise" },
              { key: "power_outlets", label: "Outlets" },
              { key: "seating", label: "Seating" },
              { key: "sunlight", label: "Sunlight" },
              { key: "price_level", label: "Price" }
            ].map((metric) => (
              <label key={metric.key}>
                {metric.label}
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={form[metric.key]}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, [metric.key]: Number(event.target.value) }))
                  }
                />
              </label>
            ))}
            <label>
              Latitude
              <input
                type="number"
                step="0.0001"
                value={form.lat}
                onChange={(event) => setForm((prev) => ({ ...prev, lat: Number(event.target.value) }))}
              />
            </label>
            <label>
              Longitude
              <input
                type="number"
                step="0.0001"
                value={form.lng}
                onChange={(event) => setForm((prev) => ({ ...prev, lng: Number(event.target.value) }))}
              />
            </label>
          </div>
          {message && <p className="status">{message}</p>}
          <button type="submit" className="primary">
            Add spot
          </button>
        </form>
      </section>
    </div>
  );
};

export default Profile;
