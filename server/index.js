import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { initDb, getDb } from "./db.js";

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "studyspot_secret";

initDb();
const db = getDb();

app.use(cors());
app.use(express.json());

const buildSpotSelect = () => `
  SELECT
    spots.*,
    ROUND(AVG(reviews.rating), 1) AS avg_rating,
    COUNT(reviews.id) AS review_count
  FROM spots
  LEFT JOIN reviews ON spots.id = reviews.spot_id
`;

const buildSpotListQuery = ({ city, tag, sort }) => {
  const conditions = [];
  const params = [];
  if (city) {
    conditions.push("LOWER(spots.city) = LOWER(?)");
    params.push(city);
  }
  if (tag) {
    conditions.push("spots.tags LIKE ?");
    params.push(`%${tag}%`);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderClause = sort === "rank" ? "ORDER BY avg_rating DESC, review_count DESC" : "ORDER BY spots.created_at DESC";
  return {
    sql: `${buildSpotSelect()} ${whereClause} GROUP BY spots.id ${orderClause}`,
    params
  };
};

const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.replace("Bearer ", "") : null;
  if (!token) {
    return res.status(401).json({ error: "Missing auth token" });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid auth token" });
  }
};

const createToken = (user) =>
  jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, {
    expiresIn: "7d"
  });

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }
  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
    .run(name, email, passwordHash);
  const user = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(result.lastInsertRowid);
  const token = createToken(user);
  res.json({ token, user });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = createToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get("/api/spots", (req, res) => {
  const { city, tag, sort } = req.query;
  const query = buildSpotListQuery({ city, tag, sort });
  const spots = db.prepare(query.sql).all(...query.params);
  res.json({ spots });
});

app.get("/api/spots/:id", (req, res) => {
  const spot = db
    .prepare(`${buildSpotSelect()} WHERE spots.id = ? GROUP BY spots.id`)
    .get(req.params.id);
  if (!spot) {
    return res.status(404).json({ error: "Spot not found" });
  }
  const reviews = db
    .prepare(
      `
      SELECT reviews.*, users.name AS user_name
      FROM reviews
      JOIN users ON users.id = reviews.user_id
      WHERE reviews.spot_id = ?
      ORDER BY reviews.created_at DESC
    `
    )
    .all(req.params.id);
  res.json({ spot, reviews });
});

