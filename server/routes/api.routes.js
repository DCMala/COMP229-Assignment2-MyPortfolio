
import { Router } from "express";

import * as contacts from "../controllers/contact.controller.js";
import * as projects from "../controllers/project.controller.js";
import * as qualifications from "../controllers/qualification.controller.js";
import * as users from "../controllers/user.controller.js";

import {
  register,
  login,
  logout
} from "../controllers/auth.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// CONTACTS
router.get("/contacts", contacts.getContacts);
router.get("/contacts/:id", contacts.getContactById);
router.post("/contacts", contacts.createContact);
router.put("/contacts/:id", contacts.updateContact);
router.delete("/contacts/:id", contacts.deleteContact);
router.delete("/contacts", contacts.deleteAllContacts);

// PROJECTS
router.get("/projects", projects.getProjects);
router.get("/projects/:id", projects.getProjectById);
router.post("/projects", projects.createProject);
router.put("/projects/:id", projects.updateProject);
router.delete("/projects/:id", projects.deleteProject);
router.delete("/projects", projects.deleteAllProjects);

// QUALIFICATIONS
router.get("/qualifications", qualifications.getQualifications);
router.get("/qualifications/:id", qualifications.getQualificationById);
router.post("/qualifications", qualifications.createQualification);
router.put("/qualifications/:id", qualifications.updateQualification);
router.delete("/qualifications/:id", qualifications.deleteQualification);
router.delete("/qualifications", qualifications.deleteAllQualifications);

// AUTHENTICATION
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/logout", requireAuth, logout);

// USERS
router.post("/users", users.createUser);
router.get("/users", requireAuth, users.getUsers);
router.get("/users/:id", requireAuth, users.getUserById);
router.put("/users/:id", requireAuth, users.updateUser);
router.delete("/users/:id", requireAuth, users.deleteUser);
router.delete("/users", requireAuth, users.deleteAllUsers);

export default router;
