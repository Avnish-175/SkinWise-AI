export default function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="SkinWise AI home">
        <span className="brand-mark" aria-hidden="true">s</span>
        <span>
          skinwise<span className="brand-ai">.ai</span>
        </span>
      </a>
      <span className="header-note">
        <span className="status-dot" aria-hidden="true" />
        Local &amp; Private
      </span>
    </header>
  );
}
