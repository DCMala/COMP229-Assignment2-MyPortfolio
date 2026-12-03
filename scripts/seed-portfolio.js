import "dotenv/config";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import Project from "../server/models/project.model.js";
import Qualification from "../server/models/qualification.model.js";

try {
  if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI.");
  await mongoose.connect(process.env.MONGO_URI);
  const data = JSON.parse(await readFile(new URL("./portfolio-records.json", import.meta.url)));
  const owner = { firstname: "Dylan", lastname: "Malala", email: "malala.dylan1998@gmail.com" };
  for (const [model, records] of [[Project, data.projects], [Qualification, data.qualifications]]) {
    for (const record of records) {
      await model.updateOne({ title: record.title }, { $setOnInsert: { ...owner, ...record } }, {
        upsert: true, runValidators: true
      });
    }
  }
  console.log("Original portfolio projects and qualifications are available.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
