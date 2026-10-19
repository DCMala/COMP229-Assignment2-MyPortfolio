
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import {
  revokedTokens,
  getTokenHash
} from "../middleware/auth.middleware.js";

// REGISTER USER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      !name ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        error: "Name, email, and a password of at least 8 characters are required"
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        error: "Email already registered"
      });
    }

    const user = await User.create({
      name,
      email,
      password
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    return res.status(400).json({
      error: "Unable to register user"
    });
  }
};

// LOGIN USER
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        error: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    }).select("+password");

    if (!user || !(await user.verifyPassword(password))) {
      return res.status(401).json({
        error: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    return res.status(500).json({
      error: "Login failed"
    });
  }
};

// LOGOUT USER
export const logout = (req, res) => {
  const tokenHash = getTokenHash(req.authToken);

  revokedTokens.set(tokenHash, req.authExpiresAt);

  return res.status(200).json({
    message: "Logout successful"
  });
};
