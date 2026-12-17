import { Download } from "lucide-react";
import { brochure, panelSpecs } from "@/data/navigation";

export const metadata = { title: "Downloads" };
const resources = [
  ["KNX product brochure", brochure],
  ["KNX panel specifications & finishes", panelSpecs],
  ["Photon price list", "/assets/downloads/pricelists/KNX_Photon_pricelist.pdf"],
  ["Quark price list", "/assets/downloads/pricelists/KNX_Quark_series_pricelist.pdf"],
  ["Cubit price list", "/assets/downloads/pricelists/KNX_Cubit_series_pricelist.pdf"],
];
export default function Downloads() {
  return (
    <main className="wrap section narrow">
      <span className="eyebrow">Product resources</span>
      <h1>Downloads</h1>
      <div className="downloads">
        {resources.map(([name, path]) => (
          <a key={name} href={path} download>
            <span>{name}</span>PDF <Download size={19} />
          </a>
        ))}
      </div>
    </main>
  );
}
