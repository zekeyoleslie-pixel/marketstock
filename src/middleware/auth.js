const crypto = require("node:crypto");
const { UnauthorizedError, ForbiddenError } = require("../errors");
const { sessionRepository } = require("../repositories/sessionRepository");

// password is saved as salt:hash, never as plain text
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const attempt = crypto.scryptSync(password, salt, 64);
  const real = Buffer.from(hash, "hex");
  return attempt.length === real.length && crypto.timingSafeEqual(attempt, real);
}

// we save a hash of the token, not the token itself
function hashToken(token) {
  const secret = process.env.SESSION_SECRET || "change-me";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

function newToken() {
  return crypto.randomBytes(32).toString("hex");
}

function authenticate(db) {
  const sessions = sessionRepository(db);
  return (req, res, next) => {
    if (req.method === "POST" && req.path === "/auth/login") return next();
    const header = req.get("Authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    const user = token ? sessions.findUserByTokenHash(hashToken(token)) : null;
    if (!user) throw new UnauthorizedError();
    req.user = user;
    next();
  };
}

// owner can do everything the assistant can, so only "owner" needs a check
function requireRole(role) {
  return (req, res, next) => {
    if (role === "owner" && req.user.role !== "owner") {
      throw new ForbiddenError("Only the owner can do this");
    }
    next();
  };
}

module.exports = { hashPassword, verifyPassword, hashToken, newToken, authenticate, requireRole };
