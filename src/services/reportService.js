const { ValidationError } = require("../errors");
const { isLow } = require("./productService");

// today's date in Douala time, like 2026-11-30
function today() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Douala" });
}

function reportService({ reportRepo, productRepo }) {
  function daily(date = today()) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new ValidationError("date must look like 2026-11-14");
    }
    return {
      date,
      ...reportRepo.totalsForDate(date),
      profit: reportRepo.profitForDate(date),
      byPaymentMethod: reportRepo.byPaymentMethod(date),
      lowStock: productRepo.findAll().filter(isLow),
    };
  }

  return { daily };
}

module.exports = { reportService };
