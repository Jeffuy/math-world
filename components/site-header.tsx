import Link from "next/link";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className={`site-header ${compact ? "site-header-compact" : ""}`}>
      <div className="section-wrap header-inner">
        <Link className="brand-lockup" href="/" aria-label="Mathworld home">
          <span className="brand-glyph" aria-hidden="true">÷</span>
          mathworld
        </Link>
        <nav aria-label="Main navigation">
          {!compact && <Link href="/#how-it-works">How it works</Link>}
          <Link href="/curriculum">Curriculum</Link>
          <Link className="header-learn-link" href={compact ? "/" : "/learn"}>
            {compact ? "Leave lesson" : "Start learning"}
            <span aria-hidden="true">→</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
