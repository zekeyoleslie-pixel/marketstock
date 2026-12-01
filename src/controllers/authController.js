function authController(service) {
  return {
    login(req, res) {
      res.json(service.login(req.body ?? {}));
    },
  };
}

module.exports = { authController };
