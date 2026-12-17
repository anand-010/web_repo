import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import { categories, panelSpecs } from "@/data/navigation";
import { products } from "@/data/products";
import FinishSelector from "@/components/FinishSelector";

type Props = { params: Promise<{ product: string }> };
export function generateStaticParams() {
  return products.map((p) => ({ product: p.slug }));
}
async function getProduct({ params }: Props) {
  const { product } = await params;
  return products.find((p) => p.slug === product) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const item = await getProduct(props);
  return { title: item.name, description: item.description };
}
export default async function ProductPage(props: Props) {
  const item = await getProduct(props);
  const category = categories.find((c) => c.slug === item.category)!;
  const copy = (
    <>
      <span className="eyebrow">{item.type || category.name}</span>
      <h1>{item.name}</h1>
      <p>{item.description}</p>
    </>
  );
  const priceList = item.category === "knx-pushbuttons" && !item.type;
  return (
    <main className="wrap detail">
      <Link className="back" href={"/products/" + category.slug}>
        <ArrowLeft size={17} />
        {category.name}
      </Link>
      {item.type ? (
        <FinishSelector name={item.name} slug={item.slug}>
          {copy}
        </FinishSelector>
      ) : (
        <div className="product-intro">
          <div className={"product-visual " + (priceList ? "classic" : "device")}>
            <Image width={900} height={700} src={item.image} alt={item.name} loading="eager" />
          </div>
          <div className="product-copy">
            {copy}
            <Link className="button" href={"/contact-us?product=" + encodeURIComponent(item.name)}>
              Enquire now <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      )}
      <section className="specs">
        <div>
          <h2>Technical specifications</h2>
          {(item.type || priceList) && (
            <a
              className="text-link"
              href={
                item.type
                  ? panelSpecs
                  : "/assets/downloads/pricelists/KNX_" +
                    item.name +
                    (item.slug === "photon" ? "" : "_series") +
                    "_pricelist.pdf"
              }
              download
            >
              <Download />
              {item.type ? "Panel specifications" : "Price list"} (PDF)
            </a>
          )}
        </div>
        <div>
          <dl>
            {Object.entries(item.specs).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {Object.entries(item.features ?? {}).map(([name, features]) => (
            <details key={name}>
              <summary>{name}</summary>
              <ul>
                {features?.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
      {item.slug === "sd-801" && (
        <section className="layouts">
          <h2>Key layouts</h2>
          <p>
            One button can control two circuits using its left and right sides. Two and three buttons
            support up to four and six circuits respectively.
          </p>
          <Image
            src="/assets/panels/sd-801-layouts.jpg"
            width={1550}
            height={420}
            alt="SD-801 layouts from left to right — 1K–2K, 2K–4K, 3K–6K and 4K"
          />
        </section>
      )}
      {["sd-801", "sd-800", "quark"].includes(item.slug) && (
        <figure className="installation">
          <Image
            src={"/assets/showcase/" + item.slug + ".webp"}
            width={1774}
            height={887}
            alt={item.name + " on a textured wall"}
          />
          <figcaption>{item.name} · Installation visualisation</figcaption>
        </figure>
      )}
      {item.gallery && (
        <section className="gallery section">
          <h2>Product gallery</h2>
          {item.gallery.map((src, i) => (
            <a key={src} href={src} target="_blank" rel="noreferrer">
              <Image src={src} width={1000} height={660} alt={item.name + " product view " + (i + 1)} />
            </a>
          ))}
        </section>
      )}
    </main>
  );
}
