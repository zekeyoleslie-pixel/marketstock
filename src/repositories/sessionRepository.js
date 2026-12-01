function sessionRepository(db) {
  function create(tokenHash, userId) {
    db.prepare("INSERT INTO sessions (token_hash, user_id) VALUES (?, ?)").run(tokenHash, userId);
  }

  function findUserByTokenHash(tokenHash) {
    const row = db
      .prepare(
        `SELECT users.id, users.name, users.phone, users.role
         FROM sessions JOIN users ON users.id = sessions.user_id
         WHERE sessions.token_hash = ?`,
      )
      .get(tokenHash);
    return row ? { id: row.id, name: row.name, phone: row.phone, role: row.role } : null;
  }

  return { create, findUserByTokenHash };
}

module.exports = { sessionRepository };
