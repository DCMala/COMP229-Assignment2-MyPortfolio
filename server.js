import "dotenv/config";
import mongoose from "mongoose";
import app from "./server/express.js";
import User from "./server/models/user.model.js";
import Revocation from "./server/models/revocation.model.js";

try {
  const { MONGO_URI, JWT_SECRET, PORT = 3000, HOST = "127.0.0.1" } = process.env;
  if (!MONGO_URI || !JWT_SECRET || Buffer.byteLength(JWT_SECRET) < 32) {
    throw new Error("Configure MONGO_URI and a JWT_SECRET of at least 32 bytes.");
  }
  await mongoose.connect(MONGO_URI);
  await Promise.all([User.init(), Revocation.init()]);
  app.listen(Number(PORT), HOST, () => console.log(`MongoDB connected. Portfolio at http://${HOST}:${PORT}`));
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
}
