const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/User");
const Car = require("../models/Car");
const CARS_SEED = require("../data/carsSeed");
const { hashPassword } = require("../utils/auth");

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "automart-data")
  : path.join(__dirname, "..", "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readLocalUsers() {
  ensureDataDir();
  if (!fs.existsSync(USERS_FILE)) {
    const demoUsers = [
      {
        id: crypto.randomUUID(),
        name: "Alex Rivera",
        email: "driver@automart.io",
        passwordHash: hashPassword("automart123"),
        location: "San Jose, CA",
        savedCarIds: ["toyota-rav4-hybrid-2026", "honda-civic-hatchback-2026"],
        savedSearches: [],
        createdAt: new Date().toISOString(),
      },
    ];
    fs.writeFileSync(USERS_FILE, JSON.stringify(demoUsers, null, 2), "utf8");
    return demoUsers;
  }

  try {
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    location: user.location || "Metro Area",
    savedCarIds: Array.isArray(user.savedCarIds) ? user.savedCarIds : [],
    savedSearches: Array.isArray(user.savedSearches) ? user.savedSearches : [],
    createdAt: user.createdAt,
  };
}

async function ensureCarsSeeded() {
  if (!isMongoConnected()) {
    return;
  }
  const count = await Car.countDocuments();
  if (count === 0) {
    await Car.insertMany(CARS_SEED);
    console.log(`Seeded ${CARS_SEED.length} cars into MongoDB.`);
  }
}

async function getAllCars() {
  if (isMongoConnected()) {
    await ensureCarsSeeded();
    const docs = await Car.find({}).lean();
    return docs.map((doc) => ({
      ...doc,
      id: doc.slug || String(doc._id),
    }));
  }

  return CARS_SEED.map((car) => ({
    ...car,
    id: car.slug,
  }));
}

async function getCarBySlugOrId(idOrSlug) {
  const cars = await getAllCars();
  return (
    cars.find(
      (c) =>
        c.slug === idOrSlug ||
        String(c._id || "") === String(idOrSlug) ||
        c.id === idOrSlug
    ) || null
  );
}

async function findUserByEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized) return null;

  if (isMongoConnected()) {
    return User.findOne({ email: normalized }).lean();
  }

  const users = readLocalUsers();
  return users.find((u) => u.email === normalized) || null;
}

async function findUserById(id) {
  if (!id) return null;

  if (isMongoConnected()) {
    return User.findById(id).lean();
  }

  const users = readLocalUsers();
  return users.find((u) => u.id === String(id)) || null;
}

async function createUser({ name, email, passwordHash, location }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const cleanName = String(name).trim();
  const cleanLocation = String(location || "Metro Area").trim() || "Metro Area";

  if (isMongoConnected()) {
    const doc = await User.create({
      name: cleanName,
      email: normalizedEmail,
      passwordHash,
      location: cleanLocation,
      savedCarIds: [],
      savedSearches: [],
    });
    return doc.toObject();
  }

  const users = readLocalUsers();
  const newUser = {
    id: crypto.randomUUID(),
    name: cleanName,
    email: normalizedEmail,
    passwordHash,
    location: cleanLocation,
    savedCarIds: [],
    savedSearches: [],
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeLocalUsers(users);
  return newUser;
}

async function toggleSavedCar(userId, carSlug) {
  if (isMongoConnected()) {
    const user = await User.findById(userId);
    if (!user) return null;
    const exists = user.savedCarIds.includes(carSlug);
    user.savedCarIds = exists
      ? user.savedCarIds.filter((id) => id !== carSlug)
      : [...user.savedCarIds, carSlug];
    await user.save();
    return user.savedCarIds;
  }

  const users = readLocalUsers();
  const idx = users.findIndex((u) => u.id === String(userId));
  if (idx === -1) return null;
  const current = Array.isArray(users[idx].savedCarIds)
    ? users[idx].savedCarIds
    : [];
  const exists = current.includes(carSlug);
  users[idx].savedCarIds = exists
    ? current.filter((id) => id !== carSlug)
    : [...current, carSlug];
  writeLocalUsers(users);
  return users[idx].savedCarIds;
}

async function addSavedSearch(userId, { label, preferences }) {
  const entry = {
    id: crypto.randomUUID(),
    label: String(label || "Custom Car Search").trim().slice(0, 60),
    preferences,
    createdAt: new Date().toISOString(),
  };

  if (isMongoConnected()) {
    const user = await User.findById(userId);
    if (!user) return null;
    user.savedSearches = [entry, ...(user.savedSearches || [])].slice(0, 8);
    await user.save();
    return user.savedSearches;
  }

  const users = readLocalUsers();
  const idx = users.findIndex((u) => u.id === String(userId));
  if (idx === -1) return null;
  const current = Array.isArray(users[idx].savedSearches)
    ? users[idx].savedSearches
    : [];
  users[idx].savedSearches = [entry, ...current].slice(0, 8);
  writeLocalUsers(users);
  return users[idx].savedSearches;
}

async function removeSavedSearch(userId, searchId) {
  if (isMongoConnected()) {
    const user = await User.findById(userId);
    if (!user) return null;
    user.savedSearches = (user.savedSearches || []).filter(
      (item) => item.id !== searchId
    );
    await user.save();
    return user.savedSearches;
  }

  const users = readLocalUsers();
  const idx = users.findIndex((u) => u.id === String(userId));
  if (idx === -1) return null;
  users[idx].savedSearches = (users[idx].savedSearches || []).filter(
    (item) => item.id !== searchId
  );
  writeLocalUsers(users);
  return users[idx].savedSearches;
}

module.exports = {
  isMongoConnected,
  ensureCarsSeeded,
  getAllCars,
  getCarBySlugOrId,
  findUserByEmail,
  findUserById,
  createUser,
  sanitizeUser,
  toggleSavedCar,
  addSavedSearch,
  removeSavedSearch,
};
