import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Consultation } from "@/components/Catalog";
export const metadata = { title: "Automation Solutions" };
const spaces = [
  [
    "Homes and villas",
    "Combine lighting, curtains and temperature settings in room scenes. A bedside button can switch off the lights throughout the house.",
  ],
  [
    "Offices and meeting rooms",
    "Set up a presentation key to lower blinds and dim the lights near the screen while keeping the table lit.",
  ],
  [
    "Home cinemas",
    "Use a scene to close the curtains and fade the lights. An IR transmitter can bring compatible equipment into the same control system.",
  ],
  [
    "Hotels",
    "Give guests clearly labelled bedside controls for reading lights, curtains and a single all-off command.",
  ],
];
export default function Features() {
  return (
    <main>
      <section className="wrap section">
        <span className="eyebrow">Automation solutions</span>
        <h1>
          Wired or <em>wireless?</em>
        </h1>
        <div className="stories">
          <article>
            <h2>KNX wired automation</h2>
            <p>
              For new builds and major renovations, plan a dedicated control cable alongside your
              electrical layout. KNX allows switches, sensors and actuators from different manufacturers
              to work together.
            </p>
            <Link className="text-link" href="/products/knx-pushbuttons">
              Explore KNX pushbuttons <ArrowRight />
            </Link>
          </article>
          <article>
            <h2>Tuya wireless automation</h2>
            <p>
              For existing rooms, Wi-Fi and Zigbee devices can add control without a dedicated signal
              cable. Choose wall panels or the Smart Life app to manage compatible devices.
            </p>
            <Link className="text-link" href="/products/wireless">
              Explore wireless products <ArrowRight />
            </Link>
          </article>
        </div>
        <div className="info-list">
          {spaces.map(([name, desc]) => (
            <details key={name}>
              <summary>{name}</summary>
              <p>{desc}</p>
            </details>
          ))}
        </div>
      </section>
      <Consultation />
    </main>
  );
}
