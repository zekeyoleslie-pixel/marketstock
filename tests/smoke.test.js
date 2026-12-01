const request = require("supertest");
const { openDatabase } = require("../src/db");
const { createApp } = require("../src/app");
const { hashPassword } = require("../src/middleware/auth");

let app;
let ownerToken;
let assistantToken;

async function login(phone, password) {
  const res = await request(app).post("/api/auth/login").send({ phone, password });
  return res.body.token;
}

beforeEach(async () => {
  const db = openDatabase(":memory:");
  db.prepare("INSERT INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?)").run(
    "Owner",
    "1",
    hashPassword("pw1"),
    "owner",
  );
  db.prepare("INSERT INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?)").run(
    "Assistant",
    "2",
    hashPassword("pw2"),
    "assistant",
  );
  const add = db.prepare(
    "INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity) VALUES (?, ?, ?, ?, ?, ?)",
  );
  add.run("Rice", "kg", 600, 750, 40, 10);
  add.run("Sugar", "kg", 750, 900, 5, 5); // exactly at its alert level
  app = createApp(db);
  ownerToken = await login("1", "pw1");
  assistantToken = await login("2", "pw2");
});

const auth = (t) => ({ Authorization: `Bearer ${t}` });

test("requests without a token get 401", async () => {
  const res = await request(app).get("/api/products");
  expect(res.status).toBe(401);
});

test("low-stock list includes a product exactly at its alert level", async () => {
  const res = await request(app).get("/api/products?low=true").set(auth(ownerToken));
  expect(res.body.map((p) => p.name)).toEqual(["Sugar"]);
});

test("only the owner can create a product", async () => {
  const body = { name: "Oil", unit: "l", buyPrice: 1, sellPrice: 2 };
  const asAssistant = await request(app).post("/api/products").set(auth(assistantToken)).send(body);
  expect(asAssistant.status).toBe(403);
  const asOwner = await request(app).post("/api/products").set(auth(ownerToken)).send(body);
  expect(asOwner.status).toBe(201);
});

test("a sale lowers stock, and too much stock gives 409", async () => {
  const ok = await request(app)
    .post("/api/sales")
    .set(auth(assistantToken))
    .send({ items: [{ productId: 1, quantity: 4 }], paymentMethod: "cash" });
  expect(ok.status).toBe(201);
  expect(ok.body.total).toBe(3000);
  const rice = await request(app).get("/api/products/1").set(auth(ownerToken));
  expect(rice.body.quantity).toBe(36);
  const bad = await request(app)
    .post("/api/sales")
    .set(auth(assistantToken))
    .send({ items: [{ productId: 2, quantity: 50 }], paymentMethod: "cash" });
  expect(bad.status).toBe(409);
  expect(bad.body.error).toBe("INSUFFICIENT_STOCK");
});

test("a credit sale raises the balance and a repayment lowers it", async () => {
  await request(app)
    .post("/api/sales")
    .set(auth(assistantToken))
    .send({
      items: [{ productId: 1, quantity: 2 }],
      paymentMethod: "credit",
      customer: { name: "Pa Ebai", phone: "677" },
    });
  const owing = await request(app).get("/api/customers?owing=true").set(auth(ownerToken));
  expect(owing.body[0].balance).toBe(1500);
  const pay = await request(app)
    .post("/api/customers/1/repayments")
    .set(auth(assistantToken))
    .send({ amount: 500 });
  expect(pay.status).toBe(201);
  expect(pay.body.balance).toBe(1000);
  const tooMuch = await request(app)
    .post("/api/customers/1/repayments")
    .set(auth(assistantToken))
    .send({ amount: 10000 });
  expect(tooMuch.status).toBe(409);
  expect(tooMuch.body.message).toBe("Pa Ebai owes only 1 000 XAF");
});

test("daily profit is selling price minus buying price", async () => {
  await request(app)
    .post("/api/sales")
    .set(auth(assistantToken))
    .send({ items: [{ productId: 1, quantity: 2 }], paymentMethod: "cash" });
  const res = await request(app).get("/api/reports/daily").set(auth(ownerToken));
  expect(res.status).toBe(200);
  expect(res.body.revenue).toBe(1500);
  expect(res.body.profit).toBe(300);
});

test("a restock raises stock", async () => {
  const res = await request(app)
    .post("/api/restocks")
    .set(auth(assistantToken))
    .send({ productId: 2, quantity: 10, unitCost: 750 });
  expect(res.status).toBe(201);
  const sugar = await request(app).get("/api/products/2").set(auth(ownerToken));
  expect(sugar.body.quantity).toBe(15);
});
