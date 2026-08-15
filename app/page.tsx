import Link from "next/link";
import { QuantityDiscovery } from "@/components/landing/quantity-discovery";
import { Mascot } from "@/components/mascot/mascot";
import { MathExpression } from "@/components/math/math-expression";
import { SiteHeader } from "@/components/site-header";

const learningIdeas = [
  {
    number: "01",
    title: "See the idea",
    copy: "Notice quantities, patterns, and diagrams before memorising a rule.",
  },
  {
    number: "02",
    title: "Use it independently",
    copy: "Progress comes from doing the mathematics without an answer being given away.",
  },
  {
    number: "03",
    title: "Remember it later",
    copy: "A fresh review after time has passed checks whether understanding really stayed.",
  },
];

const pathSkills = [
  { id: "subitising", title: "See small quantities" },
  { id: "one-to-one", title: "Count each object once" },
  { id: "stable-order", title: "Keep the counting order" },
  { id: "cardinality", title: "Know how many" },
];

export default function Home() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main>
        <section className="hero section-wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span aria-hidden="true">✦</span> Built for understanding</div>
            <h1 id="hero-title">Build ideas that <em>connect.</em></h1>
            <p className="hero-lede">
              Mathworld helps you build the ideas underneath mathematics,
              then checks that you can use them now and remember them later.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/world">
                Enter The Counting Wilds <span aria-hidden="true">→</span>
              </Link>
              <a className="text-link" href="#how-it-works">See how learning works</a>
            </div>
            <p className="guest-note"><span aria-hidden="true">●</span> No account. Progress stays on this device.</p>
          </div>

          <QuantityDiscovery />
        </section>

        <section className="principle-strip" aria-label="Mathworld principles">
          <div className="section-wrap principle-grid">
            <p><span className="principle-icon" aria-hidden="true">◎</span><span><strong>Guest-first</strong>Begin without an account</span></p>
            <p><span className="principle-icon" aria-hidden="true">↗</span><span><strong>Understanding first</strong>Progress means you can use the idea</span></p>
            <p><span className="principle-icon" aria-hidden="true">⌁</span><span><strong>Connected</strong>Foundations open what comes next</span></p>
          </div>
        </section>

        <section className="method-section section-wrap" id="how-it-works" aria-labelledby="method-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">How learning works</p>
              <h2 id="method-title">Use it today.<br /><em>Remember it later.</em></h2>
            </div>
            <p>
              Mathworld first looks for independent and flexible use. A later question,
              with a fresh example, checks whether the idea became lasting knowledge.
            </p>
          </div>
          <div className="idea-grid">
            {learningIdeas.map((idea) => (
              <article className="idea-card" key={idea.number}>
                <span>{idea.number}</span>
                <h3>{idea.title}</h3>
                <p>{idea.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="path-section">
          <div className="section-wrap path-layout">
            <div className="path-copy">
              <p className="section-kicker">Ideas connect instead of sitting in levels</p>
              <h2>Several roots can support<br /><em>one bigger idea.</em></h2>
              <p>
                Seeing small groups, pairing one word with each object, and keeping
                number words in order are parallel foundations. Together, they prepare
                the idea that the final count tells how many.
              </p>
              <div className="math-note">
                <MathExpression expression="3 + 2 = 5" label="three plus two equals five" />
                <span>Symbols arrive after the quantities and relationships make sense.</span>
              </div>
            </div>
            <ol className="skill-path" aria-label="A connected mathematics learning path">
              {pathSkills.map((skill, index) => (
                <li className={`path-node ${index < 3 ? "path-node-ready" : "path-node-next"}`} key={skill.id}>
                  <span className="node-marker" aria-hidden="true">{index + 1}</span>
                  <span>
                    <strong>{skill.title}</strong>
                    <small>{index < 3 ? "A parallel foundation" : "Opens when the foundations are ready"}</small>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="closing-section section-wrap">
          <Mascot size="large" />
          <div>
            <p className="section-kicker">Your next useful idea is ready</p>
            <h2>Follow a path shaped by<br />what you <em>understand.</em></h2>
          </div>
          <Link className="button button-dark" href="/world">Open the world <span aria-hidden="true">→</span></Link>
        </section>
      </main>
      <footer className="site-footer section-wrap">
        <span className="brand-lockup"><span className="brand-glyph" aria-hidden="true">÷</span> mathworld</span>
        <p>Mathematics, built for understanding.</p>
      </footer>
    </div>
  );
}
