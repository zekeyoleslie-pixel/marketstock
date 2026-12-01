const express = require("express");

function customerRoutes(controller) {
  const router = express.Router();
  router.get("/", controller.list);
  router.post("/:id/repayments", controller.repay);
  return router;
}

module.exports = { customerRoutes };
