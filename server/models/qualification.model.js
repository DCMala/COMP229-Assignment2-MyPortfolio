
import mongoose from "mongoose";
import { emailPattern } from "../validation.js";

const qualificationSchema = new mongoose.Schema({
  title: { type: String, trim: true, maxlength: 120, required: true },
  firstname: { type: String, trim: true, maxlength: 120, required: true },
  lastname: { type: String, trim: true, maxlength: 120, required: true },
  email: { type: String, trim: true, maxlength: 254, lowercase: true, match: emailPattern, required: true },
  completion: { type: Date },
  description: { type: String, trim: true, maxlength: 2000 }
});

export default mongoose.model(
  "Qualification",
  qualificationSchema,
  "qualifications"
);
