// All of the site's text that isn't a publication lives here.
export const person = {
  name: "Miteshkumar Moirangthem",
  me: "Miteshkumar Moirangthem",
  email: "miteshkumar.23chz0012@iitrpr.ac.in",
  address: ["SAB-B204, SAB Building", "Indian Institute of Technology Ropar", "Rupnagar, Punjab 140001, India"],
  links: [
    ["Google Scholar", "https://scholar.google.com/citations?user=6Nt1fYcAAAAJ&hl=en"],
    ["ResearchGate", "https://www.researchgate.net/profile/Miteshkumar-Moirangthem"],
    ["LinkedIn", "https://www.linkedin.com/in/mitesh-moirangthem/"],
    ["NimbusMD", "https://nimbusmd.co.in"],
  ],
  quote: ["Nothing in life is to be feared, it is only to be understood.", "Marie Curie"],
  tools: ["GROMACS", "LAMMPS", "Gaussian 16", "Quantum ESPRESSO", "Multiwfn", "Materials Studio", "Avogadro", "VMD", "OVITO", "Python"],
};

// `system` names a model in src/scene/systems.js. `papers` match the start of titles in research.json.
export const areas = [
  {
    system: "nanoparticle", ground: "#F9DAD3", title: "Metal nanoparticles", tilt: 0.25, amp: 0.8,
    text: "How a particle is made decides its shape, and its shape decides what it does. I pair molecular dynamics with machine learning to connect synthesis, structure and properties.",
    key: [["#F2C21A", "Gold core"], ["#F08A1D", "Sulfur anchor"], ["#37AAA8", "Ligand chain"]],
    papers: ["Integrated Machine Learning", "Organic-Acid-Directed", "Tailoring Patterned", "Facet Selective"],
  },
  {
    system: "coating", ground: "#CBE4F6", title: "Protective surface coatings", tilt: 0.2, amp: 0.35,
    text: "A good coating keeps water, stains and corrosion off a metal surface. I model the molecular layer first, to see how it binds and what it repels, before anyone synthesises it.",
    key: [["#9FB0B8", "Metal"], ["#37AAA8", "Coating chain"], ["#A9DD6B", "Fluorine"], ["#E63B34", "Water droplet"]],
    papers: ["Investigating the Multifunctional"],
  },
  {
    system: "hydrogel", ground: "#FBE39B", title: "Hydrogels", tilt: 0.32, amp: 0.5,
    text: "A hydrogel is a polymer net that holds many times its weight in water. I look at how cross-links and hydration shells control swelling, and how small gelators assemble, take up dyes and sense analytes.",
    key: [["#37AAA8", "Polymer strand"], ["#D9367E", "Cross-link"], ["#E63B34", "Water"]],
    papers: ["Unit-Cell Molecular", "Supramolecular Gels"],
  },
  {
    system: "framework", ground: "#E2D6F7", title: "Atmospheric water harvesting", tilt: 0.42, amp: 0.3,
    text: "Porous frameworks can pull water straight out of the air. I study where the first molecules settle in a pore and how a droplet grows from there, so the material can be designed around it.",
    key: [["#37AAA8", "Framework"], ["#2D4FD6", "Nitrogen"], ["#E63B34", "Water in the pore"]],
    note: ["Best Poster Award, NC-ECFCS-2024", "Ongoing: molecular origin of water nucleation on covalent organic frameworks"],
    papers: [],
  },
  {
    system: "membrane", ground: "#BFE6E1", title: "Drug discovery systems", tilt: 0.24, amp: 0.4,
    text: "Drugs work by fitting into proteins and getting past membranes. I simulate protein–ligand and protein–drug binding, and the lipid nanoparticles that carry mRNA into cells.",
    key: [["#E8637F", "Protein"], ["#F2C21A", "Drug molecule"], ["#F08A1D", "Lipid head"], ["#37AAA8", "Lipid tail"]],
    papers: ["Tailoring the Fusogenic", "Decoding Membrane", "Cholesterol Condensation"],
  },
];

export const projects = [
  ["proj-14", "Molecular origin of water nucleation on covalent organic frameworks"],
  ["proj-9", "Unlocking the behaviour of molecular machines"],
  ["proj-10", "Elucidating the behaviour of ligand-coated nanoparticles on Janus surfaces"],
  ["proj-12", "Tailoring lipid nanoparticles for RNA delivery"],
  ["proj-6", "Decoding water dynamics in polymeric gels"],
  ["proj-11", "How metal nanoflowers are formed"],
  ["proj-5", "Understanding supramolecular gelation"],
  ["proj-8", "Decoding microwave-assisted COF synthesis"],
  ["proj-3", "MD calculations for protein–drug interaction"],
  ["proj-4", "MD calculations for protein–ligand interaction"],
  ["proj-1", "DFT calculations for activated carbon"],
  ["proj-2", "DFT calculations for organic composite"],
];

