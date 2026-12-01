function toCustomer(row) {
  if (!row) return null;
  return { id: row.id, name: row.name, phone: row.phone, balance: row.balance };
}

function customerRepository(db) {
  function findById(id) {
    return toCustomer(db.prepare("SELECT * FROM customers WHERE id = ?").get(id));
  }

  function findOwing() {
    return db
      .prepare("SELECT * FROM customers WHERE balance > 0 ORDER BY balance DESC")
      .all()
      .map(toCustomer);
  }

  // match on name and phone so two people called Pa Ebai stay separate
  function findOrCreate(name, phone = null) {
    const existing = db
      .prepare("SELECT id FROM customers WHERE name = ? AND IFNULL(phone, '') = ?")
      .get(name, phone || "");
    if (existing) return existing.id;
    const result = db
      .prepare("INSERT INTO customers (name, phone) VALUES (?, ?)")
      .run(name, phone || null);
    return Number(result.lastInsertRowid);
  }

  function addToBalance(id, amount) {
    db.prepare("UPDATE customers SET balance = balance + ? WHERE id = ?").run(amount, id);
  }

  function subtractFromBalance(id, amount) {
    db.prepare("UPDATE customers SET balance = balance - ? WHERE id = ?").run(amount, id);
  }

  return { findById, findOwing, findOrCreate, addToBalance, subtractFromBalance };
}

module.exports = { customerRepository };
