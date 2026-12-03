import data from "../scripts/portfolio-records.json" with { type: "json" };
import Project from "./models/project.model.js";
import Qualification from "./models/qualification.model.js";

export async function seedPortfolio() {
  const owner = { firstname: "Dylan", lastname: "Malala", email: "malala.dylan1998@gmail.com" };
  for (const [model, records] of [[Project, data.projects], [Qualification, data.qualifications]]) {
    for (const record of records) {
      await model.updateOne({ title: record.title }, { $setOnInsert: { ...owner, ...record } }, {
        upsert: true, runValidators: true
      });
    }
  }
}
