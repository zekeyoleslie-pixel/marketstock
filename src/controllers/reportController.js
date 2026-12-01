function reportController(service) {
  return {
    daily(req, res) {
      res.json(service.daily(req.query.date));
    },
  };
}

module.exports = { reportController };
