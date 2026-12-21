"use client";

interface Institution {
  name: string;
  src: string;
}

const institutions: Institution[] = [
  { name: "IIT Ropar", src: "/images/logos/iit-ropar.png" },
  { name: "Manipur University", src: "/images/logos/manipur-university.png" },
  { name: "IISER Pune", src: "/images/logos/iiser-pune.png" },
  { name: "IIT Gandhinagar", src: "/images/logos/iit-gandhinagar.png" },
  { name: "IIT Mandi", src: "/images/logos/iit-mandi.png" },
  { name: "INRS, Canada", src: "/images/logos/inrs.png" },
  { name: "Rensselaer Polytechnic Institute", src: "/images/logos/rpi.png" },
  { name: "NCL Pune", src: "/images/logos/ncl-pune.png" },
  { name: "Nagaland University", src: "/images/logos/nagaland-university.png" },
  { name: "North-Eastern Hill University", src: "/images/logos/nehu.png" },
];

// Doubled for a seamless loop.
const track = [...institutions, ...institutions];

/** A floating strip of collaborating institutions' logos, flowing left to right, just above the footer. */
export function CollaboratorsMarquee() {
  return (
    <div className="w-full py-2">
      <div
        className="w-full overflow-hidden"
        style={{ maskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)" }}
      >
        <div className="flex w-max animate-[marquee_40s_linear_infinite] items-start gap-6 py-2 hover:[animation-play-state:paused]">
          {track.map(({ name, src }, i) => (
            <figure key={`${name}-${i}`} className="group flex w-36 shrink-0 flex-col items-center gap-2.5" aria-hidden={i >= institutions.length}>
              <div className="flex h-20 w-full items-center justify-center rounded-2xl border border-foreground/10 bg-white p-3 shadow-[0_1px_2px_rgb(15_23_42/0.05),0_10px_24px_-14px_rgb(15_23_42/0.25)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-[0_1px_2px_rgb(15_23_42/0.06),0_18px_32px_-16px_rgb(37_99_235/0.4)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={name}
                  className="h-full w-full object-contain saturate-[0.85] transition-[filter] duration-300 group-hover:saturate-100"
                />
              </div>
              <figcaption className="w-full text-balance text-center text-xs font-medium leading-snug text-foreground/70">{name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
