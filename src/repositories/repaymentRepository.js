function repaymentRepository(db) {
  function insert({ customerId, amount, userId }) {
    const result = db
      .prepare("INSERT INTO repayments (customer_id, amount, user_id) VALUES (?, ?, ?)")
      .run(customerId, amount, userId);
    return Number(result.lastInsertRowid);
  }

  function findById(id) {
    const r = db.prepare("SELECT * FROM repayments WHERE id = ?").get(id);
    if (!r) return null;
    return {
      id: r.id,
      customerId: r.customer_id,
      amount: r.amount,
      userId: r.user_id,
      createdAt: r.created_at,
    };
  }

  return { insert, findById };
}

module.exports = { repaymentRepository };
