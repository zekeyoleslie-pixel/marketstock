function customerController(service) {
  return {
    list(req, res) {
      res.json(service.listOwing());
    },
    repay(req, res) {
      res.status(201).json(service.repay(req.user.id, Number(req.params.id), req.body ?? {}));
    },
  };
}

module.exports = { customerController };
