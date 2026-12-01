const { ValidationError, NotFoundError } = require("../errors");

function restockService(db, { productRepo, restockRepo }) {
  function record(userId, input) {
    const { productId, quantity, unitCost, supplier } = input;
    if (!Number.isInteger(productId)) throw new ValidationError("productId must be a whole number");
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ValidationError("quantity must be a whole number above 0");
    }
    if (!Number.isInteger(unitCost) || unitCost < 0) {
      throw new ValidationError("unitCost must be a whole number, 0 or more");
    }

    db.exec("BEGIN");
    try {
      const product = productRepo.findById(productId);
      if (!product) throw new NotFoundError(`No product with id ${productId}`);
      const id = restockRepo.insert({ productId, quantity, unitCost, supplier, userId });
      productRepo.increaseStock(productId, quantity);
      db.exec("COMMIT");
      return restockRepo.findById(id);
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  return { record };
}

module.exports = { restockService };
