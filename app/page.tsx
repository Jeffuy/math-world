import Link from "next/link";
import { Mascot } from "@/components/mascot/mascot";
import { MathExpression } from "@/components/math/math-expression";
import { SiteHeader } from "@/components/site-header";

const learningIdeas = [
  {
    number: "01",
    title: "See the idea",
    copy: "Play with quantities, patterns, and diagrams before memorising a rule.",
  },
  {
    number: "02",
    title: "Prove it sticks",
    copy: "Mastery grows from repeated evidence — never from one lucky answer.",
  },
  {
    number: "03",
    title: "Return at the right time",
    copy: "Gentle review brings earlier ideas back before they fade.",
  },
];

const pathSkills = [
  { label: "Recognise quantities", state: "ready" },
  { label: "Count objects", state: "next" },
  { label: "Compare quantities", state: "locked" },
  { label: "Add within 10", state: "locked" },
];

export default function Home() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main>
        <section className="hero section-wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span aria-hidden="true">✦</span> Built for understanding</div>
            <h1 id="hero-title">Make every idea <em>click.</em></h1>
            <p className="hero-lede">
              A playful mathematics world that waits for real understanding —
              then helps it grow, one connected idea at a time.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/learn">
                Try a tiny lesson <span aria-hidden="true">→</span>
              </Link>
              <a className="text-link" href="#how-it-works">See how it works</a>
            </div>
            <p className="guest-note"><span aria-hidden="true">●</span> No account. About two minutes.</p>
          </div>

          <div className="hero-playground" aria-label="A preview of an interactive quantity lesson">
            <div className="playground-topline">
              <span>Quantity spark</span>
              <span className="lesson-step">1 of 4</span>
            </div>
            <div className="playground-progress" aria-hidden="true"><span /></div>
            <p className="playground-question">How many sparks do you see?</p>
            <div className="spark-cluster" aria-label="A group of five sparks">
              <i /><i /><i /><i /><i />
            </div>
            <div className="answer-preview" aria-hidden="true">
              <span>4</span><span className="selected">5 <b>✓</b></span><span>6</span>
            </div>
            <div className="playground-footer">
              <Mascot size="small" />
              <p><strong>You saw the whole group!</strong><br />That quick look is called subitising.</p>
            </div>
          </div>
        </section>

        <section className="principle-strip" aria-label="Mathworld principles">
          <div className="section-wrap principle-grid">
            <p><span className="principle-icon" aria-hidden="true">◎</span><span><strong>Guest-first</strong>Start before signing up</span></p>
            <p><span className="principle-icon" aria-hidden="true">↗</span><span><strong>Mastery-led</strong>Progress means understanding</span></p>
            <p><span className="principle-icon" aria-hidden="true">⌁</span><span><strong>Connected</strong>Every idea has a why</span></p>
          </div>
        </section>

        <section className="method-section section-wrap" id="how-it-works" aria-labelledby="method-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">How learning works</p>
              <h2 id="method-title">Less rushing.<br /><em>More knowing.</em></h2>
            </div>
            <p>
              XP celebrates effort. Mastery records what you can reliably do.
              They work together, but they are never confused.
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
              <p className="section-kicker">A path that makes sense</p>
              <h2>Ideas grow from<br /><em>other ideas.</em></h2>
              <p>
                Mathworld maps prerequisites, so practice always has a purpose.
                Your route changes as your understanding changes.
              </p>
              <div className="math-note">
                <MathExpression expression="3 + 2 = 5" label="three plus two equals five" />
                <span>Notation is introduced when the idea beneath it is ready.</span>
              </div>
            </div>
            <ol className="skill-path" aria-label="An example mathematics learning path">
              {pathSkills.map((skill, index) => (
                <li className={`path-node path-node-${skill.state}`} key={skill.label}>
                  <span className="node-marker" aria-hidden="true">{index + 1}</span>
                  <span><strong>{skill.label}</strong><small>{skill.state === "ready" ? "Ready to explore" : skill.state === "next" ? "Opens next" : "Build the foundations first"}</small></span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="closing-section section-wrap">
          <Mascot size="large" />
          <div>
            <p className="section-kicker">Your first idea is waiting</p>
            <h2>Ready to notice<br />something <em>new?</em></h2>
          </div>
          <Link className="button button-dark" href="/learn">Start learning <span aria-hidden="true">→</span></Link>
        </section>
      </main>
      <footer className="site-footer section-wrap">
        <span className="brand-lockup"><span className="brand-glyph" aria-hidden="true">÷</span> mathworld</span>
        <p>Mathematics, built for understanding.</p>
      </footer>
    </div>
  );
}
