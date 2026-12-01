import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Subscription confirmed", description: "Your Dawn Briefing subscription is confirmed.", path: "/newsletter/confirmed" });

export default function ConfirmedPage() {
  return <main id="main-content" className="container newsletter-confirmed"><div className="signal-mark" aria-hidden="true"><i /></div><p className="eyebrow">Signal acquired</p><h1>You’re on the list</h1><p>Your subscription to the Dawn Briefing is confirmed. The useful part of AI will meet you in your inbox.</p><div className="actions"><Link className="button button--primary" href="/news">Read the latest</Link><Link className="button" href="/">Return home</Link></div></main>;
}
