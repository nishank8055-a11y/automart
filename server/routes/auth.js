const express = require("express");
const { hashPassword, verifyPassword, signToken } = require("../utils/auth");
const {
  findUserByEmail,
  createUser,
  sanitizeUser,
} = require("../store/dataStore");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, location } = req.body || {};

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        message: "Please enter your full name (at least 2 characters).",
      });
    }

    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = hashPassword(password);
    const created = await createUser({
      name,
      email,
      passwordHash,
      location,
    });

    const user = sanitizeUser(created);
    const token = signToken({ sub: user.id, email: user.email });

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user,
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({
      message: "Something went wrong while creating your account.",
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body || {};

    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    if (!password || typeof password !== "string") {
      return res.status(400).json({
        message: "Please enter your password.",
      });
    }

    const existing = await findUserByEmail(email);
    if (!existing || !verifyPassword(password, existing.passwordHash)) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const user = sanitizeUser(existing);
    const expiresInSeconds = rememberMe
      ? 60 * 60 * 24 * 30
      : 60 * 60 * 24 * 1;
    const token = signToken(
      { sub: user.id, email: user.email },
      expiresInSeconds
    );

    return res.json({
      message: "Logged in successfully.",
      token,
      user,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      message: "Something went wrong while signing in.",
    });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;
