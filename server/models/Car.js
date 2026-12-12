const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    trim: { type: String, required: true, trim: true },
    price: { type: Number, required: true }, // USD MSRP
    bodyStyle: {
      type: String,
      required: true,
      enum: [
        "Sedan",
        "Hatchback",
        "Compact SUV",
        "Midsize SUV",
        "3-Row SUV",
        "Pickup Truck",
        "Sports Coupe",
      ],
    },
    sizeClass: {
      type: String,
      required: true,
      enum: ["Compact", "Midsize", "Full-Size"],
    },
    seats: { type: Number, required: true },
    fuelType: {
      type: String,
      required: true,
      enum: ["Petrol", "Hybrid", "Plug-in Hybrid", "Electric"],
    },
    transmission: {
      type: String,
      required: true,
      enum: ["Automatic", "Manual"],
    },
    drivetrain: {
      type: String,
      required: true,
      enum: ["FWD", "RWD", "AWD", "4WD"],
    },
    mpgCombined: { type: Number, required: true }, // MPG or MPGe for EV
    rangeMiles: { type: Number, required: true },
    horsepower: { type: Number, required: true },
    cargoCuFt: { type: Number, required: true },
    safetyRating: { type: Number, required: true }, // out of 5
    reliabilityScore: { type: Number, required: true }, // out of 10
    needsScores: {
      commute: { type: Number, required: true },
      efficiency: { type: Number, required: true },
      family: { type: Number, required: true },
      cargo: { type: Number, required: true },
      offroad: { type: Number, required: true },
      performance: { type: Number, required: true },
      tech: { type: Number, required: true },
      electric: { type: Number, required: true },
    },
    bestFor: { type: [String], default: [] },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
    summary: { type: String, required: true },
    accentColor: { type: String, default: "#4f46e5" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Car", carSchema);
