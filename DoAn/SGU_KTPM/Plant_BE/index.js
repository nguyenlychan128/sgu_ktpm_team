const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");
// routes
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const orderRoutes = require("./routes/orderRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");


const app = express();

app.use(express.json({ limit: "50mb" }));           // thay cho bodyParser.json
app.use(express.urlencoded({ extended: true }));   // thay cho bodyParser.urlencoded
app.use(cors());
app.use(morgan("common"));

// Kết nối DB + tự nối lại nếu pool bị service đóng idle connection
connectDB().catch(() => {});
app.use(connectDB.ensureDb);

// Cho phép truy cập ảnh trong backend/public/uploads
app.use("/api/uploads", express.static(path.join(process.cwd(), "public/uploads")));

app.use("/api/product", productRoutes);
app.use("/api/user", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/inventory", inventoryRoutes)

app.listen(3000, () => {
  console.log("✅ Server is running on port 3000...");
});

