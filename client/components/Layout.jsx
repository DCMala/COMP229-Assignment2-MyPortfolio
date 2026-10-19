// Shared portfolio header, custom logo, and navigation menu.
import React from "react";
import { Link } from "react-router-dom";

export default function Layout() {
  return (
    <div>
      <h1>
  <span
    style={{
      display: "inline-block",
      border: "2px solid white",
      padding: "6px 10px",
      marginRight: "12px",
      borderRadius: "8px",
    }}
  >
    DM
  </span>
  My Portfolio
</h1>

      <nav>
        <Link to="/">Home</Link> |{" "}
        <Link to="/about">About Me</Link> |{" "}
        <Link to="/projects">Projects</Link> |{" "}
        <Link to="/education">Education</Link> |{" "}
        <Link to="/services">Services</Link> |{" "}
        <Link to="/contact">Contact Me</Link>
      </nav>

      <br />
      <hr />
    </div>
  );
}
