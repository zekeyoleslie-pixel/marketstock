// created_at is in UTC but Cameroon is UTC+1, so add an hour before
// taking the date. If not, a sale at 00:30 shows up on yesterday's report.
const SHOP_DATE = "date(sales.created_at, '+1 hour')";

function reportRepository(db) {
  function totalsForDate(date) {
    const row = db
      .prepare(
        `SELECT COUNT(*) AS sales_count, IFNULL(SUM(total), 0) AS revenue
         FROM sales WHERE ${SHOP_DATE} = ?`,
      )
      .get(date);
    return { salesCount: row.sales_count, revenue: row.revenue };
  }

  // profit = selling price - buying price, for each item sold
  function profitForDate(date) {
    const row = db
      .prepare(
        `SELECT IFNULL(SUM((sale_items.unit_price - sale_items.unit_cost) * sale_items.quantity), 0) AS profit
         FROM sale_items JOIN sales ON sales.id = sale_items.sale_id
         WHERE ${SHOP_DATE} = ?`,
      )
      .get(date);
    return row.profit;
  }

  function byPaymentMethod(date) {
    return db
      .prepare(
        `SELECT payment_method, COUNT(*) AS sales_count, SUM(total) AS total
         FROM sales WHERE ${SHOP_DATE} = ?
         GROUP BY payment_method ORDER BY payment_method`,
      )
      .all(date)
      .map((r) => ({ paymentMethod: r.payment_method, salesCount: r.sales_count, total: r.total }));
  }

  return { totalsForDate, profitForDate, byPaymentMethod };
}

module.exports = { reportRepository };
