const express = require("express");

function restockRoutes(controller) {
  const router = express.Router();
  router.post("/", controller.create);
  return router;
}

module.exports = { restockRoutes };
