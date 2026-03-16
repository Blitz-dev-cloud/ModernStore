require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "JWT Authentication API",
    version: "1.0.0",
    endpoints: {
      "POST /api/auth/register": "Register a new user",
      "POST /api/auth/login": "Login and receive JWT token",
      "GET  /api/auth/profile": "Get profile (token required)",
      "GET  /api/auth/users": "List all users (token required)",
    },
  });
});

app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`\n===========================================`);
  console.log(`  JWT Auth Server running on port ${PORT}`);
  console.log(`  http://localhost:${PORT}`);
  console.log(`===========================================\n`);
  console.log(`Available Endpoints:`);
  console.log(`  POST   http://localhost:${PORT}/api/auth/register`);
  console.log(`  POST   http://localhost:${PORT}/api/auth/login`);
  console.log(
    `  GET    http://localhost:${PORT}/api/auth/profile  (Protected)`,
  );
  console.log(
    `  GET    http://localhost:${PORT}/api/auth/users    (Protected)\n`,
  );
});
