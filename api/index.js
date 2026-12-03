import app from "../server/express.js";
import { connectDatabase } from "../server/database.js";

export default async function handler(req, res) {
  try {
    await connectDatabase();
  } catch (error) {
    // Never emit the database URI, credentials or driver error message.
    console.error("Database initialization failed:", error.name);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    return res.end(JSON.stringify({ error: "The database is temporarily unavailable. Please retry." }));
  }
  return app(req, res);
}
