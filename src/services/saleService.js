const { ValidationError, NotFoundError, InsufficientStockError } = require("../errors");

const PAYMENT_METHODS = ["cash", "mtn_momo", "orange_money", "credit"];

function validate({ items, paymentMethod, customer }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError("A sale needs at least one item");
  }
  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new ValidationError("Each quantity must be a whole number above 0");
    }
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    throw new ValidationError(`Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`);
  }
  if (paymentMethod === "credit" && !customer?.name) {
    throw new ValidationError("A credit sale needs the customer's name");
  }
}

function saleService(db, { productRepo, saleRepo, customerRepo }) {
  function recordSale(userId, input) {
    validate(input);
    const { items, paymentMethod, customer } = input;

    db.exec("BEGIN");
    try {
      // check everything first, write nothing yet
      let total = 0;
      const lines = items.map((item) => {
        const product = productRepo.findById(item.productId);
        if (!product) throw new NotFoundError(`No product with id ${item.productId}`);
        if (item.quantity > product.quantity) {
          throw new InsufficientStockError(product.name, product.quantity);
        }
        total += item.quantity * product.sellPrice;
        return { product, quantity: item.quantity };
      });

      // now write
      let customerId = null;
      if (paymentMethod === "credit") {
        customerId = customerRepo.findOrCreate(customer.name, customer.phone);
        customerRepo.addToBalance(customerId, total);
      }
      const saleId = saleRepo.insert({ userId, customerId, paymentMethod, total });
      for (const { product, quantity } of lines) {
        saleRepo.insertItem({
          saleId,
          productId: product.id,
          quantity,
          // copy the prices so old sales keep their old price and profit
          unitPrice: product.sellPrice,
          unitCost: product.buyPrice,
        });
        productRepo.decreaseStock(product.id, quantity);
      }

      db.exec("COMMIT");
      return saleRepo.findById(saleId);
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  return { recordSale };
}

module.exports = { saleService, PAYMENT_METHODS };
