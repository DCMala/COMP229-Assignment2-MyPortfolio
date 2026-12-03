import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Revocation from "../models/revocation.model.js";

export async function requireAuth(req, res, next) {
  const token = req.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: "Please sign in first." });

  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"], issuer: "myportfolio"
    });
    if (!mongoose.isObjectIdOrHexString(claims.sub) || typeof claims.jti !== "string") {
      throw new Error("Missing session claims");
    }
  } catch {
    return res.status(401).json({ error: "Session is invalid or expired. Please sign in again." });
  }

  const [user, revoked] = await Promise.all([
    User.findById(claims.sub),
    Revocation.exists({ _id: claims.jti })
  ]);
  if (!user || revoked) {
    return res.status(401).json({ error: "Session has ended. Please sign in again." });
  }
  req.user = user;
  req.userId = user.id;
  req.sessionClaims = claims;
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Only an Admin can perform this action." });
  }
  next();
}

export function requireAccountAccess(req, res, next) {
  if (req.user.role !== "Admin" && req.userId !== req.params.id) {
    return res.status(403).json({ error: "You can only view your own account." });
  }
  next();
}
