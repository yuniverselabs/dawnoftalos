import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="footer-brand" href="/">Dawn of Talos</Link>
          <p>AI signal for people building what comes next.</p>
        </div>
        <div className="footer-navs">
          <nav aria-label="Explore"><span>Explore</span><Link href="/news">News</Link><Link href="/glossary">Glossary</Link><Link href="/tutorial">Tutorials</Link><Link href="/tools">Tools</Link><Link href="/search">Search</Link></nav>
          <nav aria-label="About and legal"><span>About</span><Link href="/about">About</Link><Link href="/editorial-policy">Editorial standards</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/accessibility">Accessibility</Link></nav>
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} Dawn of Talos.</div>
    </footer>
  );
}
