import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import Layout from "./components/Layout";
import About from "./src/about";
import Education from "./src/education";
import Project from "./src/project";
import Services from "./src/services";
import Contact from "./src/contact";

// Main application router that connects each portfolio page to its URL.
const MainRouter = () => {
  return (
    <div>
      <Layout />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Project />} />
        <Route path="/education" element={<Education />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </div>
  );
};

export default MainRouter;
