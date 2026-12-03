import { useSession } from "./session";
import Records from "./Records";
import { contactFields } from "./record-fields";

export default function Contact() {
  const { user } = useSession();
  return (
    <main>
      <h2>Contact Me</h2>
      <section className="panel">
        <h3>Contact Information</h3>
        <p><strong>Name:</strong> Dylan Chibu Malala</p>
        <p><strong>Email:</strong> <a href="mailto:malala.dylan1998@gmail.com">malala.dylan1998@gmail.com</a></p>
        <p><strong>Phone:</strong> 780-818-3190</p>
        <p><strong>Location:</strong> Edmonton, Alberta</p>
      </section>
      <section>
        <h3>Contact Records</h3>
        <Records key={user?.id ?? "guest"} collection="contacts" label="Contact" fields={contactFields} privateRead
          renderRecord={record => (
            <>
              <h3>{record.firstname} {record.lastname}</h3>
              <p>{record.email}</p>
              {record.phone && <p>{record.phone}</p>}
              {record.message && <p className="record-description">{record.message}</p>}
            </>
          )} />
      </section>
    </main>
  );
}
