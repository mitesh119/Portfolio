"use client";

import { AreaChart, type AreaSeries } from "@/components/ui/area-chart";
import { cumulativeResearchCounts } from "@/components/research-areas";
import researchData from "@/data/research.json";

/* ------------------------------------------------------------------------ *
 * Everything here is read from src/data/research.json, which the weekly     *
 * sync (scripts/sync-research.mjs) keeps in step with Google Scholar.       *
 * Publications and co-authors are derived from the paper list itself.       *
 * ------------------------------------------------------------------------ */
const FIRST_YEAR = 2023;

/** Citations received in each calendar year, as Scholar reports them. */
const citationsPerYear: Record<string, number> = researchData.scholar.citationsPerYear;

const lastYear = Math.max(
  FIRST_YEAR,
  ...Object.keys(citationsPerYear).map(Number),
  ...researchData.publications.map((pub) => Number(pub.year))
);
const YEARS = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

const counts = cumulativeResearchCounts(YEARS);
let runningCitations = 0;
const citations = YEARS.map((year) => (runningCitations += citationsPerYear[year] ?? 0));

const series: AreaSeries[] = [
  { label: "Publications", color: "#3b82f6", data: counts.map((c) => c.publications) },
  { label: "Citations", color: "#ef4444", data: citations },
  { label: "Co-authors", color: "#10b981", data: counts.map((c) => c.coauthors) },
];

/** Gridline spacing that keeps the chart to about five gridlines as the numbers grow. */
function niceStep(max: number) {
  const steps = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000];
  return steps.find((step) => max / step <= 5) ?? 10000;
}

const yStep = niceStep(Math.max(...series.flatMap((s) => s.data)));

/** Cumulative publications, citations and co-authors by year. */
export function ResearchOutput() {
  return <AreaChart xLabels={YEARS.map(String)} series={series} yStep={yStep} />;
}
