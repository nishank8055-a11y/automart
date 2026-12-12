require("dotenv").config();
const mongoose = require("mongoose");
const Car = require("../models/Car");
const CARS_SEED = require("../data/carsSeed");

async function runSeed() {
  if (!process.env.MONGO_URI) {
    console.log(
      "MONGO_URI is not set. AutoMart already uses server/data/carsSeed.js directly when running in local mode."
    );
    process.exit(0);
  }

  await mongoose.connect(process.env.MONGO_URI);
  await Car.deleteMany({});
  await Car.insertMany(CARS_SEED);
  console.log(`Successfully seeded ${CARS_SEED.length} vehicles to MongoDB.`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error("Failed to seed database:", err);
  process.exit(1);
});
