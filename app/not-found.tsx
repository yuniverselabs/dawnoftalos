import Link from "next/link";

export default function NotFound() {
  return <main id="main-content" className="container not-found"><p className="eyebrow">404</p><h1>That page hasn’t dawned yet</h1><p>The link may be old, or the page may have moved.</p><Link className="button button--primary" href="/">Return home</Link></main>;
}
