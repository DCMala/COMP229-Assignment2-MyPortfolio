import React from "react";
import { useNavigate } from "react-router-dom";

export default function Contact() {
  const navigate = useNavigate();

  // Captures the contact form data and redirects the user to the Home page.
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.target);

    const contactMessage = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      message: formData.get("message"),
    };

    console.log("Contact Form Submission:", contactMessage);

    navigate("/");
  }

  return (
    <main>
      <h2>Contact Me</h2>

      <section>
        <h3>Contact Information</h3>

        <p>
          <strong>Name:</strong> Dylan Chibu Malala
        </p>

        <p>
          <strong>Email:</strong> malala.dylan1998@gmail.com
        </p>

        <p>
          <strong>Phone:</strong> 780-818-3190
        </p>

        <p>
          <strong>Location:</strong> Edmonton, Alberta
        </p>
      </section>

      <hr />

      <section>
        <h3>Send Me a Message</h3>

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="firstName">First Name:</label>
            <br />
            <input
              type="text"
              id="firstName"
              name="firstName"
              required
            />
          </div>

          <br />

          <div>
            <label htmlFor="lastName">Last Name:</label>
            <br />
            <input
              type="text"
              id="lastName"
              name="lastName"
              required
            />
          </div>

          <br />

          <div>
            <label htmlFor="phone">Contact Number:</label>
            <br />
            <input
              type="tel"
              id="phone"
              name="phone"
              required
            />
          </div>

          <br />

          <div>
            <label htmlFor="email">Email Address:</label>
            <br />
            <input
              type="email"
              id="email"
              name="email"
              required
            />
          </div>

          <br />

          <div>
            <label htmlFor="message">Message:</label>
            <br />
            <textarea
              id="message"
              name="message"
              rows="5"
              cols="40"
              required
            ></textarea>
          </div>

          <br />

          <button type="submit">Send Message</button>
        </form>
      </section>
    </main>
  );
}
