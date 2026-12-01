function restockRepository(db) {
  function insert({ productId, quantity, unitCost, supplier, userId }) {
    const result = db
      .prepare(
        `INSERT INTO restocks (product_id, quantity, unit_cost, supplier, user_id)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(productId, quantity, unitCost, supplier || null, userId);
    return Number(result.lastInsertRowid);
  }

  function findById(id) {
    const r = db.prepare("SELECT * FROM restocks WHERE id = ?").get(id);
    if (!r) return null;
    return {
      id: r.id,
      productId: r.product_id,
      quantity: r.quantity,
      unitCost: r.unit_cost,
      supplier: r.supplier,
      userId: r.user_id,
      createdAt: r.created_at,
    };
  }

  return { insert, findById };
}

module.exports = { restockRepository };
