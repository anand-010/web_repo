export const finishes = [
  { id: "dark", name: "Original dark", color: "#3f4043" },
  { id: "silver", name: "Satin silver", color: "#c2c2c2" },
  { id: "champagne", name: "Pale champagne", color: "#e0c9a5" },
  { id: "bronze", name: "Muted bronze", color: "#8b7160" },
];

export function initialFinish(slug: string) {
  const preferred = slug === "sd-801" ? "champagne" : slug === "sd-ratchet" ? "bronze" : "dark";
  return finishes.find((f) => f.id === preferred) ?? finishes[0];
}

export function panelImage(slug: string, finish = initialFinish(slug)) {
  return "/assets/panels/" + slug + "-" + finish.id + ".jpg";
}
