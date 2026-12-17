import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { address, categories, email, mapUrl, whatsapp } from "@/data/navigation";

export default function Footer() {
  return (
    <footer>
      <div className="wrap foot-grid">
        <div>
          <Link href="/" className="brand" aria-label="Hom Controls home" />
          <p>Wired and wireless automation for homes and businesses across India.</p>
        </div>
        <div>
          <h3>Products</h3>
          {categories.map((c) => (
            <Link key={c.slug} href={"/products/" + c.slug}>
              {c.name}
            </Link>
          ))}
          <Link href="/downloads">Downloads</Link>
        </div>
        <div>
          <h3>Company</h3>
          <Link href="/about-us">About Us</Link>
          <Link href="/features">Solutions</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/blogs">Insights</Link>
        </div>
        <div>
          <h3>Get in touch</h3>
          <a href={"mailto:" + email}>{email}</a>
          <a href={whatsapp} target="_blank" rel="noreferrer">
            WhatsApp <ArrowUpRight size={14} />
          </a>
          <a href={mapUrl} target="_blank" rel="noreferrer">
            {address}
          </a>
        </div>
      </div>
      <div className="wrap copyright">© 2026 Unify Electronics Lab Pvt Ltd. All rights reserved.</div>
    </footer>
  );
}
