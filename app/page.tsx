import Image from "next/image";
import Link from "next/link";
import { ContentCard } from "@/components/ContentCard";
import { AdReservation } from "@/components/AdReservation";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { getCollection } from "@/lib/content";

export default function HomePage() {
  const news = getCollection("news").slice(0, 3);
  const glossary = getCollection("glossary").slice(0, 3);

  return (
    <main id="main-content">
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow">Daily AI intelligence</p>
          <h1>AI News You Can Actually Use</h1>
          <p className="lede">Dawn of Talos turns the day’s consequential AI developments into clear reporting, useful context, and practical next steps—for people who have work to do.</p>
          <ul className="hero-points">
            <li>Signal-first reporting without breathless hype</li>
            <li>Tools and tutorials grounded in real workflows</li>
            <li>Plain-English context whenever the jargon gets dense</li>
          </ul>
          <div className="actions"><Link className="button button--primary" href="/news">Explore News</Link><Link className="button" href="/glossary">Read Glossary</Link></div>
        </div>
        <div className="hero-media">
          <Image className="hero-image-main" src="/assets/images/home/signal-sunrise.webp" alt="Abstract sunrise over a navy horizon with aqua signal arcs" fill priority sizes="(max-width: 800px) 100vw, 48vw" />
        </div>
      </section>

      <section className="feature-split container">
        <div className="feature-image"><Image src="/assets/images/talos/talos-profile-graphic.jpg" alt="Graphic illustration of Talos in profile looking toward the rising sun over the sea" fill sizes="(max-width: 760px) 100vw, 40vw" /></div>
        <div className="feature-copy"><p className="eyebrow">The story behind the legend</p><h2>Meet Talos</h2><p>In Greek myth, Talos was the bronze guardian who watched over Crete. His strength came with a vulnerable point—a useful reminder to look past the shine of any powerful technology. We bring that curiosity and care to AI news, tools, and everyday decisions.</p><div className="actions feature-actions"><Link className="button" href="/about">Who is Talos?</Link></div></div>
      </section>

      <section className="section container">
        <div className="section-heading"><div><p className="eyebrow">The day’s signal</p><h2>What Changed in AI</h2></div><Link href="/news">View all news <span>→</span></Link></div>
        <p className="section-intro">Verified developments, their real implications, and the context missing from the announcement.</p>
        <div className="card-grid">{news.map((item) => <ContentCard item={item} key={item.slug} />)}</div>
      </section>
      <AdReservation placement="homeAfterNews" />

      <section className="community-band">
        <div className="container feature-split feature-split--reverse">
          <div className="feature-copy"><p className="eyebrow">From headline to practice</p><h2>From AI Headlines to Everyday Know-How</h2><p>News tells you what moved. Our tool guides and tutorials help you test what is useful, understand the tradeoffs, and build repeatable workflows without chasing every launch.</p><div className="actions feature-actions"><Link className="button button--primary" href="/tools">Explore tools</Link><Link className="button" href="/tutorial">Follow a tutorial</Link></div></div>
          <div className="feature-image"><Image src="/assets/images/home/clearer-workflows.webp" alt="Illustrated documents flowing through research, review, and a clear result" fill sizes="(max-width: 760px) 100vw, 40vw" /></div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading"><div><p className="eyebrow">Build your bearings</p><h2>The AI Glossary</h2></div><Link href="/glossary">Browse all terms <span>→</span></Link></div>
        <p className="section-intro">Short, useful definitions that let you follow the conversation without pretending every acronym is obvious.</p>
        <div className="compact-grid">{glossary.map((item) => <ContentCard item={item} compact key={item.slug} />)}</div>
      </section>

      <AdReservation placement="homeBeforeNewsletter" />

      <section className="newsletter container">
        <div><p className="eyebrow">The Dawn Briefing</p><h2>The Useful Part of AI in One Email</h2><p>A concise briefing on the developments, tools, and ideas worth carrying into your workweek.</p></div>
        <NewsletterSignup />
      </section>
    </main>
  );
}
