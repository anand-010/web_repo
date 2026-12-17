import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/navigation";
import { products, type Product } from "@/data/products";

export function Consultation() {
  return (
    <section className="wrap consultation">
      <div>
        <span className="eyebrow">Project consultation</span>
        <h2>Planning a smart home?</h2>
      </div>
      <Link className="button" href="/contact-us">
        Talk to our team <ArrowUpRight size={19} />
      </Link>
    </section>
  );
}

export function CardGrid({ items }: { items: Product[] }) {
  return (
    <div className="cards">
      {items.map((p, i) => (
        <Link key={p.slug} href={"/" + p.slug} className="card">
          <div className={"card-photo " + (p.category === "knx-pushbuttons" ? "" : "device")}>
            {p.type ? (
              <div className={"panel " + p.slug}>
                <Image
                  loading={i < 3 ? "eager" : "lazy"}
                  width={540}
                  height={540}
                  src={p.image}
                  alt={p.name}
                />
              </div>
            ) : (
              <Image
                loading={i < 3 ? "eager" : "lazy"}
                width={600}
                height={460}
                src={p.image}
                alt={p.name}
              />
            )}
          </div>
          <div className="card-body">
            <div>
              <h3>{p.name}</h3>
              <p>{p.type || categories.find((c) => c.slug === p.category)?.name}</p>
            </div>
            <ArrowUpRight />
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function Catalog({ category }: { category?: string }) {
  const selected = categories.find((c) => c.slug === category);
  return (
    <main>
      <div className="wrap section">
        <span className="eyebrow">Product catalogue</span>
        <h1>{selected?.name ?? "All products"}</h1>
        <nav className="filters" aria-label="Product categories">
          <Link href="/products" aria-current={!selected ? "page" : undefined}>
            All Products
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={"/products/" + c.slug}
              aria-current={category === c.slug ? "page" : undefined}
            >
              {c.name}
            </Link>
          ))}
        </nav>
        <CardGrid items={products.filter((p) => !category || p.category === category)} />
      </div>
      <Consultation />
    </main>
  );
}
