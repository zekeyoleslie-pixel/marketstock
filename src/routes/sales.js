const express = require("express");

function saleRoutes(controller) {
  const router = express.Router();
  router.post("/", controller.create);
  return router;
}

module.exports = { saleRoutes };
