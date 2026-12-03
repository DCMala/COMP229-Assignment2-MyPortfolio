
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { emailPattern } from "../validation.js";

// Define the user database schema.
const userSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true, maxlength: 100 },
  role: { type: String, enum: ["User", "Admin"], default: "User" },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
    match: emailPattern
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  created: { type: Date, default: Date.now },
  updated: { type: Date, default: Date.now }
});

// Hash passwords when creating or saving a user.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// Compare a login password with the stored hash.
userSchema.methods.verifyPassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema, "users");
