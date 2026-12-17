import Link from "next/link";
import { ArrowRight } from "lucide-react";
export const metadata = { title: "Insights" };
const articles = [
  [
    "Planning for KNX",
    "Map out each room before the walls are closed. Decide which lights should dim independently and which curtains should move together. The number of circuits determines the actuator channels you need. The scenes you use most often determine the keys you need on the wall.",
    "Browse KNX hardware",
    "/products/knx-hardware",
  ],
  [
    "Upgrading one room",
    "Start with the switches you already use. A wireless module can let you control those lights from an app, while a wall panel keeps the same controls within reach for everyone at home. Ask your installer to check the wiring and the space in the wall box.",
    "Explore wireless controls",
    "/products/wireless",
  ],
  [
    "Looking after your system",
    "Save a copy of the configuration, the product numbers and the finish references once installation is complete. If you later add a room or replace a switch, these records help your installer match the existing controls.",
    "Contact support",
    "/contact-us",
  ],
];
export default function Blogs() {
  return (
    <main className="wrap section narrow">
      <span className="eyebrow">Insights</span>
      <h1>Planning your system</h1>
      <div className="stories single">
        {articles.map(([title, text, label, path]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
            <Link className="text-link" href={path}>
              {label}
              <ArrowRight />
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
