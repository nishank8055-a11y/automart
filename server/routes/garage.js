const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const {
  toggleSavedCar,
  addSavedSearch,
  removeSavedSearch,
} = require("../store/dataStore");

const router = express.Router();

router.use(requireAuth);

// POST /api/garage/toggle - Save or unsave a vehicle slug
router.post("/toggle", async (req, res) => {
  try {
    const carSlug = String(req.body?.carSlug || "").trim();
    if (!carSlug) {
      return res.status(400).json({ message: "carSlug is required." });
    }

    const savedCarIds = await toggleSavedCar(req.userId, carSlug);
    if (!savedCarIds) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json({ savedCarIds });
  } catch (err) {
    console.error("Garage toggle error:", err);
    return res.status(500).json({ message: "Failed to update saved garage." });
  }
});

// POST /api/garage/searches - Save a recommendation filter profile
router.post("/searches", async (req, res) => {
  try {
    const { label, preferences } = req.body || {};
    if (!preferences || typeof preferences !== "object") {
      return res.status(400).json({ message: "preferences object is required." });
    }

    const savedSearches = await addSavedSearch(req.userId, {
      label,
      preferences,
    });
    return res.status(201).json({ savedSearches });
  } catch (err) {
    console.error("Save search error:", err);
    return res.status(500).json({ message: "Failed to save search profile." });
  }
});

// DELETE /api/garage/searches/:id - Delete a saved search profile
router.delete("/searches/:id", async (req, res) => {
  try {
    const savedSearches = await removeSavedSearch(req.userId, req.params.id);
    return res.json({ savedSearches });
  } catch (err) {
    console.error("Delete search error:", err);
    return res.status(500).json({ message: "Failed to remove saved search." });
  }
});

module.exports = router;
