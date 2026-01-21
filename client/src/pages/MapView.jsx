import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import SpotCard from "../components/SpotCard.jsx";
import { getSpots } from "../lib/api.js";

const MapView = ({ savedIds, onSave, onUnsave }) => {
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

  const bounds = useMemo(() => {
    if (!spots.length) return null;
    return L.latLngBounds(spots.map((spot) => [spot.lat, spot.lng]));
  }, [spots]);

  const markers = useMemo(() => {
    return spots.map((spot, index) => ({
      ...spot,
      index: index + 1,
      icon: L.divIcon({
        className: "map-pin-icon",
        html: `<span>${index + 1}</span>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      })
    }));
  }, [spots]);

  const mapCenter = useMemo(() => {
    if (spots.length) {
      return [spots[0].lat, spots[0].lng];
    }
    return [40.7128, -74.006];
  }, [spots]);

  return (
    <div className="page">
      <section className="section map-section">
        <div className="section-header">
          <div>
            <h2>City map overlay</h2>
            <p>Scan pins and jump to the highest-rated desks across cities.</p>
          </div>
        </div>
        <div className="map-layout">
            <div className="map-panel">
              <div className="map-surface">
                <MapContainer
                  className="map-canvas"
                  center={mapCenter}
                  zoom={12}
                  bounds={bounds || undefined}
                  scrollWheelZoom
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {markers.map((spot) => (
                    <Marker key={spot.id} position={[spot.lat, spot.lng]} icon={spot.icon}>
                      <Popup>
                        <div className="map-popup">
                          <strong>{spot.name}</strong>
                          <p>
                            {spot.city} · {spot.neighborhood || "District"}
                          </p>
                          <p>
                            Rating {spot.avg_rating} ({spot.review_count} reviews)
                          </p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            <div className="map-legend">
              <div>
                <strong>Focus clusters</strong>
                <p>Pin size scales with total reviews.</p>
              </div>
              <button type="button" className="ghost">
                Filter pins
              </button>
            </div>
          </div>
          <div className="map-list">
            {status === "loading" && <p className="status">Loading map spots...</p>}
            {status === "error" && <p className="status">Unable to load map view right now.</p>}
            {status === "ready" &&
              spots.map((spot) => (
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  savedIds={savedIds}
                  onSave={onSave}
                  onUnsave={onUnsave}
                  variant="list"
                />
              ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default MapView;
