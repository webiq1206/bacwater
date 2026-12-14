import { useId, type CSSProperties } from "react";
import type { SupplierProduct } from "@/lib/partners/supplier-catalog";
import styles from "./product-artwork.module.css";

// Approximate label swatches from the US catalog. Key by stable product ID,
// since search, filters and the featured carousel all order products differently.
const swatches: Record<string, string> = {
  "amino-h2o": "#ffc2cf", "glp-1": "#eb464e", "glp-2": "#579be9", "glp-3": "#dcd8f5",
  "bpc-157": "#e0edd8", "ghk-cu": "#d4e9ef", "tb-500": "#a3c7e9", tesamorlin: "#f1efb9",
  "mots-c": "#d1cde9", "nad-plus": "#f2cec6", "cjc-ipa-no-dac": "#c9dfd9", kpv: "#e5f4e7",
  klow: "#e4ece9", semax: "#e3e7f3", glutathione: "#dae6ef", "melanotan-ii": "#f4e7be",
  glow: "#dec5c2", selank: "#e5e1ef", "melanotan-i": "#f1dbc7", "igf-1-lr3": "#e6ebf0",
  "5-amino-1mq": "#efe7d4", "wolverine-stack": "#cddbd6", "pt-141": "#f3d8e1",
  cagrilintide: "#eee6df", "aod-9604": "#eee2ce", dsip: "#352337", epithalon: "#e1f1e9",
  ipamorelin: "#e0f0f1", "snap-8": "#f1e1da", "thymosin-alpha-1": "#e7eee9",
  "ghkcu-spray": "#cde6f7", "nad-plus-spray": "#f2d9d3", "semax-spray": "#e5e0f6",
  "selank-spray": "#e9e1ef", "pt-141-spray": "#f3dbe2", "melanotan-ii-spray": "#f6ebd3",
  "ll-37": "#f5daca", cartalax: "#f4b5bd", sermorelin: "#f7c5aa", kisspeptin: "#f1c7d6",
  dihexa: "#f7d1c3", vip: "#f16a70", "ara-290": "#346b57", "dsip-spray": "#603f5d",
  "adalank-spray": "#d8cfed", "adamax-spray": "#cddfef", "bpc-tb-spray": "#e0ebe6",
  "bpc-spray": "#e3ede9", pinealon: "#282baf", "ahk-cu": "#ad31ea",
};

const lightInk = new Set(["glp-1", "glp-2", "dsip", "dsip-spray", "vip", "ara-290", "pinealon", "ahk-cu"]);
// Some supplier names have changed while the destination and BACwater ID stayed the same.
export const partnerLabels: Record<string, string> = {
  "glp-1": "AMP-1 (SM)", "glp-2": "AMP-2 (TR)", "glp-3": "AMP-3 (RT)",
  "amino-h2o": "Amino H2O", "melanotan-i": "MT I", "melanotan-ii": "MT II",
};

const shortNames: Record<string, string[]> = {
  "cjc-ipa-no-dac": ["CJC-1295 /", "Ipamorelin", "(No DAC)"],
  "wolverine-stack": ["BPC-157 /", "TB-500"],
  "bpc-tb-spray": ["BPC-157 /", "TB-500"],
  "thymosin-alpha-1": ["Thymosin", "Alpha-1"],
  "melanotan-ii-spray": ["MT II"],
};

export function productTint(id: string) {
  return { "--label-color": swatches[id] ?? "#dce8e3" } as CSSProperties;
}

/** The base glass and pump are shared. The variable label stays sharp at every size. */
export function ProductArtwork({product, compact = false}: {product: SupplierProduct; compact?: boolean}) {
  const shade = useId();
  const { id, kind, name } = product;
  const mist = kind === "spray";
  const lines = shortNames[id] ?? [partnerLabels[id] ?? name.replace(/ spray$/i, "")];
  const width = mist ? 48 : 69;
  const fontSize = Math.min(mist ? 12 : 17, width / (Math.max(...lines.map(s => s.length)) * .72));
  const wrap = mist ? "M42 116q28 7 56 0v74q-28 8-56 0Z" : "M31 86q39 12 78 0v100q-39 12-78 0Z";
  return (
    <div data-product-artwork={id} data-compact={compact} className={styles.artwork}
      role="img" aria-label={name + (mist ? " spray bottle illustration" : " vial illustration")} style={productTint(id)}>
      <svg className={mist ? styles.mist : styles.vial} viewBox="0 0 140 216" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={shade}>
            <stop stopColor="#252435" stopOpacity=".13"/>
            <stop offset=".17" stopColor="white" stopOpacity=".21"/>
            <stop offset=".38" stopColor="white" stopOpacity="0"/>
            <stop offset=".85" stopColor="#1f1b28" stopOpacity=".26"/>
            <stop offset="1" stopColor="#252130" stopOpacity=".12"/>
          </linearGradient>
        </defs>
        {kind === "water" && <g>
          <path d="M34 15q36 12 72 0v13c0 9-72 9-72 0Z" fill="#264ada"/>
          <path d="M34 15q36 12 72 0v13c0 9-72 9-72 0Z" fill={"url(#" + shade + ")"}/>
          <ellipse cx="70" cy="15" rx="36" ry="6.8" fill="#4c75ff"/>
        </g>}
        <path d={wrap} fill="var(--label-color)"/>
        <path d={wrap} fill={"url(#" + shade + ")"}/>
        <g fill={lightInk.has(id) ? "#fff" : "#112747"} textAnchor="middle" fontFamily="Arial, sans-serif">
          <path transform={mist ? "translate(70 132) scale(.52)" : "translate(70 109) scale(.78)"} d="M0-10Q-8 0-8 3a8 8 0 0 0 16 0Q8 0 0-10Z"/>
          {lines.map((line, i) => <text key={line} x="70" y={(mist ? 153 : 141) + (i - (lines.length - 1) / 2) * (fontSize + 2)}
            fontSize={fontSize} fontWeight="700">{line}</text>)}
          <rect x="57" y={mist ? 166 : 163} width="26" height="1.4" rx=".7" opacity=".7"/>
          <text x="70" y="180" fontWeight="bold" fontSize={mist ? 6 : 7} letterSpacing=".6">{mist ? "MIST" : "RESEARCH"}</text>
        </g>
      </svg>
      {!compact && <span className={styles.signature} data-artwork-caption>Illustration</span>}
      {!compact && <span className={styles.name} data-artwork-name>{name}</span>}
    </div>
  );
}
