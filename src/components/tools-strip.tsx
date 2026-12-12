"use client";

import { SubHeading } from "@/components/sections/section-heading";

// Taken from the methods used in the COF-115 manuscript plus the rest of the toolkit. Edit the list as it changes.
const tools = [
  "GROMACS",
  "LAMMPS",
  "Gaussian 16",
  "Quantum ESPRESSO",
  "Multiwfn",
  "Materials Studio",
  "Avogadro",
  "VMD",
  "OVITO",
  "Python",
];

export function ToolsStrip() {
  return (
    <div>
      <SubHeading>Methods &amp; tools</SubHeading>
      <p className="mt-4 text-base leading-relaxed text-foreground/80 md:mt-6 md:text-lg">
        {tools.join(", ")}
      </p>
    </div>
  );
}
