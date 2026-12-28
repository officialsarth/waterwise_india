import type { SourceId } from "./sources";

export type ParameterGuide = {
  key: "ph" | "tds" | "total_hardness" | "iron" | "chloride" | "alkalinity";
  name: string;
  unit: string;
  bis: string;
  who: string;
  health: string;
  taste: string;
  skin: string;
  hair: string;
  appliances: string;
  next: string;
  sources: SourceId[];
};

/** Plain language guidance per parameter. The limits match shared/limits.json and the
 * reference_data table. Wording avoids diagnosis: it describes what a reading can mean. */
export const PARAMETER_GUIDES: ParameterGuide[] = [
  {
    key: "ph",
    name: "pH",
    unit: "pH units",
    bis: "Acceptable 6.5 to 8.5. No relaxation is allowed in the absence of an alternate source.",
    who: "No health-based guideline value. WHO notes that pH matters for disinfection and for corrosion, and that the best range depends on the water and the pipe materials.",
    health:
      "pH within the acceptable range is not a direct health concern. A low pH makes water more able to dissolve metals from pipes and fittings, so lead, copper or iron can rise at the tap.",
    taste: "Low pH can taste sour or metallic. High pH can taste soapy or bitter.",
    skin: "Water well above 8.5 can feel slippery and may dry sensitive skin. Strongly acidic water can sting.",
    hair: "High pH water can leave hair feeling rough or dull. This varies from person to person.",
    appliances:
      "Low pH speeds up corrosion of metal pipes and heating elements. High pH, together with hardness, favours scale. The scaling index on this site uses pH directly.",
    next:
      "If pH is outside 6.5 to 8.5, repeat the test, then confirm at an NABL accredited laboratory. Ask the laboratory about metals if pH is low and your pipes are old.",
    sources: ["bis", "who"],
  },
  {
    key: "tds",
    name: "Total dissolved solids (TDS)",
    unit: "mg/L",
    bis: "Acceptable 500. Permissible 2000 where no alternate source is available.",
    who: "No health-based guideline value. WHO describes water with very high TDS as increasingly unpalatable and notes that very low TDS water can taste flat.",
    health:
      "TDS measures the total of dissolved salts and minerals. It does not say which ones are present, so a low TDS reading does not prove the water is safe, and a high one does not name the cause. Salts can include sodium, which matters for infants, people with kidney disease and people on low-sodium diets.",
    taste: "Above about 500 mg/L many people notice a salty, bitter or flat mineral taste.",
    skin: "Higher TDS water often goes with hardness, which can leave skin feeling dry or tight after washing.",
    hair: "Salts and minerals can leave residue, so hair may feel stiff.",
    appliances:
      "High TDS raises scale risk and corrosion risk. In RO systems, high TDS water lowers the volume of treated water per litre of feed and shortens membrane life.",
    next:
      "Above 500 mg/L, consider RO for drinking and cooking water, and ask a laboratory which salts make up the TDS. Above 2000 mg/L, use another source for drinking if you can.",
    sources: ["bis", "who"],
  },
  {
    key: "total_hardness",
    name: "Total hardness (as CaCO3)",
    unit: "mg/L as CaCO3",
    bis: "Acceptable 200. Permissible 600 where no alternate source is available.",
    who: "No health-based guideline value. WHO notes that hardness above about 200 mg/L can cause scale, and that very soft water can be corrosive.",
    health:
      "Hardness from calcium and magnesium is not a direct health concern at the levels found in most Indian drinking water. It is mainly a comfort and appliance issue.",
    taste: "Hard water can taste chalky. Many people cannot tell the difference.",
    skin: "Hard water reacts with soap and leaves a film, so skin can feel dry or tight after a wash. Some people with eczema report more irritation.",
    hair: "Hair can feel dull and tangled because soap residue stays behind.",
    appliances:
      "Hard water drives scale in kettles, geysers, pipes and washing machines, and it makes detergents less effective. See the descaling and detergent sections of your results.",
    next:
      "Above 200 mg/L, plan regular descaling and adjust detergent dose. If you want soft water for bathing and laundry, an ion exchange softener works. Do not use softened water for drinking if anyone at home must limit sodium.",
    sources: ["bis", "who"],
  },
  {
    key: "iron",
    name: "Iron",
    unit: "mg/L",
    bis: "Acceptable 0.3. No relaxation is allowed in the absence of an alternate source. The total of manganese and iron must not exceed 0.3 mg/L.",
    who: "No health-based guideline value. WHO notes that iron above about 0.3 mg/L can stain laundry and fittings and affect taste and appearance.",
    health:
      "Iron at the levels seen in household water is mainly an acceptability problem. Iron can also support iron bacteria, which cause slime, odour and blocked pipes.",
    taste: "A metallic or inky taste. Tea, coffee and rice can turn dark or look dull.",
    skin: "Iron can leave an orange film on skin and basins. It can irritate very sensitive skin.",
    hair: "Light hair can pick up a yellow or orange tint over time.",
    appliances:
      "Iron stains sinks, tiles and white clothes, clogs aerators and softener resin, and fouls RO membranes. Iron should be removed before an RO unit or softener.",
    next:
      "Above 0.3 mg/L, treat the iron first, with an iron removal filter or aeration followed by filtration, before any RO or softener. Ask the laboratory to test manganese as well, because the standard limits the two together.",
    sources: ["bis", "who"],
  },
  {
    key: "chloride",
    name: "Chloride",
    unit: "mg/L",
    bis: "Acceptable 250. Permissible 1000 where no alternate source is available.",
    who: "No health-based guideline value. WHO gives a taste threshold around 250 mg/L and notes that high chloride increases the corrosion of metals in the distribution system.",
    health:
      "Chloride is not a direct health concern at the levels found in drinking water. A high reading can point to salty groundwater, sewage influence or coastal intrusion, so it is worth a closer look at the source.",
    taste: "A salty taste, noticeable above about 250 mg/L.",
    skin: "High chloride water can feel harsh on dry or sensitive skin.",
    hair: "No specific effect is known beyond the general effect of salty or hard water.",
    appliances:
      "Chloride speeds up pitting corrosion in steel and copper. It attacks geyser tanks and heating elements, especially at high temperature.",
    next:
      "Above 250 mg/L, use RO water for drinking. Check geyser anode and tank condition more often. Above 1000 mg/L, avoid it as a drinking source if you can.",
    sources: ["bis", "who"],
  },
  {
    key: "alkalinity",
    name: "Total alkalinity (as CaCO3)",
    unit: "mg/L as CaCO3",
    bis: "Acceptable 200. Permissible 600 where no alternate source is available.",
    who: "No health-based guideline value.",
    health:
      "Alkalinity is the water's ability to resist a fall in pH. It is not a direct health concern. High alkalinity with hardness points to carbonate scale.",
    taste: "High alkalinity can give water a flat, slightly bitter taste.",
    skin: "No specific effect beyond the water's pH and hardness.",
    hair: "No specific effect beyond the water's pH and hardness.",
    appliances:
      "Alkalinity feeds the scaling index directly. Higher alkalinity at the same pH and hardness means more scale, and it hardens quickly when water is heated.",
    next:
      "Above 200 mg/L, expect scale in heaters and kettles. RO lowers alkalinity. A softener does not remove alkalinity, so scale can still form from some other dissolved salts.",
    sources: ["bis"],
  },
];

/** Extra care groups. Shown on the health page and wherever advice mentions sodium or salts. */
export const CARE_GROUPS: { title: string; text: string }[] = [
  {
    title: "Infants and formula feeding",
    text: "Ask a paediatrician before using any treated, softened or high-TDS water for infant formula. Water for infants should be safe in every parameter, not only the six tested here, and microbiological safety matters as much as chemistry.",
  },
  {
    title: "Kidney conditions",
    text: "People with kidney disease are often told to limit sodium, potassium and fluid. Ask the treating doctor before choosing a water treatment, and before drinking softened water.",
  },
  {
    title: "Low-sodium diets",
    text: "An ion exchange softener swaps calcium and magnesium for sodium. This site estimates about 0.46 mg of sodium added per 1 mg/L of hardness removed. Keep a separate unsoftened tap for drinking and cooking if sodium matters to you.",
  },
];
