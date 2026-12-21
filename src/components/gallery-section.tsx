"use client";

import { ThreeDPhotoCarousel, type CarouselImage } from "@/components/ui/3d-carousel";

const images: CarouselImage[] = [
  { src: "/images/gallery/bio-portrait.jpg", alt: "Miteshkumar Moirangthem, portrait" },
  { src: "/images/gallery/icmst-1.jpg", alt: "At ICMST 2026, IIST Kerala" },
  { src: "/images/gallery/icmst-2.jpg", alt: "On the IIST campus during ICMST 2026" },
  { src: "/images/gallery/event-2.jpg", alt: "Best Oral Presentation, ICCMR-2026" },
  { src: "/images/gallery/event-6.jpg", alt: "Inter IIT hockey trophy" },
  { src: "/images/gallery/event-11.jpg", alt: "Asian Paints Alchemy Conclave 2025" },
  { src: "/images/gallery/event-3.jpg", alt: "NC-ECFCS-2024, Manipur University" },
  { src: "/images/gallery/event-8.jpg", alt: "Intra Ropar Cricket Championship" },
  { src: "/images/gallery/event-9.jpg", alt: "Best Poster Award, NC-ECFCS-2024" },
  { src: "/images/gallery/event-5.jpg", alt: "Hockey team portrait" },
  { src: "/images/gallery/event-4.jpg", alt: "Hockey match in progress" },
];

/**
 * A gallery of moments — real photos from the bio site, presented as a
 * draggable 3D rotating carousel (click a photo to expand it).
 */
export function GallerySection() {
  return (
    <section className="w-full pt-2 md:pt-4">
      <ThreeDPhotoCarousel images={images} />

      <blockquote className="mx-auto mt-6 max-w-lg px-6 text-center md:mt-12">
        <span aria-hidden className="block font-heading text-5xl leading-none text-gold">&ldquo;</span>
        <p className="-mt-3 text-balance font-heading text-xl italic leading-snug text-gold-ink md:text-2xl">
          Nothing in life is to be feared, it is only to be understood.
        </p>
        <footer className="mt-3 flex items-center justify-center gap-3 text-xs font-medium uppercase tracking-[0.16em] not-italic text-foreground/70">
          <span aria-hidden className="h-px w-8 bg-gold/70" />
          Marie Curie
          <span aria-hidden className="h-px w-8 bg-gold/70" />
        </footer>
      </blockquote>
    </section>
  );
}
