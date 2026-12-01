const express = require("express");
const { AppError } = require("./errors");
const { productRepository } = require("./repositories/productRepository");
const { saleRepository } = require("./repositories/saleRepository");
const { customerRepository } = require("./repositories/customerRepository");
const { repaymentRepository } = require("./repositories/repaymentRepository");
const { restockRepository } = require("./repositories/restockRepository");
const { reportRepository } = require("./repositories/reportRepository");
const { userRepository } = require("./repositories/userRepository");
const { sessionRepository } = require("./repositories/sessionRepository");
const { authService } = require("./services/authService");
const { productService } = require("./services/productService");
const { restockService } = require("./services/restockService");
const { saleService } = require("./services/saleService");
const { customerService } = require("./services/customerService");
const { reportService } = require("./services/reportService");
const { authController } = require("./controllers/authController");
const { productController } = require("./controllers/productController");
const { restockController } = require("./controllers/restockController");
const { saleController } = require("./controllers/saleController");
const { customerController } = require("./controllers/customerController");
const { reportController } = require("./controllers/reportController");
const { authRoutes } = require("./routes/auth");
const { productRoutes } = require("./routes/products");
const { restockRoutes } = require("./routes/restocks");
const { saleRoutes } = require("./routes/sales");
const { customerRoutes } = require("./routes/customers");
const { reportRoutes } = require("./routes/reports");
const { authenticate } = require("./middleware/auth");

function createApp(db) {
  const app = express();
  app.use(express.json());
  app.use(express.static("public"));
  app.use("/api", authenticate(db));

  const productRepo = productRepository(db);
  const saleRepo = saleRepository(db);
  const customerRepo = customerRepository(db);
  const repaymentRepo = repaymentRepository(db);
  const restockRepo = restockRepository(db);
  const reportRepo = reportRepository(db);

  const auth = authController(authService(userRepository(db), sessionRepository(db)));
  const products = productController(productService(productRepo));
  const restocks = restockController(restockService(db, { productRepo, restockRepo }));
  const sales = saleController(saleService(db, { productRepo, saleRepo, customerRepo }));
  const customers = customerController(customerService(db, { customerRepo, repaymentRepo }));
  const reports = reportController(reportService({ reportRepo, productRepo }));

  app.use("/api/auth", authRoutes(auth));
  app.use("/api/products", productRoutes(products));
  app.use("/api/restocks", restockRoutes(restocks));
  app.use("/api/sales", saleRoutes(sales));
  app.use("/api/customers", customerRoutes(customers));
  app.use("/api/reports", reportRoutes(reports));

  // all thrown errors land here (express needs the 4 parameters)
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof AppError) {
      return res.status(err.status).json({ error: err.code, message: err.message });
    }
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Body is not valid JSON" });
    }
    console.error(err);
    res.status(500).json({ error: "INTERNAL", message: "Something went wrong" });
  });

  return app;
}

module.exports = { createApp };
