const userModel = require("../models/userModel");
const { hashPassword, comparePassword } = require("../utils/hash");
const jwt = require("jsonwebtoken");

// register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check email tồn tại
    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ msg: "email has existed" });
    }

    // Hash mật khẩu
    const passwordHash = await hashPassword(password);

    // Lưu user
    await userModel.createUser({ name, email, passwordHash });

    res.status(201).json({ msg: "Register successful!" });
  } catch (err) {
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
};

// login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Tìm user theo email
    const user = await userModel.findByEmail(email);
    if (!user) {
      return res.status(400).json({ msg: "Invalid email or password" });
    }

    // So sánh password
    const isMatch = await comparePassword(password, user.PasswordHash);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid email or password" });
    }

    // Tạo token (JWT)
    const token = jwt.sign(
      { id: user.UserID, email: user.Email, role: user.Role }, // payload
      process.env.JWT_SECRET || "secretkey", // key trong .env
      { expiresIn: "1h" }
    );

    res.json({ msg: "Login successful!", token, role: user.Role });
  } catch (err) {
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
};

// get all user
exports.getAllUser = async (req, res) => {
  try {
      const users = await userModel.getAllUser();
      res.json(users);
    } catch (err) {
      res.status(500).send(err.message);
    }
};
