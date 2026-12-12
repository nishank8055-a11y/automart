const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: "Metro Area",
      trim: true,
    },
    savedCarIds: {
      type: [String],
      default: [],
    },
    savedSearches: {
      type: [
        {
          id: String,
          label: String,
          preferences: mongoose.Schema.Types.Mixed,
          createdAt: String,
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
