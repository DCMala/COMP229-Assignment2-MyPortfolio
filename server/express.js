import express from "express";
import compression from "compression";
import helmet from "helmet";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import apiRoutes, { authRouter } from "./routes/api.routes.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
app.use(compression());
app.use(express.json({ limit: "32kb" }));
app.use("/api", apiRoutes);
app.use("/auth", authRouter);
app.use(["/api", "/auth"], (_req, res) => res.status(404).json({ error: "API route not found." }));

const dist = fileURLToPath(new URL("../client/dist/", import.meta.url));
const index = fileURLToPath(new URL("../client/dist/index.html", import.meta.url));
app.use(express.static(dist));
app.get(/.*/, (req, res) => {
  if (existsSync(index) && !req.path.split("/").at(-1).includes(".")) return res.sendFile(index);
  res.status(404).json({ error: "Page not found. Start Vite or build the client first." });
});

app.use((error, _req, res, _next) => {
  if (error.code === 11000) return res.status(409).json({ error: "Email is already registered." });
  if (error.name === "ValidationError") {
    const field = Object.keys(error.errors)[0];
    return res.status(400).json({ error: `Check the ${field} field for a valid value.` });
  }
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ error: "The request body is invalid or too large." });
  }
  console.error(error.name, error.code);
  res.status(500).json({ error: "The server could not complete the request. Please retry." });
});

export default app;
