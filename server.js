//import express from "express";
//var express = require("express");
//var app = express();

import "dotenv/config";
import mongoose from "mongoose";
import app from "./server/express.js";
import router from "./server/assets-router.js";
import apiRoutes from "./server/routes/api.routes.js";

const PORT = Number(process.env.PORT || 3000);
const MONGO_URI = process.env.MONGO_URI;

// Connect to the local Portfolio database.
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected successfully to Portfolio");
    app.use("/api", apiRoutes);

    app.use("/src", router);

    app.use("/", (req, res) => {
      res.send("Welcome to User application");
    });

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}/`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();

