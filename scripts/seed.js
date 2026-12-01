const { openDatabase } = require("../src/db");
const { hashPassword } = require("../src/middleware/auth");

const db = openDatabase();

const { n } = db.prepare("SELECT COUNT(*) AS n FROM users").get();
if (n > 0) {
  console.log("Database already has data. Delete data/marketstock.db to seed again.");
  process.exit(0);
}

const addUser = db.prepare(
  "INSERT INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?)",
);
addUser.run("Mami Ngum", "670000000", hashPassword("demo-owner"), "owner");
addUser.run("Divine", "671000000", hashPassword("demo-assistant"), "assistant");

const addProduct = db.prepare(
  `INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity)
   VALUES (?, ?, ?, ?, ?, ?)`,
);
addProduct.run("Rice (1 kg)", "kg", 600, 750, 40, 10);
addProduct.run("Sugar (1 kg)", "kg", 750, 900, 3, 5);
addProduct.run("Vegetable oil (1 l)", "litre", 1100, 1300, 12, 6);
addProduct.run("Laundry soap", "bar", 150, 200, 25, 10);
addProduct.run("Spaghetti (500 g)", "pack", 350, 450, 5, 5);

db.prepare("INSERT INTO customers (name, phone, balance) VALUES (?, ?, ?)").run(
  "Pa Ebai",
  "677000000",
  4500,
);

console.log("Seeded: owner 670000000 / demo-owner, assistant 671000000 / demo-assistant");
