/** Every outside source used on the site. Pages cite these by id so the links live in one place. */
export type Source = {
  id: string;
  short: string;
  title: string;
  publisher: string;
  url: string;
  used: string;
};

export const SOURCES = {
  bis: {
    id: "bis",
    short: "BIS IS 10500:2012",
    title: "IS 10500:2012 Drinking Water Specification (second revision)",
    publisher: "Bureau of Indian Standards",
    url: "https://consumerhelpline.gov.in/public/assets/docs/bis/IS10500-2012.pdf",
    used:
      "Acceptable and permissible limits for pH, TDS, total hardness, chloride, iron and total alkalinity. The six limits on this site were checked against this text.",
  },
  who: {
    id: "who",
    short: "WHO drinking-water guidelines",
    title: "Guidelines for drinking-water quality: fourth edition incorporating the first and second addenda",
    publisher: "World Health Organization",
    url: "https://www.who.int/publications/i/item/9789240045064",
    used:
      "Secondary reference. Used to say whether a parameter has a health-based guideline value and what is known about taste and appearance.",
  },
  jjm: {
    id: "jjm",
    short: "Jal Jeevan Mission testing framework",
    title: "Drinking water quality testing, monitoring and surveillance framework and guidelines",
    publisher: "Ministry of Jal Shakti, Department of Drinking Water and Sanitation, Jal Jeevan Mission",
    url: "https://static.pib.gov.in/WriteReadData/userfiles/Final%20draft%20main%20WQ%20document%2015%20Feb%202021.pdf",
    used:
      "How drinking water is tested in India: field test kits for screening, and laboratory testing against IS 10500:2012.",
  },
  nabl: {
    id: "nabl",
    short: "NABL laboratory search",
    title: "Government Drinking Water Testing Laboratory Accreditation Program (G-LAP) and laboratory search",
    publisher: "National Accreditation Board for Testing and Calibration Laboratories",
    url: "https://nabl-india.org/?p=732",
    used: "Where to find accredited laboratories for a confirmation test.",
  },
  standardMethods: {
    id: "standardMethods",
    short: "Standard Methods (APHA)",
    title: "Standard Methods for the Examination of Water and Wastewater, calcium carbonate saturation",
    publisher: "American Public Health Association, American Water Works Association, Water Environment Federation",
    url: "https://www.standardmethods.org/doi/10.2105/SMWW.2882.024",
    used:
      "Reference for how calcium carbonate saturation indices are used to judge scale-forming and scale-dissolving tendencies.",
  },
  cgwb: {
    id: "cgwb",
    short: "CGWB",
    title: "Central Ground Water Board, Ministry of Jal Shakti",
    publisher: "Central Ground Water Board",
    url: "https://cgwb.gov.in",
    used: "Background on groundwater quality and the natural and human causes of high salinity, hardness and iron in India.",
  },
  cpcb: {
    id: "cpcb",
    short: "CPCB",
    title: "Central Pollution Control Board, water quality monitoring",
    publisher: "Central Pollution Control Board",
    url: "https://cpcb.nic.in",
    used: "Background on surface water and groundwater quality monitoring in India.",
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;
export const SOURCE_LIST: Source[] = Object.values(SOURCES);
