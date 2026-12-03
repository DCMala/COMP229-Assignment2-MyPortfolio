
import mongoose from "mongoose";
import { emailPattern } from "../validation.js";

const contactSchema = new mongoose.Schema({
  firstname: { type: String, trim: true, maxlength: 120, required: true },
  lastname: { type: String, trim: true, maxlength: 120, required: true },
  email: { type: String, trim: true, maxlength: 254, lowercase: true, match: emailPattern, required: true },
  phone: { type: String, trim: true, maxlength: 32, match: /^[+0-9(). x-]*$/i },
  message: { type: String, trim: true, maxlength: 2000 }
});

export default mongoose.model("Contact", contactSchema, "contacts");
