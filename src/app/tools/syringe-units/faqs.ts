/**
 * Question-and-answer copy shared by the visible reference sections and the
 * FAQPage schema on /tools/syringe-units. Search Console shows this page
 * receiving "how many units is X mL" style queries, so each heading is the
 * question as people phrase it and each answer is a self-contained sentence.
 * These are scale conversions only, never a dose or a device selection.
 */
export const SYRINGE_UNIT_FAQS = [
  {
    q: "How many units are in 1 mL on a U-100 syringe?",
    a: "On a U-100 scale, 1 mL equals 100 scale units. Half a milliliter equals 50 units, and 0.1 mL equals 10. Capacity and graduation spacing vary by device.",
  },
  {
    q: "How many units is 2 mL of BAC water?",
    a: "On the U-100 scale, 2 mL corresponds to 200 units. That number describes volume only. It exceeds the capacity of a 1 mL device and says nothing about a product’s mass or potency.",
  },
  {
    q: "How many U-100 units are in 0.5 mL?",
    a: "0.5 mL × 100 = 50 units. Going back, 50 ÷ 100 = 0.5 mL. In the same way, 0.25 mL is 25 units and 0.1 mL is 10 units.",
  },
  {
    q: "Can you convert mg directly to syringe units?",
    a: "Milligrams measure mass. The U-100 scale represents volume. A mass alone cannot determine a volume. You also need the concentration in mg/mL. International units (IU) of biological activity are a separate quantity.",
  },
] as const;
