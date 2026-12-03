import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import Revocation from "../models/revocation.model.js";
import { emailPattern, publicUser, validPassword } from "../validation.js";

const normalizeEmail = value => typeof value === "string" ? value.trim().toLowerCase() : "";

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  const address = normalizeEmail(email);
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      !emailPattern.test(address) || address.length > 254 || !validPassword(password)) {
    return res.status(400).json({
      error: "Enter a name, valid email, and password of at least 8 characters and at most 72 UTF-8 bytes."
    });
  }
  const user = await User.create({ name, email: address, password, role: "User" });
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const address = normalizeEmail(email);
  if (!emailPattern.test(address) || typeof password !== "string" || !password ||
      Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: "Enter your email and password." });
  }
  const user = await User.findOne({ email: address }).select("+password");
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    algorithm: "HS256", subject: user.id, jwtid: randomUUID(),
    issuer: "myportfolio", expiresIn: "1h"
  });
  res.json({ token, user: publicUser(user) });
}

export async function logout(req, res) {
  const { jti, exp } = req.sessionClaims;
  await Revocation.updateOne({ _id: jti }, {
    $set: { expiresAt: new Date(exp * 1000) }
  }, { upsert: true });
  res.json({ message: "Signed out." });
}
