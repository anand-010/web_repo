"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { FinishSwatches, RoomGallery } from "./RoomGallery";
import { initialFinish, panelImage } from "@/data/finishes";

type Props = { slug: string; name: string; children: React.ReactNode };
export default function FinishSelector({ slug, name, children }: Props) {
  const [finish, select] = useState(initialFinish(slug));
  return (
    <>
      <div className="product-intro">
        <div className="product-visual">
          <div className={"panel " + slug} data-finish={finish.id}>
            <Image
              width={540}
              height={540}
              loading="eager"
              src={panelImage(slug, finish)}
              alt={name + " in " + finish.name}
            />
          </div>
        </div>
        <div className="product-copy">
          {children}
          <div className="finish">
            <div aria-live="polite">
              Finish <span>{finish.name}</span>
            </div>
            <FinishSwatches finish={finish} select={select} />
            <p>
              Silver, champagne and bronze are digital previews. Confirm the colour with a physical
              sample before ordering.
            </p>
          </div>
          <div className="actions">
            <Link
              className="button"
              href={"/contact-us?product=" + encodeURIComponent(name + " — " + finish.name)}
            >
              Enquire about {name} <ArrowUpRight size={18} />
            </Link>
            <a className="text-link" href="#rooms">
              View in a room <ArrowDown />
            </a>
          </div>
        </div>
      </div>
      <RoomGallery model={{ name, slug }} finish={finish} select={select} />
    </>
  );
}
