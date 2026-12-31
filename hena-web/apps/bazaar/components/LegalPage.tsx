import { Eyebrow, Page } from "@hena/ui";
import styles from "./LegalPage.module.css";

/**
 * The shell for a legal page.
 *
 * The specification says the wording comes from the client: "imprint and
 * privacy pages (content supplied by the client)". So this lays out the
 * sections each page must carry and names what is still needed, rather than
 * inventing text that would read as a commitment nobody has made.
 *
 * Each section keeps its heading and its id, so the supplied wording drops
 * straight in and existing links keep working.
 */
export function LegalPage({
  eyebrow,
  title,
  lede,
  sections,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  sections: { id: string; heading: string; needs: string }[];
}) {
  return (
    <Page id="main">
      <div className={styles.frame}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lede}>{lede}</p>

        <p className={styles.notice}>
          Final wording is still to be supplied. The sections below are the ones this page must
          carry; each will be replaced with the agreed text before launch.
        </p>

        <nav className={styles.contents} aria-label="On this page">
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.heading}</a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s) => (
          <section key={s.id} className={styles.section} aria-labelledby={s.id}>
            <h2 id={s.id} className={styles.heading}>
              {s.heading}
            </h2>
            <p className={styles.needs}>{s.needs}</p>
          </section>
        ))}
      </div>
    </Page>
  );
}
