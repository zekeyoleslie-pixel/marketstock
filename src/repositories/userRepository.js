function toUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    passwordHash: row.password_hash,
    role: row.role,
  };
}

function userRepository(db) {
  function findByPhone(phone) {
    return toUser(db.prepare("SELECT * FROM users WHERE phone = ?").get(phone));
  }

  function insert({ name, phone, passwordHash, role }) {
    const result = db
      .prepare("INSERT INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?)")
      .run(name, phone, passwordHash, role);
    return Number(result.lastInsertRowid);
  }

  function count() {
    return db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
  }

  return { findByPhone, insert, count };
}

module.exports = { userRepository };
