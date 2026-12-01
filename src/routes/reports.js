const express = require("express");
const { requireRole } = require("../middleware/auth");

function reportRoutes(controller) {
  const router = express.Router();
  router.get("/daily", requireRole("owner"), controller.daily);
  return router;
}

module.exports = { reportRoutes };
