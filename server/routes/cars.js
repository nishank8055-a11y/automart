const express = require("express");
const { getAllCars, getCarBySlugOrId } = require("../store/dataStore");
const { recommendCars } = require("../utils/recommender");

const router = express.Router();

// GET /api/cars - List catalog with optional quick search
router.get("/", async (req, res) => {
  try {
    const cars = await getAllCars();
    const q = String(req.query.q || "").trim().toLowerCase();

    const filtered = q
      ? cars.filter((car) =>
          `${car.year} ${car.make} ${car.model} ${car.trim} ${car.bodyStyle} ${car.fuelType}`
            .toLowerCase()
            .includes(q)
        )
      : cars;

    return res.json({
      count: filtered.length,
      cars: filtered,
    });
  } catch (err) {
    console.error("Failed to fetch cars:", err);
    return res.status(500).json({ message: "Failed to load car catalog." });
  }
});

// POST /api/cars/recommend - Score and rank vehicles by user needs
router.post("/recommend", async (req, res) => {
  try {
    const cars = await getAllCars();
    const result = recommendCars(cars, req.body || {});
    return res.json(result);
  } catch (err) {
    console.error("Recommendation error:", err);
    return res
      .status(500)
      .json({ message: "Failed to generate car recommendations." });
  }
});

// GET /api/cars/:slug - Single vehicle details
router.get("/:slug", async (req, res) => {
  try {
    const car = await getCarBySlugOrId(req.params.slug);
    if (!car) {
      return res.status(404).json({ message: "Vehicle not found." });
    }
    return res.json({ car });
  } catch (err) {
    console.error("Failed to fetch car:", err);
    return res.status(500).json({ message: "Failed to load vehicle details." });
  }
});

module.exports = router;