// Oldest first, so the path reads as a journey.
export const path = [
  {
    year: "2020", title: "A first degree in chemistry",
    items: [["Education", "BSc in Chemistry, Nagaland University"], ["Award", "Gold Medal, top of the class"]],
    photos: [],
  },
  {
    year: "2022", title: "Two gold medals at Manipur University",
    items: [["Education", "MSc in Chemistry, Manipur University"], ["Award", "Gold Medal, top of the class"], ["Award", "Governor's Gold Medal"]],
    photos: [],
  },
  {
    year: "2023", title: "From the classroom to IIT Ropar",
    items: [
      ["Role", "Chemistry Tutor, All Manipur Students Union (2021–2023)"],
      ["Role", "Chemistry Teacher, Northfield School, Nagaland (February–June)"],
      ["Education", "Joined the PhD programme in Chemical Engineering in July as a DST-INSPIRE Senior Research Fellow, working with Dr. Santosh Kumar Meena"],
    ],
    photos: [],
  },
  {
    year: "2024", title: "First award as a doctoral scholar",
    items: [
      ["Award", "Best Poster Award, NC-ECFCS-2024, Manipur University, on nanomaterials for atmospheric water harvesting"],
      ["Training", "Hands-on DFT computation with Gaussian, Centre for Advanced Computational Research, Delhi"],
      ["Role", "Research Ambassador, Springer Nature (2024–2026)"],
      ["Role", "Campus Ambassador, Asian Paints (2024–2026)"],
    ],
    photos: [["event-9", "Mitesh at NC-ECFCS-2024, Manipur University"], ["event-3", "Mitesh with the Best Poster certificate, Manipur University"]],
  },
  {
    year: "2025", title: "Workshops, a semi-final and a hockey stick",
    items: [
      ["Award", "Semi-finalist, Asian Paints Alchemy Conclave 2025, on PFOTS as a smart coating material"],
      ["Training", "Two-day workshop on DEM simulation of granular materials (ANRF-sponsored)"],
      ["Sport", "Hockey team, Inter IIT Sports Championship 2025, IIT Hyderabad"],
      ["Sport", "Won the IYSC and the Intra Ropar Cricket Championship at IIT Ropar"],
    ],
    photos: [["event-11", "Mitesh and a teammate at the Asian Paints Alchemy Conclave 2025"], ["event-6", "Mitesh with the Inter IIT hockey trophy"], ["event-4", "The hockey team in a match"], ["event-8", "Mitesh with the Intra Ropar Cricket Championship trophy"], ["event-5", "Mitesh in the hockey team jersey"]],
  },
  {
    year: "2026", title: "Taking the coating work on stage",
    items: [
      ["Award", "Best Oral Presentation, ICCMR-2026, Nagaland University, for multifunctional coating design on metal surfaces"],
      ["Award", "Semi-finalist, Asian Paints Alchemy Conclave 2026, with the same coating research"],
      ["Talk", "Contributory lecture on how polymeric hydrogels form, ICMST 2026, IIST Kerala (19–22 November)"],
      ["Role", "Director & CEO of NimbusMD Private Limited, from November"],
      ["Education", "Holding a 9.25 CGPA in the PhD programme"],
    ],
    photos: [["event-2", "Mitesh holding the Best Oral Presentation certificates at ICCMR-2026"], ["icmst-2", "Mitesh on the IIST campus during ICMST 2026"], ["icmst-1", "Mitesh at ICMST 2026, IIST Kerala"]],
  },
];

export const nimbus = {
  url: "https://nimbusmd.co.in",
  offers: [
    ["Simulation services", "Computational chemistry for industry and research groups: nanoparticles, protective coatings, hydrogels, water and interfaces, from system setup to analysis."],
    ["Software and platform", "Tools that make simulation workflows repeatable, so setting up, running and reading molecular dynamics takes less expert time."],
    ["Research and drug discovery", "In-house research and partnerships that apply simulation to drug discovery and molecular-scale design."],
  ],
};

// The globe visits these regions. `box` is [south, west, north, east]; `mag` is how far it zooms in.
export const regions = [
  { name: "India", centre: [23, 84], mag: 2.55, box: [5, 66, 38, 99] },
  { name: "Europe", centre: [46.5, 8], mag: 2.7, box: [34, -26, 72, 45] },
  { name: "North America", centre: [42, -81], mag: 2.1, box: [7, -170, 84, -50] },
];

// Second line for each institution (names as in research.json).
export const towns = {
  "IIT Ropar": "Punjab", "Manipur University": "Imphal", "IISER Pune": "Maharashtra", "IIT Gandhinagar": "Gujarat", "IIT Mandi": "Himachal Pradesh",
  "NCL Pune": "Maharashtra", "Nagaland University": "Nagaland", "NEHU, Shillong": "Meghalaya", "Laboratoire de Chimie, Lyon, France": "France",
  "University of Bologna, Italy": "Italy", "INRS, Canada": "Québec, Canada", "Rensselaer Polytechnic Institute, USA": "New York, USA",
};

