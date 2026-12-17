import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RoomStudio } from "@/components/RoomGallery";
import { products } from "@/data/products";
import { Consultation } from "@/components/Catalog";
export const metadata = { title: "Gallery" };
export default function Gallery() {
  const models = products.filter((p) => p.type).map(({ slug, name }) => ({ slug, name }));
  return (
    <main>
      <section className="wrap section">
        <span className="eyebrow">Gallery</span>
        <h1>Finishes in context</h1>
        <p className="intro">
          Choose a switch and finish to compare three rooms. These installation previews are digital
          visualisations. Confirm colours with a physical sample.
        </p>
        <RoomStudio models={models} />
        <h2>Design details</h2>
        {[
          ["quark", "Quark", "Brushed champagne and black"],
          ["sd-800", "SD-800", "Dark metal and warm backlighting"],
          ["sd-801", "SD-801", "Pale champagne on stone"],
        ].map(([slug, name, style]) => (
          <Link href={"/" + slug} key={slug} className="study">
            <Image
              src={"/assets/showcase/" + slug + ".webp"}
              width={1774}
              height={887}
              alt={name + " — " + style}
            />
            <span>
              {name} · {style}
              <ArrowUpRight size={20} />
            </span>
          </Link>
        ))}
      </section>
      <Consultation />
    </main>
  );
}
