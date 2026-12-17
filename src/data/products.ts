import { panelImage } from "./finishes";
import range from "./range.json";

export type Product = {
  slug: string;
  name: string;
  category: string;
  image: string;
  description: string;
  type?: string;
  specs: Record<string, string | undefined>;
  features?: Record<string, string[] | undefined>;
  gallery?: string[];
};

const layouts = [
  {
    name: "SD-801",
    type: "Metal push-button panel",
    description:
      "Large keys recall lighting scenes, dim a circuit or draw the curtains. Specify your own labels for each room.",
    keys: "1K–2K, 2K–4K, 3K–6K, 4K",
    material: "CNC aluminium faceplate with polycarbonate keys. Metal keys available on request.",
    controls: "Switching, dimming, curtains, scene recall and storage",
  },
  {
    name: "SD-800",
    type: "Dual-column keypad",
    description:
      "Two adjoining columns keep paired commands together. Use four or eight keys for individual lights or groups of circuits.",
    keys: "4 or 8 keys",
    material: "Metal faceplate with adjacent key columns",
  },
  {
    name: "SD-Ratchet",
    type: "Metal lever switch",
    description:
      "Projecting levers provide tactile control. Move a lever up, down or sideways to adjust a setting or recall a scene.",
    keys: "1, 2 or 3 levers",
    material: "CNC aluminium faceplate with projecting levers",
    controls: "Directional input, switching, dimming, curtains and scenes",
  },
  {
    name: "SD-A6A",
    type: "Horizontal metal keypad",
    description:
      "Wide horizontal keys pair complementary commands, from opening and closing curtains to switching between lighting scenes.",
    keys: "1K, 2K–4K, 3K–6K, 8K",
    material: "CNC aluminium with horizontal metal keys",
  },
  {
    name: "SD-A6B",
    type: "Framed metal keypad",
    description:
      "A slim frame surrounds horizontal metal keys. Choose up to eight commands and engrave a label for each one.",
    keys: "1K, 2K–4K, 3K–6K, 8K",
    material: "CNC aluminium with framed faceplate and metal keys",
  },
  {
    name: "SD-811",
    type: "Engraved switch panel",
    description:
      "Set into an aluminium faceplate, the laser-engraved keys can carry custom text and icons for lighting, shading and scenes.",
    keys: "1, 2, 3 or 4 keys",
    material: "CNC aluminium faceplate with polycarbonate keys. Metal keys available on request.",
  },
  {
    name: "SD-805",
    type: "Split-column keypad",
    description:
      "A strip of metal separates the two key columns, making it easy to find the right lighting command by touch.",
    keys: "4 or 8 keys",
    material: "Metal faceplate with separated key columns",
  },
];

const panels: Product[] = layouts.map((panel) => {
  const slug = panel.name.toLowerCase();
  const eib = slug === "sd-800" || slug === "sd-805";
  const lever = slug === "sd-ratchet";
  return {
    name: panel.name,
    slug,
    type: panel.type,
    description: panel.description,
    category: "knx-pushbuttons",
    image: panelImage(slug),
    specs: {
      Communication: eib ? "KNX / EIB bus" : "KNX bus",
      "Bus voltage": eib ? "20–30 V DC" : "Low-voltage KNX, range unspecified",
      "Auxiliary supply": eib ? "12–30 V DC (24 V DC supported)" : lever ? "Not specified" : "24 V",
      "Key configurations": panel.keys,
      "Panel dimensions": eib
        ? "Not specified"
        : lever
          ? "Custom size, confirm dimensions before ordering"
          : "86 × 86 mm",
      Construction: panel.material,
      Controls:
        panel.controls ??
        (eib ? "KNX wall switching" : "Proximity sensing, switching, dimming, curtains and scenes"),
      "Surface finish": eib
        ? "Sandblasting or brushing"
        : "Sandblasting, brushing, polishing or oxidation",
      "Custom icons and text": eib
        ? "Custom carving on request, subject to artwork approval"
        : "Custom engraving available with approved artwork",
    },
  };
});

export const products: Product[] = [...panels, ...range];
