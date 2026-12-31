import type { Metadata } from "next";
import {
  Badge,
  Button,
  Card,
  Cluster,
  Eyebrow,
  Field,
  Grid,
  Page,
  Price,
  Stack,
} from "@hena/ui";
import styles from "./design.module.css";

export const metadata: Metadata = { title: "Design system" };

/*
 * The hex beside each swatch is a label, not the source: the swatch itself is
 * painted from the token. Sampled from the live site at www.hena.company so
 * the two read as one brand - page ground, card, action, gold and muted text
 * are that site's own values.
 */
const ink = [
  ["--hena-ink-900", "#162432", "Midnight Ink"],
  ["--hena-ink-700", "#1b2d3a", ""],
  ["--hena-ink-500", "#263f4d", "Cipher Blue"],
  ["--hena-ink-300", "#526064", "Muted text"],
];
const paper = [
  ["--hena-paper", "#faf7f1", "Paper"],
  ["--hena-paper-raised", "#fffaf3", "Cards"],
  ["--hena-paper-sunken", "#e5dacd", ""],
  ["--hena-sand-100", "#f8f2e7", "Tint"],
  ["--hena-sand-300", "#e5dacd", "Soft rules"],
  ["--hena-sand-500", "#c9c1b5", "Hairlines"],
  ["--hena-sand-600", "#8c7f6e", "Control edges"],
  ["--hena-sand-700", "#735f4f", ""],
];
const accent = [
  ["--hena-teal-600", "#486961", "Actions"],
  ["--hena-teal-800", "#37524c", ""],
  ["--hena-clay-500", "#bf6c45", "Focus"],
  ["--hena-clay-700", "#a85736", ""],
  ["--hena-gold-500", "#b18a4c", "Gold"],
];

const type = [
  ["Display", "--text-display", "font-display", "Object Gallery"],
  ["Heading 1", "--text-2xl", "font-display", "Studio Court"],
  ["Heading 2", "--text-xl", "font-display", "Open to trades"],
  ["Heading 3", "--text-lg", "font-display", "Your orders"],
  ["Body", "--text-base", "font-ui", "A hand-glazed cup with a lotus relief, made in a small Berlin studio."],
  ["Small", "--text-sm", "font-ui", "Collection from Berlin, or delivery across Germany."],
];

const spaces = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

function Swatches({ rows }: { rows: string[][] }) {
  return (
    <div className={styles.swatches}>
      {rows.map(([token, hex, note]) => (
        <div key={token} className={styles.swatch}>
          <div className={styles.chip} style={{ background: `var(${token})` }} />
          <div className={styles.swatchBody}>
            <div className={styles.swatchName}>{note || token.replace("--hena-", "")}</div>
            <div className={styles.swatchValue}>
              {hex.toUpperCase()} · {token}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <Page id="main">
      <Eyebrow>HENA · shared design system</Eyebrow>
      <h1>The Dendera language, as code</h1>
      <p className={styles.note}>
        Every value below is taken from the approved material: the Stage G Brand
        Standards Manual for type and the core tones, and the existing production
        stylesheets for the working palette. Nothing here was invented. Components
        read the semantic tokens only, so the palette can move without touching a
        component.
      </p>

      <section className={styles.section}>
        <h2>Colour</h2>
        <Stack gap="6">
          <div>
            <Eyebrow>Ink</Eyebrow>
            <Swatches rows={ink} />
          </div>
          <div>
            <Eyebrow>Paper and sand</Eyebrow>
            <Swatches rows={paper} />
          </div>
          <div>
            <Eyebrow>Accent</Eyebrow>
            <Swatches rows={accent} />
          </div>
        </Stack>
      </section>

      <section className={styles.section}>
        <h2>Typography</h2>
        <p className={styles.note}>
          EB Garamond sets anything editorial, Lato does the work. Body stays at
          17px, the size the existing site uses.
        </p>
        {type.map(([name, token, family, sample]) => (
          <div key={name} className={styles.typeRow}>
            <span className={styles.typeMeta}>
              {name} · var({token}) · var(--{family})
            </span>
            <p
              className={styles.sample}
              style={{
                fontSize: `var(${token})`,
                fontFamily: `var(--${family})`,
                lineHeight: "var(--leading-tight)",
              }}
            >
              {sample}
            </p>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h2>Space</h2>
        <p className={styles.note}>A 4px base. Components only ever use these.</p>
        {spaces.map((s) => (
          <div key={s} className={styles.spaceRow}>
            <span className={styles.spaceLabel}>--space-{s}</span>
            <span className={styles.spaceBar} style={{ width: `var(--space-${s})` }} />
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h2>Components</h2>

        <Stack gap="6">
          <div>
            <Eyebrow>Buttons</Eyebrow>
            <Cluster>
              <Button>Add to cart</Button>
              <Button tone="quiet">Propose a trade</Button>
              <Button tone="bare">Why am I seeing this?</Button>
              <Button tone="critical">Cancel order</Button>
              <Button disabled>Sold out</Button>
            </Cluster>
          </div>

          <div>
            <Eyebrow>States</Eyebrow>
            <Cluster>
              <Badge tone="accent">Open to trades</Badge>
              <Badge tone="positive" label="Order status:">Delivered</Badge>
              <Badge tone="caution">Awaiting dispatch</Badge>
              <Badge tone="critical">Disputed</Badge>
              <Badge>Draft</Badge>
            </Cluster>
          </div>

          <div>
            <Eyebrow>Form</Eyebrow>
            <div style={{ maxWidth: "26rem", display: "grid", gap: "var(--space-5)" }}>
              <Field
                label="Delivery postcode"
                name="postcode"
                defaultValue="10115"
                hint="Germany only at launch."
              />
              <Field
                label="Tracking number"
                name="tracking"
                error="Enter the carrier's tracking number."
              />
            </div>
          </div>

          <div>
            <Eyebrow>Listing card</Eyebrow>
            <Grid min="15rem">
              {[
                { t: "Lotus cup", c: "Berlin", p: 3200, trade: true, bg: "var(--hena-sand-300)" },
                { t: "Reed table runner", c: "Leipzig", p: 4800, trade: true, bg: "var(--hena-gold-500)" },
                { t: "Clay at the wheel", c: "Berlin", p: 6500, trade: false, bg: "var(--hena-teal-600)" },
              ].map((l) => (
                <Card key={l.t} as="article">
                  <div className={styles.thumb} style={{ background: l.bg }} />
                  <Eyebrow>{l.c}</Eyebrow>
                  <h3 style={{ marginBottom: "var(--space-2)" }}>{l.t}</h3>
                  <Cluster between>
                    <strong>
                      <Price cents={l.p} />
                    </strong>
                    {l.trade ? <Badge tone="accent">Trades</Badge> : null}
                  </Cluster>
                </Card>
              ))}
            </Grid>
          </div>

          <div>
            <Eyebrow>Money</Eyebrow>
            <div className={styles.specimen}>
              <Cluster gap="5">
                <Price cents={3200} />
                <Price cents={4800} />
                <Price cents={0} freeLabel="Free" />
                <Price cents={125000} />
              </Cluster>
              <p className={styles.note} style={{ marginTop: "var(--space-3)", marginBottom: 0 }}>
                Amounts arrive from the API in minor units with a currency code and
                are formatted here, once. No component divides by 100 itself.
              </p>
            </div>
          </div>
        </Stack>
      </section>
    </Page>
  );
}
