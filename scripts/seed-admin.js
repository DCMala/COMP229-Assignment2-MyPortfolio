import "dotenv/config";
import mongoose from "mongoose";
import User from "../server/models/user.model.js";
import { emailPattern, validPassword } from "../server/validation.js";

try {
  const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = "Portfolio Admin" } = process.env;
  const email = ADMIN_EMAIL?.trim().toLowerCase();
  if (!MONGO_URI || !email || !emailPattern.test(email) ||
      !validPassword(ADMIN_PASSWORD) || ADMIN_PASSWORD.length < 12) {
    throw new Error("Set MONGO_URI, a valid ADMIN_EMAIL and a 12–72 byte ADMIN_PASSWORD.");
  }
  await mongoose.connect(MONGO_URI);
  await User.init();
  const existing = await User.findOne({ email });
  if (existing && existing.role !== "Admin") {
    throw new Error("That email belongs to a User. Choose a dedicated Admin address.");
  }
  if (existing) {
    console.log("Admin account already exists.");
  } else {
    await User.create({ name: ADMIN_NAME, email, password: ADMIN_PASSWORD, role: "Admin" });
    console.log("Admin account seeded.");
  }
} catch (error) {
  console.error(`Admin seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
