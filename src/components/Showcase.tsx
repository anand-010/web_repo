"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { brochure } from "@/data/navigation";

const slides = [
  {
    slug: "quark",
    name: "Quark Series",
    alt: "Brushed champagne Quark KNX panel with four illuminated lighting icons",
  },
  { slug: "sd-800", name: "SD-800", alt: "Eight backlit keys on the dark brushed SD-800" },
  { slug: "sd-801", name: "SD-801", alt: "Three scene buttons on a champagne SD-801 panel" },
];

export default function Showcase() {
  const [index, setIndex] = useState(0);
  const origin = useRef([0, 0]);
  const slide = slides[index];
  const step = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length);
  return (
    <section
      className="hero"
      aria-label="Featured KNX pushbuttons"
      aria-roledescription="carousel"
      onTouchStart={(e) => {
        origin.current = [e.touches[0].clientX, e.touches[0].clientY];
      }}
      onTouchEnd={(e) => {
        const dx = origin.current[0] - e.changedTouches[0].clientX;
        const dy = origin.current[1] - e.changedTouches[0].clientY;
        if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) step(Math.sign(dx));
      }}
    >
      <div className="wrap hero-body">
        <div className="hero-copy">
          <span className="eyebrow">Premium home automation</span>
          <h1>
            Smart living.
            <br />
            <em>Timeless design.</em>
          </h1>
          <p>
            Control lighting, curtains and climate with KNX and wireless systems designed for your home.
          </p>
          <div className="actions">
            <Link className="button" href="/products">
              Explore Products <ArrowRight size={19} />
            </Link>
            <a className="sub-link" href={brochure} target="_blank" rel="noreferrer">
              <FileText size={18} />
              View Brochure
            </a>
          </div>
        </div>
        <div className="scene">
          <picture key={slide.slug}>
            <source
              media="(max-width: 760px)"
              srcSet={"/assets/showcase/" + slide.slug + "-compact.webp"}
            />
            <Image
              src={"/assets/showcase/" + slide.slug + ".webp"}
              alt={slide.alt}
              width={1774}
              height={887}
              loading="eager"
              fetchPriority="high"
            />
          </picture>
        </div>
        <div className="hero-controls">
          <div className="pager">
            <button className="round" aria-label="Previous product" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <button className="round" aria-label="Next product" onClick={() => step(1)}>
              <ArrowRight />
            </button>
            <span className="count">0{index + 1}</span>
            <span className="track">
              <span style={{ transform: "translateX(" + index * 100 + "%)" }} />
            </span>
            <span className="total">0{slides.length}</span>
          </div>
          <div aria-live="polite">
            <Link className="caption" href={"/" + slide.slug}>
              <span>{slide.name}</span>
              <span>KNX Pushbutton</span>
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
