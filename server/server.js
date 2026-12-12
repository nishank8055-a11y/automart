const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const carRoutes = require("./routes/cars");
const garageRoutes = require("./routes/garage");
const { ensureCarsSeeded, isMongoConnected } = require("./store/dataStore");

const app = express();

app.use(cors());
app.use(express.json());

let dbConnectPromise = null;

function ensureDbConnected() {
  if (!process.env.MONGO_URI) {
    return Promise.resolve();
  }
  if (isMongoConnected()) {
    return Promise.resolve();
  }
  if (!dbConnectPromise) {
    dbConnectPromise = mongoose
      .connect(process.env.MONGO_URI)
      .then(async () => {
        console.log("Connected to MongoDB");
        await ensureCarsSeeded();
      })
      .catch((err) => {
        dbConnectPromise = null;
        console.warn(
          "MongoDB connection failed, falling back to local JSON store:",
          err.message
        );
      });
  }
  return dbConnectPromise;
}

if (process.env.MONGO_URI) {
  ensureDbConnected();
} else {
  console.log("MONGO_URI not set; running AutoMart with local JSON store.");
}

app.use(async (req, res, next) => {
  await ensureDbConnected();
  next();
});

app.get("/", (req, res) => {
  res.send("AutoMart Car Recommendation API is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "AutoMart frontend and backend connected!",
    storage: isMongoConnected() ? "MongoDB" : "Local JSON Store",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/garage", garageRoutes);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`AutoMart server running on port ${PORT}`);
  });
}

module.exports = app;
