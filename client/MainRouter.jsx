import { lazy, Suspense } from "react";
const AuthForm = lazy(() => import("./src/AuthForm"));
import { Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import Layout from "./components/Layout";
const About = lazy(() => import("./src/about"));
const Education = lazy(() => import("./src/education"));
const Project = lazy(() => import("./src/project"));
const Services = lazy(() => import("./src/services"));
const Contact = lazy(() => import("./src/contact"));

// Main application router that connects each portfolio page to its URL.
const MainRouter = () => {
  return (
    <div>
      <Layout />

      <Suspense fallback={<main role="status">Loading page…</main>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Project />} />
        <Route path="/education" element={<Education />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/signup" element={<AuthForm key="signup" signup />} />
        <Route path="/signin" element={<AuthForm key="signin" />} />
        <Route path="*" element={<main><h2>Page not found</h2></main>} />
      </Routes>
      </Suspense>
    </div>
  );
};

export default MainRouter;
