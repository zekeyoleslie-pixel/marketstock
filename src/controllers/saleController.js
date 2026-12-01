function saleController(service) {
  return {
    create(req, res) {
      res.status(201).json(service.recordSale(req.user.id, req.body ?? {}));
    },
  };
}

module.exports = { saleController };
