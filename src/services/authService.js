const { ValidationError, UnauthorizedError } = require("../errors");
const { verifyPassword, hashToken, newToken } = require("../middleware/auth");

function authService(userRepo, sessionRepo) {
  function login({ phone, password } = {}) {
    if (!phone || !password) throw new ValidationError("Phone and password are required");
    const user = userRepo.findByPhone(String(phone));
    // same message for both, so you can't tell which numbers exist
    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      throw new UnauthorizedError("Wrong phone number or password");
    }
    const token = newToken();
    sessionRepo.create(hashToken(token), user.id);
    return { token, user: { id: user.id, name: user.name, role: user.role } };
  }

  return { login };
}

module.exports = { authService };
