"use client";

import { SubHeading } from "@/components/sections/section-heading";

// Taken from the methods used in the COF-115 manuscript (GROMACS 2022.3, Gaussian 16, Multiwfn for RESP
// charges, B3LYP-D3BJ), plus Python for analysis. Add or remove entries here as the toolkit changes.
const tools = [
  { name: "GROMACS", note: "molecular dynamics" },
  { name: "Gaussian 16", note: "quantum chemistry" },
  { name: "DFT", note: "B3LYP-D3BJ" },
  { name: "Multiwfn", note: "RESP charges" },
  { name: "Python", note: "analysis & plots" },
];

export function ToolsStrip() {
  return (
    <div>
      <SubHeading>Methods &amp; tools</SubHeading>
      <ul className="mt-4 flex flex-wrap gap-2.5 md:mt-6">
        {tools.map(({ name, note }) => (
          <li
            key={name}
            className="glass inline-flex items-baseline gap-2 rounded-full px-4 py-2 transition-colors duration-200 hover:border-primary/40"
          >
            <span className="font-mono text-sm font-medium text-foreground">{name}</span>
            <span className="text-xs text-foreground/60">{note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
