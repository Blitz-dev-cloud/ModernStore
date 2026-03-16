const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const jwtConfig = require("../config/jwt");
const userStore = require("../models/userStore");

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password.",
      });
    }

    const existingUser = userStore.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists.",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = userStore.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, name: newUser.name },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn },
    );

    // Return success response with token
    res.status(201).json({
      success: true,
      message: "User registered successfully.",
      token: token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error during registration.",
      error: error.message,
    });
  }
};

// -------------------------------------------
// POST /api/auth/login
// Authenticates user and returns JWT token
// -------------------------------------------
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    // Find user by email
    const user = userStore.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare provided password with hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn },
    );

    // Return success response with token
    res.status(200).json({
      success: true,
      message: "Login successful.",
      token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error during login.",
      error: error.message,
    });
  }
};

// -------------------------------------------
// GET /api/auth/profile  (Protected Route)
// Returns the logged-in user's profile
// -------------------------------------------
exports.getProfile = (req, res) => {
  // req.user is set by the authMiddleware after token verification
  const user = userStore.findById(req.user.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  res.status(200).json({
    success: true,
    message: "Profile fetched successfully.",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  });
};

// -------------------------------------------
// GET /api/auth/users  (Protected Route)
// Returns all registered users
// -------------------------------------------
exports.getAllUsers = (req, res) => {
  const users = userStore.getAll();
  res.status(200).json({
    success: true,
    count: users.length,
    users: users,
  });
};
