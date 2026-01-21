import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Rankings from "./pages/Rankings.jsx";
import MapView from "./pages/MapView.jsx";
import SpotDetail from "./pages/SpotDetail.jsx";
import Profile from "./pages/Profile.jsx";
import Auth from "./pages/Auth.jsx";
import {
  getProfile,
  loginUser,
  registerUser,
  saveSpot,
  unsaveSpot
} from "./lib/api.js";

const App = () => {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem("studyspot_token"));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("studyspot_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [savedIds, setSavedIds] = useState([]);
  const [profile, setProfile] = useState(null);

  const isAuthed = Boolean(token);

  const handleAuth = async ({ mode, payload }) => {
    const result = mode === "login" ? await loginUser(payload) : await registerUser(payload);
    if (result.error) {
      return result;
    }
    localStorage.setItem("studyspot_token", result.token);
    localStorage.setItem("studyspot_user", JSON.stringify(result.user));
    setToken(result.token);
    setUser(result.user);
    navigate("/profile");
    return result;
  };

  const handleLogout = () => {
    localStorage.removeItem("studyspot_token");
    localStorage.removeItem("studyspot_user");
    setToken(null);
    setUser(null);
    setProfile(null);
    setSavedIds([]);
    navigate("/");
  };

  const handleSave = async (spotId) => {
    if (!token) {
      navigate("/auth");
      return;
    }
    await saveSpot(spotId, token);
    setSavedIds((prev) => (prev.includes(spotId) ? prev : [...prev, spotId]));
  };

  const handleUnsave = async (spotId) => {
    if (!token) {
      return;
    }
    await unsaveSpot(spotId, token);
    setSavedIds((prev) => prev.filter((id) => id !== spotId));
  };

  useEffect(() => {
    const loadProfile = async () => {
      if (!token) return;
      const result = await getProfile(token);
      if (result.error) {
        return;
      }
      setProfile(result);
      setSavedIds(result.savedSpots.map((spot) => spot.id));
    };
    loadProfile();
  }, [token]);

  const navItems = useMemo(
    () => [
      { label: "Discover", path: "/" },
      { label: "Rankings", path: "/rankings" },
      { label: "Map", path: "/map" },
      { label: "Profile", path: "/profile" }
    ],
    []
  );

  return (
    <div className="app-shell">
      <header className="top-bar">
        <Link to="/" className="brand">
          StudySpot Atlas
        </Link>
        <nav className="nav-links">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="auth-actions">
          {isAuthed ? (
            <>
              <span className="user-chip">{user?.name}</span>
              <button type="button" className="ghost" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <Link className="ghost" to="/auth">
              Sign in
            </Link>
          )}
        </div>
      </header>
      <main>
        <Routes>
          <Route
            path="/"
            element={<Home savedIds={savedIds} onSave={handleSave} onUnsave={handleUnsave} />}
          />
          <Route
            path="/rankings"
            element={<Rankings savedIds={savedIds} onSave={handleSave} onUnsave={handleUnsave} />}
          />
          <Route path="/map" element={<MapView savedIds={savedIds} onSave={handleSave} onUnsave={handleUnsave} />} />
          <Route
            path="/spots/:id"
            element={<SpotDetail isAuthed={isAuthed} token={token} onSave={handleSave} savedIds={savedIds} />}
          />
          <Route
            path="/profile"
            element={<Profile profile={profile} token={token} onSave={handleSave} onUnsave={handleUnsave} />}
          />
          <Route path="/auth" element={<Auth onAuth={handleAuth} />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
