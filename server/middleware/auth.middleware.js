
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";

// Store revoked tokens until they expire.
export const revokedTokens = new Map();

export const getTokenHash = (token) =>
  createHash("sha256").update(token).digest("hex");

// Verify JWT before allowing access to protected routes.
export const requireAuth = (req, res, next) => {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication token required"
    });
  }

  const token = authorization.slice(7);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const tokenHash = getTokenHash(token);

    if (revokedTokens.has(tokenHash)) {
      return res.status(401).json({
        error: "Token has been revoked"
      });
    }

    req.userId = decoded.userId;
    req.authToken = token;
    req.authExpiresAt = decoded.exp;

    next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired authentication token"
    });
  }
};

