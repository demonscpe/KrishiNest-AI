import Link from "next/link";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
export default function ContactPage() { return <><PublicNavbar/><main className="wrap contact-page"><nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span aria-current="page">Contact</span></nav><h1>Contact us</h1><p>Have a question about KrishiNest-AI? Get in touch with our team.</p><a className="landing-button primary" href="mailto:support@krishinest.ai">Email our team</a></main><SiteFooter/></>; }
