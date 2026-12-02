import { SNS, handleOf, type Site } from "@/lib/site";

/** The social accounts as large rows, for the Feedback page. */
export default function Contact({ sns }: { sns: Site["sns"] }) {
  const rows = SNS.filter((s) => sns[s.key]);
  if (rows.length === 0) return null;
  return (
    <section className="contact" aria-label="연락처">
      <p className="contact-label">Contact</p>
      <ul>
        {rows.map((s) => (
          <li key={s.key}>
            <a href={sns[s.key]} target="_blank" rel="noopener noreferrer">
              <span>{s.label}</span>
              <b>{handleOf(sns[s.key])}</b>
              <i aria-hidden="true">↗</i>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
