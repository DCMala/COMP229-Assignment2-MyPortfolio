import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main>
      <h2>Welcome to My Portfolio</h2>

      <h3>Hi, I'm Dylan Malala</h3>

      <p>
        I am a Software Engineering Technology - Artificial Intelligence
        student with experience in programming, software development,
        databases, and technical support.
      </p>

      <p>
        My mission is to continue developing practical software solutions
        while expanding my skills in artificial intelligence and full-stack
        development.
      </p>

      <p>
        This portfolio reflects my current focus on accessible web experiences,
        reliable APIs, and practical software testing.
      </p>

      <Link to="/about">
        Learn More About Me
      </Link>
    </main>
  );
}