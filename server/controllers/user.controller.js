
import mongoose from "mongoose";
import User from "../models/user.model.js";

// GET ALL USERS
// Passwords are excluded from the response.
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ created: -1 });
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({
      error: "Unable to retrieve users"
    });
  }
};

// GET USER BY ID
export const getUserById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid user ID"
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({
      error: "Unable to retrieve user"
    });
  }
};

// CREATE USER
// Password hashing is handled by the User model.
export const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        error: "Valid name, email, and a password of at least 8 characters are required"
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password
    });

    return res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Email already registered"
      });
    }

    return res.status(400).json({
      error: "Unable to create user"
    });
  }
};

// UPDATE USER
// Users can update only their own account.
export const updateUser = async (req, res) => {
  try {
    if (req.params.id !== req.userId) {
      return res.status(403).json({
        error: "Access denied"
      });
    }

    const { name, email } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        error: "Valid name and email are required"
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    user.name = name.trim();
    user.email = email.trim().toLowerCase();
    user.updated = new Date();

    await user.save();

    return res.status(200).json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Email already registered"
      });
    }

    return res.status(400).json({
      error: "Unable to update user"
    });
  }
};

// DELETE USER BY ID
// Users can delete only their own account.
export const deleteUser = async (req, res) => {
  try {
    if (req.params.id !== req.userId) {
      return res.status(403).json({
        error: "Access denied"
      });
    }

    const user = await User.findByIdAndDelete(req.userId);

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    return res.status(200).json({
      message: "User deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      error: "Unable to delete user"
    });
  }
};

// DELETE ALL USERS
// Disabled for regular accounts to prevent accidental data loss.
export const deleteAllUsers = (req, res) => {
  return res.status(403).json({
    error: "Deleting all users is not permitted"
  });
};
