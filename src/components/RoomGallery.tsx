"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Expand, X } from "lucide-react";
import { finishes, initialFinish } from "@/data/finishes";
import rooms from "@/data/rooms.json";
import styles from "./RoomGallery.module.css";

type Model = { name: string; slug: string };
type Finish = (typeof finishes)[number];
type Selection = { finish: Finish; select: (finish: Finish) => void };

export function FinishSwatches({ finish, select, inRoom = false }: Selection & { inRoom?: boolean }) {
  return (
    <div
      className="swatches"
      role="group"
      aria-label={inRoom ? "Room preview finish" : "Faceplate finish"}
    >
      {finishes.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => select(f)}
          aria-label={inRoom ? "Preview " + f.name : f.name}
          aria-pressed={finish.id === f.id}
          title={f.name}
        >
          <span style={{ backgroundColor: f.color }} />
        </button>
      ))}
    </div>
  );
}

export function RoomGallery({
  model,
  finish,
  select,
  children,
}: Selection & { model: Model; children?: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const swipe = useRef([0, 0]);
  const step = (direction: number) => setIndex((i) => (i + direction + rooms.length) % rooms.length);
  const images = rooms.map((room) => ({
    ...room,
    path: "/assets/installations/" + model.slug + "-" + finish.id + "-" + room.id + ".webp",
    alt:
      model.name +
      " in " +
      finish.name +
      " on " +
      room.material.toLowerCase() +
      " — " +
      room.name.toLowerCase() +
      " visualisation",
  }));
  const current = images[index];
  return (
    <section className={styles.gallery} id="rooms" aria-label="Installation previews">
      <div className={styles.header}>
        {children ?? (
          <div>
            <span className="eyebrow">Installation previews</span>
            <h2>
              {model.name} <em>in place</em>
            </h2>
          </div>
        )}
        <div className={styles.options}>
          <span aria-live="polite">{finish.name}</span>
          <FinishSwatches finish={finish} select={select} inRoom />
        </div>
      </div>
      <div className={styles.grid}>
        {images.map((room, i) => (
          <button
            type="button"
            key={room.id}
            className={styles.tile}
            onClick={() => {
              setIndex(i);
              viewer.current?.showModal();
            }}
            aria-label={"Enlarge " + room.alt}
            aria-haspopup="dialog"
          >
            <Image width={1536} height={1024} src={room.path} alt={room.alt} />
            <span className={styles.caption}>
              <span>{room.name}</span>
              <span>{room.material}</span>
              <Expand size={19} />
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={viewer}
        className={styles.viewer}
        aria-label="Room preview"
        onClick={(e) => {
          if (e.target === e.currentTarget) viewer.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        <div className={styles.toolbar}>
          <span>
            {model.name} · {finish.name}
          </span>
          <a href={current.path} download aria-label="Download room image" title="Download room image">
            <Download size={21} />
          </a>
          <button type="button" onClick={() => viewer.current?.close()} aria-label="Close preview">
            <X />
          </button>
        </div>
        <Image
          width={1536}
          height={1024}
          alt={current.alt}
          src={current.path}
          onTouchStart={(e) => {
            swipe.current = [e.touches[0].clientX, e.touches[0].clientY];
          }}
          onTouchEnd={(e) => {
            const dx = swipe.current[0] - e.changedTouches[0].clientX;
            const dy = swipe.current[1] - e.changedTouches[0].clientY;
            if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) step(Math.sign(dx));
          }}
        />
        <div className={styles.toolbar}>
          <button type="button" aria-label="Previous room" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <span aria-live="polite">
            {current.name} · {index + 1} / {rooms.length}
          </span>
          <button type="button" aria-label="Next room" onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </section>
  );
}

export function RoomStudio({ models }: { models: Model[] }) {
  const [model, setModel] = useState(models[0]);
  const [finish, select] = useState(initialFinish(model.slug));
  return (
    <RoomGallery model={model} finish={finish} select={select}>
      <div className={styles.models}>
        <select
          aria-label="Switch model"
          value={model.slug}
          onChange={(e) => setModel(models[e.target.selectedIndex])}
        >
          {models.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>
        <Link className="text-link" href={"/" + model.slug}>
          View product <ArrowUpRight />
        </Link>
      </div>
    </RoomGallery>
  );
}
