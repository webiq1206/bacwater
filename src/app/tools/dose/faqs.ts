/** Shared visible answers and FAQ schema. Examples are arithmetic, not instructions. */
export const DOSE_FAQS = [
  {
    q: "How do I convert mcg to mL using concentration?",
    a: "Convert mcg to mg by dividing by 1,000, then divide that mg amount by the known mg/mL concentration. As an arithmetic example, 100 mcg is 0.1 mg. At 5 mg/mL, 0.1 divided by 5 is 0.02 mL, which is 2 U-100 units. This is an arithmetic example only, not a dosing recommendation.",
  },
  {
    q: "How do I convert mg to mL?",
    a: "Divide the mg amount by the known mg/mL concentration. As an arithmetic example, 10 mg at 5 mg/mL is 10 divided by 5, which is 2 mL, or 200 U-100 units. This is an arithmetic example only, not a dosing recommendation.",
  },
  {
    q: "Why is concentration required before converting mcg to mL?",
    a: "mcg and mg measure mass. mL measures volume. Without a known mg/mL concentration, the same mass can occupy different volumes, so mcg cannot be converted to mL. Concentration is the value that connects mass to volume.",
  },
] as const;
