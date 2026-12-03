import mongoose from "mongoose";
import User from "./models/user.model.js";
import Revocation from "./models/revocation.model.js";
import { seedPortfolio } from "./portfolio-seed.js";

let connection;

// Reuse one connection and one initialization promise across warm invocations.
export async function connectDatabase() {
  const { MONGO_URI, JWT_SECRET } = process.env;
  if (!MONGO_URI || !JWT_SECRET || Buffer.byteLength(JWT_SECRET) < 32) {
    throw new Error("Configure MONGO_URI and a JWT_SECRET of at least 32 bytes.");
  }
  if (!connection) {
    connection = (async () => {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(MONGO_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 10000 });
      }
      await Promise.all([User.init(), Revocation.init()]);
      if (process.env.SEED_PORTFOLIO === "true") await seedPortfolio();
    })().catch(error => { connection = undefined; throw error; });
  }
  await connection;
}
