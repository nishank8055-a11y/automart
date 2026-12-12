const { verifyToken } = require("../utils/auth");
const { findUserById } = require("../store/dataStore");

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    const payload = verifyToken(token);
    if (!payload || !payload.sub) {
      return res.status(401).json({
        message: "Unauthorized. Please sign in to continue.",
      });
    }

    const user = await findUserById(payload.sub);
    if (!user) {
      return res.status(401).json({
        message: "Session user no longer exists.",
      });
    }

    req.user = user;
    req.userId = String(user._id || user.id);
    return next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return res.status(500).json({ message: "Failed to verify session." });
  }
}

module.exports = requireAuth;
