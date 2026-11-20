import { Router } from "express";
import mongoose from "mongoose";
import Contact from "../models/contact.model.js";
import Project from "../models/project.model.js";
import Qualification from "../models/qualification.model.js";
import * as users from "../controllers/user.controller.js";
import { login, logout, register } from "../controllers/auth.controller.js";
import { requireAccountAccess, requireAdmin, requireAuth } from "../middleware/auth.middleware.js";
import { publicUser } from "../validation.js";

const router = Router();
export const authRouter = Router();
const ownerFields = ["firstname", "lastname", "email"];
const portfolioFields = [...ownerFields, "title", "completion", "description"];

function mountRecords(path, model, fields) {
  const collection = "/" + path;
  const item = collection + "/:id";
  const authenticatedReads = model === Contact ? [requireAuth] : [];
  const admin = [requireAuth, requireAdmin];

  function validateId(req, res, next) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ error: "Record ID is invalid." });
    }
    next();
  }

  function validateBody(req, res, next) {
    const values = req.body;
    if (!values || Object.keys(values).length === 0 ||
        Object.entries(values).some(([key, value]) => !fields.includes(key) ||
          (typeof value !== "string" && !(key === "completion" && value === null)))) {
      return res.status(400).json({ error: "Provide valid values for the form fields." });
    }
    if (values.completion === "") values.completion = null;
    if (typeof values.completion === "string") {
      const date = new Date(values.completion);
      if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(values.completion) ||
          !Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== values.completion.slice(0, 10)) {
        return res.status(400).json({ error: "Enter a valid completion date." });
      }
    }
    next();
  }

  router.get(collection, ...authenticatedReads, async (_req, res) => {
    res.json(await model.find().sort({ _id: 1 }));
  });
  router.get(item, ...authenticatedReads, validateId, async (req, res) => {
    const record = await model.findById(req.params.id);
    if (!record) return res.status(404).json({ error: "Record not found." });
    res.json(record);
  });
  router.post(collection, ...admin, validateBody, async (req, res) => {
    res.status(201).json(await model.create(req.body));
  });
  router.put(item, ...admin, validateId, validateBody, async (req, res) => {
    const record = await model.findByIdAndUpdate(req.params.id,
      { $set: req.body }, { returnDocument: "after", runValidators: true });
    if (!record) return res.status(404).json({ error: "Record not found." });
    res.json(record);
  });
  router.delete(item, ...admin, validateId, async (req, res) => {
    const record = await model.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ error: "Record not found." });
    res.json({ message: "Record deleted." });
  });
  router.delete(collection, ...admin, async (_req, res) => {
    const { deletedCount } = await model.deleteMany({});
    res.json({ deletedCount });
  });
}

mountRecords("contacts", Contact, [...ownerFields, "phone", "message"]);
mountRecords("projects", Project, portfolioFields);
mountRecords("qualifications", Qualification, portfolioFields);

authRouter.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
authRouter.post(["/signup", "/register"], register);
authRouter.post(["/signin", "/login"], login);
authRouter.get("/signout", requireAuth, logout);
authRouter.post(["/signout", "/logout"], requireAuth, logout);
authRouter.get("/me", requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
router.use("/auth", authRouter);
router.post("/users", register);

router.get("/users", requireAuth, requireAdmin, users.getUsers);
router.get("/users/:id", requireAuth, requireAccountAccess, users.getUserById);
router.put("/users/:id", requireAuth, users.updateUser);
router.delete("/users/:id", requireAuth, users.deleteUser);
router.delete("/users", requireAuth, users.deleteAllUsers);

export default router;
