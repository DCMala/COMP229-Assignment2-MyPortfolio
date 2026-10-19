import React from "react";

export default function About() {
  return (
    <main>
      <h2>About Me</h2>

      <img
        src="/profile.jpg"
        alt="Dylan Malala"
        style={{
          width: "220px",
          borderRadius: "12px",
          marginBottom: "20px",
        }}
      />

      <h3>Dylan Malala</h3>

      <p>
        I am currently enrolled in the Software Engineering Technology -
        Artificial Intelligence program at Centennial College. I have experience
        in programming, databases, web development, software design, and
        technical troubleshooting. I enjoy building practical software
        solutions and continuing to expand my skills in software development
        and artificial intelligence.
      </p>

      <a
        href="/Dylan-Malala-Resume.pdf"
        target="_blank"
        rel="noopener noreferrer"
      >
        <button>View My Resume</button>
      </a>
    </main>
  );
}
