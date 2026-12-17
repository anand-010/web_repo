"use client";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { categories } from "@/data/navigation";

const pages = [
  ["Solutions", "/features"],
  ["About Us", "/about-us"],
  ["Downloads", "/downloads"],
];

export default function Navbar() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const [menu, setMenu] = useState(false);
  const [products, setProducts] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setMenu(false);
    setProducts(false);
  }
  useEffect(() => {
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (products) {
        trigger.current?.focus();
        setProducts(false);
      } else if (menu) {
        toggle.current?.focus();
        close();
      }
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [menu, products]);
  return (
    <header className="masthead" ref={header}>
      <div className="wrap mast-inner">
        <Link href="/" className="brand" onClick={close} aria-label="Hom Controls home" />
        <button
          className="menu-toggle"
          ref={toggle}
          onClick={() => {
            setMenu(!menu);
            setProducts(false);
          }}
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          aria-controls="main-nav"
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" aria-label="Main" className={menu ? "open" : ""}>
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={close}>
            Home
          </Link>
          <div
            className="product-menu"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setProducts(false);
            }}
          >
            <button
              ref={trigger}
              aria-expanded={products}
              aria-controls="product-links"
              className={pathname.startsWith("/products") ? "current" : ""}
              onClick={() => setProducts(!products)}
            >
              Products <ChevronDown size={15} />
            </button>
            <div id="product-links" hidden={!products}>
              <Link href="/products" onClick={close}>
                All Products
              </Link>
              {categories.map((c) => (
                <Link key={c.slug} href={"/products/" + c.slug} onClick={close}>
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          {pages.map(([name, path]) => (
            <Link
              key={path}
              aria-current={pathname === path ? "page" : undefined}
              href={path}
              onClick={close}
            >
              {name}
            </Link>
          ))}
        </nav>
        <Link href="/contact-us" onClick={close} className="contact-link">
          Contact Us <ArrowUpRight size={17} />
        </Link>
      </div>
    </header>
  );
}
