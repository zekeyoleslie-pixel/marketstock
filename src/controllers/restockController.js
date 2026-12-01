function restockController(service) {
  return {
    create(req, res) {
      res.status(201).json(service.record(req.user.id, req.body ?? {}));
    },
  };
}

module.exports = { restockController };
