import React from "react";

export default function Project() {
  return (
    <main>
      <h2>Projects</h2>

      <section>
        <h3>Inventory Management Application</h3>
        <img
          src="/inventory-project.jpg"
          alt="Inventory Management Application"
          style={{ width: "300px", borderRadius: "10px" }}
        />
        <p>
          A C# Windows Forms application used to display and manage product
          inventory records.
        </p>
        <p>
          <strong>My Role:</strong> Developed the user interface, search,
          category filtering, sorting, and file-based product loading.
        </p>
        <p>
          <strong>Outcome:</strong> Created a functional application that allows
          users to efficiently view and organize inventory information.
        </p>
      </section>

      <hr />

      <section>
        <h3>Art Bidding System</h3>
        <img
          src="/art-bidding-project.jpg"
          alt="Art Bidding System"
          style={{ width: "300px", borderRadius: "10px" }}
        />
        <p>
          An object-oriented C# Windows Forms application for selecting artwork
          and placing bids.
        </p>
        <p>
          <strong>My Role:</strong> Created classes for artworks, paintings,
          sculptures, and bidders, and developed the bidding interface.
        </p>
        <p>
          <strong>Outcome:</strong> Built an interactive application that
          demonstrates object-oriented programming and bid processing.
        </p>
      </section>

      <hr />

      <section>
        <h3>VoiceEstate AI</h3>
        <img
          src="/voiceestate-project.jpg"
          alt="VoiceEstate AI"
          style={{ width: "300px", borderRadius: "10px" }}
        />
        <p>
          An AI-based real-estate system where users can scan property QR codes
          and interact with property information using voice or text.
        </p>
        <p>
          <strong>My Role:</strong> Worked with a four-person team to define
          requirements, use cases, interfaces, security considerations, and UML
          models.
        </p>
        <p>
          <strong>Outcome:</strong> Produced a complete Software Requirements
          Specification and system design covering use-case, class, sequence,
          state, and component diagrams.
        </p>
      </section>
    </main>
  );
}
