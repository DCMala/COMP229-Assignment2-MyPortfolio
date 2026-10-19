
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Define the user database schema.
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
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
