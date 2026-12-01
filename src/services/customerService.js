const { ValidationError, NotFoundError, ConflictError } = require("../errors");
const { formatXaf } = require("../money");

function customerService(db, { customerRepo, repaymentRepo }) {
  function listOwing() {
    return customerRepo.findOwing();
  }

  function repay(userId, customerId, input) {
    const { amount } = input;
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new ValidationError("amount must be a whole number above 0");
    }

    db.exec("BEGIN");
    try {
      const customer = customerRepo.findById(customerId);
      if (!customer) throw new NotFoundError(`No customer with id ${customerId}`);
      if (amount > customer.balance) {
        throw new ConflictError(`${customer.name} owes only ${formatXaf(customer.balance)} XAF`);
      }
      const id = repaymentRepo.insert({ customerId, amount, userId });
      customerRepo.subtractFromBalance(customerId, amount);
      db.exec("COMMIT");
      return {
        ...repaymentRepo.findById(id),
        balance: customerRepo.findById(customerId).balance,
      };
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  return { listOwing, repay };
}

module.exports = { customerService };
