require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
app.use(cors());             // allow all origins (frontend static HTML)
app.use(express.json());     // parse JSON bodies

// routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/products", require("./routes/product.routes"));
app.use("/api/cart", require("./routes/cart.routes"));      // optional (frontend can remain localStorage)
app.use("/api/orders", require("./routes/order.routes"));
// admin aliases to match admin-login.html calls
app.use("/api/admin", require("./routes/admin.routes"));

app.get("/", (_req, res) => res.send("Ecommerce API running"));

const PORT = process.env.PORT || 5000;
connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`🚀 API: http://localhost:${PORT}/api`));
});
