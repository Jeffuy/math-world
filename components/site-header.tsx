/* eslint-disable @next/next/no-html-link-for-pages -- Vinext beta Link transitions are not reliable yet. */

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className={`site-header ${compact ? "site-header-compact" : ""}`}>
      <div className="section-wrap header-inner">
        <a className="brand-lockup" href="/" aria-label="Mathworld home">
          <span className="brand-glyph" aria-hidden="true">÷</span>
          mathworld
        </a>
        <nav aria-label="Main navigation">
          {!compact && <a href="/#how-it-works">How it works</a>}
          <a className="header-learn-link" href={compact ? "/" : "/learn"}>
            {compact ? "Leave lesson" : "Start learning"}
            <span aria-hidden="true">→</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
