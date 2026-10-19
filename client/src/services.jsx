import React from "react";
import { FaCode, FaGlobe, FaDatabase, FaRobot } from "react-icons/fa";

export default function Services() {
  return (
    <main>
      <h2>Services</h2>

      <section>
        <h3>
          <FaCode /> General Programming
        </h3>
        <p>
          Development of software solutions using languages such as C#,
          JavaScript, and Java.
        </p>
      </section>

      <hr />

      <section>
        <h3>
          <FaGlobe /> Web Development
        </h3>
        <p>
          Building responsive web interfaces using HTML, CSS, JavaScript,
          and React.
        </p>
      </section>

      <hr />

      <section>
        <h3>
          <FaDatabase /> Database Development
        </h3>
        <p>
          Designing and working with databases using SQL and database
          management concepts.
        </p>
      </section>

      <hr />

      <section>
        <h3>
          <FaRobot /> AI & Software Design
        </h3>
        <p>
          Developing software requirements, UML models, and exploring
          artificial-intelligence-based application solutions.
        </p>
      </section>
    </main>
  );
}