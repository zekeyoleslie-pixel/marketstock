function saleRepository(db) {
  function insert({ userId, customerId, paymentMethod, total }) {
    const result = db
      .prepare(
        "INSERT INTO sales (user_id, customer_id, payment_method, total) VALUES (?, ?, ?, ?)",
      )
      .run(userId, customerId, paymentMethod, total);
    return Number(result.lastInsertRowid);
  }

  function insertItem({ saleId, productId, quantity, unitPrice, unitCost }) {
    db.prepare(
      `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, unit_cost)
       VALUES (?, ?, ?, ?, ?)`,
    ).run(saleId, productId, quantity, unitPrice, unitCost);
  }

  function findById(id) {
    const sale = db.prepare("SELECT * FROM sales WHERE id = ?").get(id);
    if (!sale) return null;
    const items = db
      .prepare(
        `SELECT sale_items.*, products.name AS product_name
         FROM sale_items JOIN products ON products.id = sale_items.product_id
         WHERE sale_id = ?`,
      )
      .all(id);
    return {
      id: sale.id,
      userId: sale.user_id,
      customerId: sale.customer_id,
      paymentMethod: sale.payment_method,
      total: sale.total,
      createdAt: sale.created_at,
      items: items.map((i) => ({
        productId: i.product_id,
        name: i.product_name,
        quantity: i.quantity,
        unitPrice: i.unit_price,
        unitCost: i.unit_cost,
      })),
    };
  }

  return { insert, insertItem, findById };
}

module.exports = { saleRepository };
