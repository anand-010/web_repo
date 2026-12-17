import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Consultation } from "@/components/Catalog";
export const metadata = { title: "About Us" };
export default function AboutUs() {
  return (
    <main>
      <section className="wrap split">
        <div>
          <span className="eyebrow">About Hom Controls</span>
          <h1>
            At home in <em>Bengaluru.</em>
          </h1>
          <p>
            For more than a decade, we’ve worked with homeowners, architects and installers across India
            to bring lighting, shading and climate control together.
          </p>
          <p>
            We manufacture wired and wireless controls and help plan the details, from the placement of a
            bedside switch to the words engraved on each key.
          </p>
          <Link className="text-link" href="/features">
            Our solutions <ArrowRight />
          </Link>
        </div>
        <div
          className="room-photo"
          role="img"
          aria-label="A contemporary living space with daylight filtering through sheer curtains"
        />
      </section>
      <div className="wrap stories">
        <article>
          <h2>Project consultation</h2>
          <p>
            Bring us your floor plan and a list of the lights, curtains and climate equipment in each
            room. We’ll help choose the platform, hardware and finish.
          </p>
        </article>
        <article>
          <h2>After installation</h2>
          <p>
            We offer a five-year warranty and ten years of product support, including repair and
            replacement assistance. Contact us for coverage on a specific model.
          </p>
        </article>
      </div>
      <Consultation />
    </main>
  );
}