// Co-authors are grouped by these topics. `papers` match the start of titles in research.json;
// a paper that matches none becomes its own group, named after its journal.
export const topics = [
  ["Silver nanoflowers", ["Organic-Acid-Directed"]],
  ["Amino acid self-assembly", ["Decoding Self"]],
  ["Zinc–sulfur batteries", ["Unlocking Long Life"]],
  ["Hydrogel networks", ["Unit-Cell"]],
  ["Metal coatings", ["Investigating the Multifunctional"]],
  ["Lipid nanoparticles", ["Cholesterol Condensation", "Decoding Membrane", "Tailoring the Fusogenic"]],
  ["Copper catalysts", ["Novel Copper"]],
  ["Supramolecular gels", ["Supramolecular Gels"]],
  ["Janus surfaces, nanocars", ["Tailoring Patterned", "Facet Selective"]],
  ["Nanoparticles with ML", ["Integrated Machine Learning"]],
  ["MOF beads for clean water", ["From Crystallites"]],
];

// Link icons on a 24 by 24 grid (Simple Icons, CC0): colour, then outline.
export const icons = {
  "Google Scholar": ["#4285F4", "M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"],
  ResearchGate: ["#00897B", "M19.586 0c-.818 0-1.508.19-2.073.565-.563.377-.97.936-1.213 1.68a3.193 3.193 0 0 0-.112.437 8.365 8.365 0 0 0-.078.53 9 9 0 0 0-.05.727c-.01.282-.013.621-.013 1.016a31.121 31.123 0 0 0 .014 1.017 9 9 0 0 0 .05.727 7.946 7.946 0 0 0 .077.53h-.005a3.334 3.334 0 0 0 .113.438c.245.743.65 1.303 1.214 1.68.565.376 1.256.564 2.075.564.8 0 1.536-.213 2.105-.603.57-.39.94-.916 1.175-1.65.076-.235.135-.558.177-.93a10.9 10.9 0 0 0 .043-1.207v-.82c0-.095-.047-.142-.14-.142h-3.064c-.094 0-.14.047-.14.141v.956c0 .094.046.14.14.14h1.666c.056 0 .084.03.084.086 0 .36 0 .62-.036.865-.038.244-.1.447-.147.606-.108.385-.348.664-.638.876-.29.212-.738.35-1.227.35-.545 0-.901-.15-1.21-.353-.306-.203-.517-.454-.67-.915a3.136 3.136 0 0 1-.147-.762 17.366 17.367 0 0 1-.034-.656c-.01-.26-.014-.572-.014-.939a26.401 26.403 0 0 1 .014-.938 15.821 15.822 0 0 1 .035-.656 3.19 3.19 0 0 1 .148-.76 1.89 1.89 0 0 1 .742-1.01c.344-.244.593-.352 1.137-.352.508 0 .815.096 1.144.303.33.207.528.492.764.925.047.094.111.118.198.07l1.044-.43c.075-.048.09-.115.042-.199a3.549 3.549 0 0 0-.466-.742 3 3 0 0 0-.679-.607 3.313 3.313 0 0 0-.903-.41A4.068 4.068 0 0 0 19.586 0zM8.217 5.836c-1.69 0-3.036.086-4.297.086-1.146 0-2.291 0-3.007-.029v.831l1.088.2c.744.144 1.174.488 1.174 2.264v11.288c0 1.777-.43 2.12-1.174 2.263l-1.088.2v.832c.773-.029 2.12-.086 3.465-.086 1.29 0 2.951.057 3.667.086v-.831l-1.49-.2c-.773-.115-1.174-.487-1.174-2.264v-4.784c.688.057 1.29.057 2.206.057 1.748 3.123 3.41 5.472 4.355 6.56.86 1.032 2.177 1.691 3.839 1.691.487 0 1.003-.086 1.318-.23v-.744c-1.031 0-2.063-.716-2.808-1.518-1.26-1.376-2.95-3.582-4.355-6.074 2.32-.545 4.04-2.722 4.04-4.9 0-3.208-2.492-4.698-5.758-4.698zm-.515 1.29c2.406 0 3.839 1.26 3.839 3.552 0 2.263-1.547 3.782-4.097 3.782-.974 0-1.404-.03-2.063-.086v-7.19c.66-.059 1.547-.059 2.32-.059z"],
  LinkedIn: ["#0A66C2", "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"],
  NimbusMD: ["#0E2A47", "M1.1 23.7V4.7A3 3 0 0 1 4.1 1.7H7.1V3.3A10.3 10.3 0 0 1 21.7 12.7V23.7H15.7V12.7A4.3 4.3 0 0 0 7.1 12.7V23.7Z"],
  Email: ["#B81F1A", "M1 4h22v2.2l-11 7-11-7zM1 8.6l11 7 11-7V20H1z"],
};