app.post("/api/spots", requireAuth, (req, res) => {
  const {
    name,
    city,
    neighborhood,
    address,
    description,
    tags,
    wifi_rating,
    noise_level,
    power_outlets,
    seating,
    sunlight,
    price_level,
    lat,
    lng
  } = req.body;
  if (!name || !city || !wifi_rating || !noise_level || !power_outlets || !seating || !sunlight || !price_level) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const result = db
    .prepare(
      `
      INSERT INTO spots
        (name, city, neighborhood, address, description, tags, wifi_rating, noise_level, power_outlets, seating, sunlight, price_level, lat, lng, created_by)
      VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    )
    .run(
      name,
      city,
      neighborhood || "",
      address || "",
      description || "",
      tags || "",
      wifi_rating,
      noise_level,
      power_outlets,
      seating,
      sunlight,
      price_level,
      lat || 0,
      lng || 0,
      req.user.id
    );
  const spot = db
    .prepare(`${buildSpotSelect()} WHERE spots.id = ? GROUP BY spots.id`)
    .get(result.lastInsertRowid);
  res.status(201).json({ spot });
});

app.put("/api/spots/:id", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM spots WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Spot not found" });
  }
  if (existing.created_by !== req.user.id) {
    return res.status(403).json({ error: "Not allowed" });
  }
  const updates = {
    name: req.body.name ?? existing.name,
    city: req.body.city ?? existing.city,
    neighborhood: req.body.neighborhood ?? existing.neighborhood,
    address: req.body.address ?? existing.address,
    description: req.body.description ?? existing.description,
    tags: req.body.tags ?? existing.tags,
    wifi_rating: req.body.wifi_rating ?? existing.wifi_rating,
    noise_level: req.body.noise_level ?? existing.noise_level,
    power_outlets: req.body.power_outlets ?? existing.power_outlets,
    seating: req.body.seating ?? existing.seating,
    sunlight: req.body.sunlight ?? existing.sunlight,
    price_level: req.body.price_level ?? existing.price_level,
    lat: req.body.lat ?? existing.lat,
    lng: req.body.lng ?? existing.lng
  };
  db.prepare(
    `
    UPDATE spots SET
      name = ?, city = ?, neighborhood = ?, address = ?, description = ?, tags = ?, wifi_rating = ?, noise_level = ?,
      power_outlets = ?, seating = ?, sunlight = ?, price_level = ?, lat = ?, lng = ?
    WHERE id = ?
  `
  ).run(
    updates.name,
    updates.city,
    updates.neighborhood,
    updates.address,
    updates.description,
    updates.tags,
    updates.wifi_rating,
    updates.noise_level,
    updates.power_outlets,
    updates.seating,
    updates.sunlight,
    updates.price_level,
    updates.lat,
    updates.lng,
    req.params.id
  );
  const spot = db
    .prepare(`${buildSpotSelect()} WHERE spots.id = ? GROUP BY spots.id`)
    .get(req.params.id);
  res.json({ spot });
});

app.delete("/api/spots/:id", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM spots WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Spot not found" });
  }
  if (existing.created_by !== req.user.id) {
    return res.status(403).json({ error: "Not allowed" });
  }
  db.prepare("DELETE FROM reviews WHERE spot_id = ?").run(req.params.id);
  db.prepare("DELETE FROM saves WHERE spot_id = ?").run(req.params.id);
  db.prepare("DELETE FROM spots WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

app.post("/api/spots/:id/reviews", requireAuth, (req, res) => {
  const { rating, notes, work_time } = req.body;
  const spot = db.prepare("SELECT id FROM spots WHERE id = ?").get(req.params.id);
  if (!spot) {
    return res.status(404).json({ error: "Spot not found" });
  }
  if (!rating) {
    return res.status(400).json({ error: "Rating is required" });
  }
  db.prepare(
    "INSERT INTO reviews (spot_id, user_id, rating, notes, work_time) VALUES (?, ?, ?, ?, ?)"
  ).run(req.params.id, req.user.id, rating, notes || "", work_time || "");
  const reviews = db
    .prepare(
      `
      SELECT reviews.*, users.name AS user_name
      FROM reviews
      JOIN users ON users.id = reviews.user_id
      WHERE reviews.spot_id = ?
      ORDER BY reviews.created_at DESC
    `
    )
    .all(req.params.id);
  res.status(201).json({ reviews });
});

app.get("/api/rankings", (req, res) => {
  const { city, tag, limit } = req.query;
  const query = buildSpotListQuery({ city, tag, sort: "rank" });
  const result = db.prepare(`${query.sql} LIMIT ?`).all(...query.params, Number(limit || 10));
  res.json({ spots: result });
});

app.get("/api/users/me", requireAuth, (req, res) => {
  const user = db
    .prepare("SELECT id, name, email, created_at FROM users WHERE id = ?")
    .get(req.user.id);
  const savedSpots = db
    .prepare(
      `
      SELECT spots.*, ROUND(AVG(reviews.rating), 1) AS avg_rating, COUNT(reviews.id) AS review_count
      FROM saves
      JOIN spots ON spots.id = saves.spot_id
      LEFT JOIN reviews ON spots.id = reviews.spot_id
      WHERE saves.user_id = ?
      GROUP BY spots.id
      ORDER BY saves.created_at DESC
    `
    )
    .all(req.user.id);
  const mySpots = db
    .prepare(
      `
      SELECT spots.*, ROUND(AVG(reviews.rating), 1) AS avg_rating, COUNT(reviews.id) AS review_count
      FROM spots
      LEFT JOIN reviews ON spots.id = reviews.spot_id
      WHERE spots.created_by = ?
      GROUP BY spots.id
      ORDER BY spots.created_at DESC
    `
    )
    .all(req.user.id);
  res.json({ user, savedSpots, mySpots });
});

app.post("/api/users/me/saves", requireAuth, (req, res) => {
  const { spotId } = req.body;
  if (!spotId) {
    return res.status(400).json({ error: "spotId required" });
  }
  db.prepare("INSERT OR IGNORE INTO saves (user_id, spot_id) VALUES (?, ?)").run(req.user.id, spotId);
  res.status(201).json({ ok: true });
});

app.delete("/api/users/me/saves/:spotId", requireAuth, (req, res) => {
  db.prepare("DELETE FROM saves WHERE user_id = ? AND spot_id = ?").run(req.user.id, req.params.spotId);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`StudySpot server running on ${PORT}`);
});
