import Database from "better-sqlite3";
import bcrypt from "bcryptjs";

const db = new Database("data.db");
db.pragma("journal_mode = WAL");

export const initDb = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS spots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      neighborhood TEXT,
      address TEXT,
      description TEXT,
      tags TEXT,
      wifi_rating INTEGER NOT NULL,
      noise_level INTEGER NOT NULL,
      power_outlets INTEGER NOT NULL,
      seating INTEGER NOT NULL,
      sunlight INTEGER NOT NULL,
      price_level INTEGER NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      spot_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      rating INTEGER NOT NULL,
      notes TEXT,
      work_time TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (spot_id) REFERENCES spots(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS saves (
      user_id INTEGER NOT NULL,
      spot_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, spot_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (spot_id) REFERENCES spots(id)
    );
  `);

  const spotCount = db.prepare("SELECT COUNT(*) AS count FROM spots").get().count;
  if (spotCount === 0) {
    seedDb();
  }
};

export const getDb = () => db;

const seedDb = () => {
  const passwordHash = bcrypt.hashSync("demo1234", 10);
  const createUser = db.prepare(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)"
  );
  createUser.run("Avery Hart", "avery@example.com", passwordHash);
  createUser.run("Jordan Lee", "jordan@example.com", passwordHash);
  createUser.run("Riley Park", "riley@example.com", passwordHash);

  const createSpot = db.prepare(`
    INSERT INTO spots
      (name, city, neighborhood, address, description, tags, wifi_rating, noise_level, power_outlets, seating, sunlight, price_level, lat, lng, created_by)
    VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const spotIds = [];
  spotIds.push(
    createSpot.run(
      "The Quiet Atrium",
      "Seattle",
      "Capitol Hill",
      "1220 East Pike St",
      "Glass-roofed atrium with long communal tables and steady Wi-Fi. Calm mornings, lively afternoons.",
      "sunny,plants,quiet,coffee",
      5,
      2,
      4,
      4,
      5,
      3,
      47.6147,
      -122.3206,
      1
    ).lastInsertRowid
  );
  spotIds.push(
    createSpot.run(
      "Lantern Library",
      "Portland",
      "Pearl District",
      "815 NW Couch St",
      "Candlelit reading room with hush signage, abundant power strips, and cozy solo seating.",
      "library,quiet,solo,focus",
      4,
      1,
      5,
      3,
      3,
      1,
      45.5235,
      -122.6849,
      2
    ).lastInsertRowid
  );
  spotIds.push(
    createSpot.run(
      "Harborlight Commons",
      "San Francisco",
      "Embarcadero",
      "22 Ferry Plaza",
      "Warehouse-style co-working cafe with bay views, ambient music, and a pastry bar.",
      "views,loud,coffee,group",
      4,
      4,
      3,
      5,
      4,
      4,
      37.7957,
      -122.3937,
      1
    ).lastInsertRowid
  );
  spotIds.push(
    createSpot.run(
      "Copper Kettle Club",
      "Austin",
      "South Congress",
      "1507 South Congress Ave",
      "Cozy roastery with leather booths, warm lighting, and a backyard patio for calls.",
      "cozy,patio,coffee,creative",
      5,
      3,
      4,
      4,
      2,
      2,
      30.2472,
      -97.7508,
      3
    ).lastInsertRowid
  );

  const createReview = db.prepare(
    "INSERT INTO reviews (spot_id, user_id, rating, notes, work_time) VALUES (?, ?, ?, ?, ?)"
  );
  createReview.run(spotIds[0], 2, 5, "Super focused before 11am. Plenty of outlets.", "Morning");
  createReview.run(spotIds[0], 3, 4, "Bring headphones after lunch, but still productive.", "Afternoon");
  createReview.run(spotIds[1], 1, 5, "The quietest space I've found in the city.", "Evening");
  createReview.run(spotIds[2], 2, 4, "Views are incredible. Noise picks up around 2pm.", "Afternoon");
  createReview.run(spotIds[3], 3, 4, "Great for team syncs and solo planning.", "Midday");

  const createSave = db.prepare("INSERT INTO saves (user_id, spot_id) VALUES (?, ?)");
  createSave.run(1, spotIds[0]);
  createSave.run(1, spotIds[2]);
  createSave.run(2, spotIds[1]);
};
