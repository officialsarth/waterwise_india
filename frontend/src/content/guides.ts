import type { SourceId } from "./sources";

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  ordered?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  summary: string;
  sources: SourceId[];
  sections: GuideSection[];
};

export const GUIDES: Guide[] = [
  {
    slug: "hardness",
    title: "Water hardness",
    summary: "What hardness is, how it is measured, and what it does to skin, laundry and appliances.",
    sources: ["bis", "who"],
    sections: [
      {
        heading: "What hardness is",
        paragraphs: [
          "Hardness is the amount of dissolved calcium and magnesium in water. Labs and test kits report it as the equivalent amount of calcium carbonate (CaCO3) in mg/L, so different waters can be compared on one scale.",
          "Total hardness is calcium hardness plus magnesium hardness. The scaling index on this site needs calcium hardness. If you only know total hardness, the tool assumes that calcium is 70 percent of it and says so in the results. Enter a measured calcium value when you have one.",
        ],
      },
      {
        heading: "How the tool classes it",
        paragraphs: [
          "BIS IS 10500:2012 sets an acceptable limit of 200 mg/L and a permissible limit of 600 mg/L for drinking water. For laundry, the tool uses four classes that are widely used in the detergent industry.",
        ],
        list: [
          "Soft: up to 60 mg/L",
          "Moderately hard: 61 to 120 mg/L",
          "Hard: 121 to 180 mg/L",
          "Very hard: above 180 mg/L",
        ],
      },
      {
        heading: "What hard water does",
        list: [
          "It forms a film with soap, so skin can feel dry and hair dull after washing.",
          "It leaves white scale in kettles, geysers, taps and pipes, which wastes energy and shortens appliance life.",
          "It makes detergent less effective, so clothes can feel stiff.",
          "At the levels common in Indian water it is mainly a comfort and appliance issue, not a direct health concern.",
        ],
      },
      {
        heading: "What you can do",
        paragraphs: [
          "Descale appliances on a schedule that matches your water, adjust detergent dose, and consider a softener for bathing and laundry. A softener adds sodium, so keep an unsoftened tap for drinking if anyone at home limits sodium. See the RO versus softener guide.",
        ],
      },
    ],
  },
  {
    slug: "lsi",
    title: "The Langelier Saturation Index",
    summary: "How the index is calculated and how to read it for a tap, a geyser and a kettle.",
    sources: ["standardMethods", "who"],
    sections: [
      {
        heading: "What the index tells you",
        paragraphs: [
          "The Langelier Saturation Index (LSI) compares the actual pH of water with the pH at which it would be exactly saturated with calcium carbonate (pHs). A positive LSI means the water tends to deposit scale. A negative LSI means it tends to dissolve calcium carbonate and can be corrosive. Near zero is balanced. The tool treats -0.5 to 0.5 as near balance.",
          "Standard Methods describes saturation indices as common tools for judging whether water will form or dissolve scale.",
        ],
      },
      {
        heading: "The calculation",
        paragraphs: [
          "LSI = pH minus pHs. The tool calculates pHs from TDS, temperature, calcium hardness and alkalinity with the widely used approximation shown on the Methodology page.",
        ],
      },
      {
        heading: "Why three temperatures",
        paragraphs: [
          "Calcium carbonate dissolves less as water gets hotter, so the same water scales more in a geyser and much more in a kettle. The tool reports the LSI at 25 degrees C for the tap, 60 degrees C for a geyser and 100 degrees C for a kettle.",
        ],
      },
      {
        heading: "How to read it",
        list: [
          "Below -2: severely corrosive tendency",
          "-2 to -0.5: corrosive tendency",
          "-0.5 to 0.5: near balance",
          "0.5 to 2: scale-forming tendency",
          "Above 2: strongly scale-forming tendency",
        ],
      },
      {
        heading: "Limits of the index",
        paragraphs: [
          "The index is a tendency, not a measurement of how much scale will form. It assumes dissolved solids behave like an average water. Outside the pH, TDS, calcium and alkalinity ranges the tool was built for, it adds a warning. The Ryznar index (2 times pHs minus pH) is shown beside it as a second view of the same tendency.",
        ],
      },
    ],
  },
  {
    slug: "scaling",
    title: "Scaling in kettles and geysers",
    summary: "How the scaling tendency turns into a descaling interval, and how to descale safely.",
    sources: ["standardMethods"],
    sections: [
      {
        heading: "Why scale builds up",
        paragraphs: [
          "Heating water drives calcium carbonate out of solution onto the hottest surface, which is the heating element. A thin layer insulates the element, so the appliance uses more power and runs hotter.",
        ],
      },
      {
        heading: "How the tool sets an interval",
        paragraphs: [
          "The tool takes the LSI at the appliance's temperature and looks it up in a band table. The bands are rough household estimates set by this site. They are not from a standard or from an appliance maker.",
        ],
        list: [
          "Kettle, LSI below 0: every 180 to 365 days",
          "Kettle, LSI 0 to 0.5: every 60 to 120 days",
          "Kettle, LSI 0.5 to 1: every 30 to 60 days",
          "Kettle, LSI 1 to 2: every 14 to 30 days",
          "Kettle, LSI 2 or more: every 7 to 14 days",
          "Geyser, LSI below 0: every 12 to 24 months",
          "Geyser, LSI 0 to 0.5: every 9 to 12 months",
          "Geyser, LSI 0.5 to 1: every 6 to 9 months",
          "Geyser, LSI 1 to 2: every 3 to 6 months",
          "Geyser, LSI 2 or more: every 2 to 3 months",
        ],
      },
      {
        heading: "Descaling safely",
        ordered: [
          "Unplug the appliance and let it cool. For a geyser, switch off the power and the water supply first.",
          "Use the descaler or the method in the maker's manual. Do not mix cleaning products.",
          "Rinse well and boil and discard one kettle of fresh water before drinking from it.",
          "Have a technician service a geyser. Check the anode rod and the tank, which also matters if chloride is high.",
        ],
      },
      {
        heading: "When to ignore the table",
        paragraphs: [
          "If you see scale sooner than the table says, descale sooner. Your appliance's manual always comes first.",
        ],
      },
    ],
  },
  {
    slug: "ro-vs-softener",
    title: "RO versus a water softener",
    summary: "What each one removes, what each one adds, and when you need both.",
    sources: ["bis", "who"],
    sections: [
      {
        heading: "They solve different problems",
        paragraphs: [
          "Reverse osmosis (RO) pushes water through a membrane and removes most dissolved salts, including TDS, chloride and hardness. An ion exchange softener swaps calcium and magnesium for sodium. It lowers hardness only. It does not lower TDS, and it can slightly raise it.",
        ],
      },
      {
        heading: "How the tool decides",
        list: [
          "Iron above 0.3 mg/L: treat the iron first, before an RO or softener.",
          "TDS above 500 mg/L or chloride above 250 mg/L: RO for drinking and cooking water.",
          "Total hardness above 180 mg/L: a softener for bathing, laundry and appliances.",
          "Both when the RO and the softener are each triggered. Neither otherwise.",
        ],
      },
      {
        heading: "Sodium from softening",
        paragraphs: [
          "Softening replaces each unit of hardness with sodium. As a rough figure, fully softening water adds about 0.46 mg of sodium per 1 mg/L of hardness removed. Water at 200 mg/L hardness would gain about 92 mg/L of sodium. WHO gives a taste threshold for sodium of about 200 mg/L.",
          "People on a low-sodium diet, people with kidney disease and parents preparing infant formula should ask a doctor before using softened water, and should drink and cook with unsoftened or RO water.",
        ],
      },
      {
        heading: "Low TDS water",
        paragraphs: [
          "If the tool sees very low TDS, it warns that RO may leave water tasting flat and removes minerals you may not need to remove. Choose a unit with a TDS controller or skip RO.",
        ],
      },
      {
        heading: "RO waste water",
        paragraphs: [
          "RO units reject part of the feed water. The more TDS in the feed, the more is rejected. Use the reject water for floor cleaning, plants that tolerate salts, or flushing.",
        ],
      },
    ],
  },
  {
    slug: "iron",
    title: "Iron in water",
    summary: "Why iron stains and tastes, and why it has to be removed before an RO or softener.",
    sources: ["bis", "who"],
    sections: [
      {
        heading: "The limit",
        paragraphs: [
          "BIS IS 10500:2012 sets an acceptable limit of 0.3 mg/L for iron and allows no relaxation in the absence of an alternate source. It also says that manganese and iron together must not exceed 0.3 mg/L. WHO sets no health-based value and notes that iron above about 0.3 mg/L affects taste, appearance and laundry.",
        ],
      },
      {
        heading: "Signs at home",
        list: [
          "Orange or brown stains on basins, tiles and white clothes",
          "Metallic taste, and dark tea or rice",
          "Water that runs clear and turns orange after standing, which points to dissolved iron",
          "Reddish slime in cisterns, which can point to iron bacteria",
        ],
      },
      {
        heading: "What to do",
        ordered: [
          "Test iron and manganese at an NABL accredited laboratory.",
          "Pick the treatment by the form of the iron. Dissolved iron is usually handled by aeration and filtration, or by a dedicated iron removal filter.",
          "Fit iron removal before any RO unit or softener, because iron fouls membranes and softener resin.",
          "Do not treat chronic iron levels with chlorine alone without advice, because it can turn dissolved iron into particles that pass through.",
        ],
      },
    ],
  },
  {
    slug: "chloride",
    title: "Chloride and corrosion",
    summary: "What high chloride means for taste, for the source, and for geysers and pipes.",
    sources: ["bis", "who"],
    sections: [
      {
        heading: "The limit",
        paragraphs: [
          "BIS IS 10500:2012 sets an acceptable limit of 250 mg/L and a permissible limit of 1000 mg/L where no alternate source is available. WHO sets no health-based value and gives a taste threshold of about 250 mg/L.",
        ],
      },
      {
        heading: "What high chloride suggests",
        paragraphs: [
          "Chloride is found naturally in groundwater. A high or rising reading can point to salty strata, coastal seawater intrusion or contamination from sewage or waste. A lab can tell you more about which applies.",
        ],
      },
      {
        heading: "Corrosion",
        paragraphs: [
          "Chloride makes it harder for metals to form a protective layer, so steel, copper and brass corrode faster. This shows up in geyser tanks, heating elements and plumbing. The tool flags water as having a chloride corrosion risk when chloride is elevated, and a stronger flag above 1000 mg/L.",
        ],
      },
      {
        heading: "What to do",
        list: [
          "Use RO water for drinking when chloride is above 250 mg/L.",
          "Water softeners do not remove chloride.",
          "Check the geyser anode and tank more often, and replace sacrificial anodes on time.",
          "Confirm at a laboratory if the reading is above 1000 mg/L, and look for another drinking source.",
        ],
      },
    ],
  },
  {
    slug: "india-specific-issues",
    title: "Common water issues in India",
    summary: "Why hardness, salinity and iron vary so much from place to place, and what a home test can and cannot show.",
    sources: ["jjm", "cgwb", "cpcb", "nabl", "bis"],
    sections: [
      {
        heading: "Water varies by source and place",
        paragraphs: [
          "Households in India draw on municipal supply, borewells, open wells, tankers and packaged water. Quality can differ between neighbouring streets and change between seasons. A single test describes one sample on one day.",
        ],
      },
      {
        heading: "Issues that this tool covers",
        list: [
          "Hardness, common where groundwater passes through limestone or other calcium and magnesium bearing rock",
          "High TDS and chloride, common in some arid, semi-arid and coastal areas",
          "Iron, common in some groundwater and in older metal pipes",
        ],
      },
      {
        heading: "Issues that this tool cannot test",
        paragraphs: [
          "Some of the most serious drinking water problems cannot be judged from the six parameters here. Bacteria, fluoride, arsenic, nitrate, heavy metals and pesticides need specific tests. The Jal Jeevan Mission framework describes field test kits that screen for several of these at village level, with laboratory confirmation against IS 10500:2012.",
          "If your area is known for any of these from local or state reports, test for them at an NABL accredited laboratory, whatever the six parameters show.",
        ],
      },
      {
        heading: "Taking a good sample",
        ordered: [
          "Use a clean bottle from the laboratory, or a new clean bottle rinsed with the water to be tested.",
          "Let the tap run for a minute or two first, unless the lab tells you otherwise.",
          "Fill the bottle fully, close it, and take it to the laboratory the same day or as instructed.",
          "Write down the date, the source and any treatment already fitted.",
        ],
      },
      {
        heading: "Finding a laboratory",
        paragraphs: [
          "NABL publishes a search of accredited laboratories. Ask which parameters are within the lab's accreditation scope and which method is used.",
        ],
      },
    ],
  },
];

export function findGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
