import Link from "next/link";
import { ArrowRight, Network, Headset, ShieldCheck, PanelsTopLeft } from "lucide-react";
import Showcase from "@/components/Showcase";
import { CardGrid, Consultation } from "@/components/Catalog";
import { products } from "@/data/products";

const benefits = [
  [ShieldCheck, "5-Year Warranty", "Assured protection"],
  [Network, "KNX & Tuya", "Wired and wireless"],
  [PanelsTopLeft, "Custom Finishes", "Made for your interiors"],
  [Headset, "10-Year Support", "Service and repairs"],
] as const;

export default function Home() {
  return (
    <main>
      <Showcase />
      <section className="benefits" aria-label="Product benefits">
        <div className="wrap">
          {benefits.map(([Icon, title, text]) => (
            <div key={title}>
              <Icon />
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap section featured">
        <div className="heading-row">
          <div>
            <span className="eyebrow">The collection</span>
            <h2>KNX pushbuttons</h2>
          </div>
          <Link className="text-link" href="/products/knx-pushbuttons">
            View all pushbuttons <ArrowRight />
          </Link>
        </div>
        <CardGrid items={products.slice(0, 3)} />
      </section>
      <section className="editorial">
        <div className="wrap split">
          <div
            className="room-photo"
            role="img"
            aria-label="Light-filled apartment with full-height curtains"
          />
          <div>
            <span className="eyebrow">Scenes at home</span>
            <h2>
              One touch for <em>the evening.</em>
            </h2>
            <p>
              Close the curtains, dim the lights and bring the room to your preferred temperature. A
              scene brings those settings together on a single key.
            </p>
            <Link className="text-link" href="/features">
              Explore solutions <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
      <Consultation />
    </main>
  );
}
