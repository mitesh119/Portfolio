"use client";

import { motion, type Variants } from "framer-motion";
import { SiGooglescholar, SiResearchgate } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";

const socials = [
  {
    label: "Google Scholar",
    href: "https://scholar.google.com/citations?user=6Nt1fYcAAAAJ&hl=en",
    Icon: SiGooglescholar,
    brand: "#4285F4",
    rotate: -3,
  },
  {
    label: "ResearchGate",
    href: "https://www.researchgate.net/profile/Miteshkumar-Moirangthem",
    Icon: SiResearchgate,
    brand: "#00A99D",
    rotate: 3,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mitesh-moirangthem/",
    Icon: FaLinkedin,
    brand: "#0A66C2",
    rotate: -3,
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 20 },
  },
};

/**
 * Animated footer — structure adapted from SolaceUI's "Animated Footer
 * Section" (solaceui.com), restyled with the site's theme tokens and a
 * quiet outlined-icon treatment.
 */
export function SiteFooter() {
  return (
    <footer className="w-full overflow-hidden py-5 text-foreground md:py-8">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "0px 0px -100px 0px" }}
        variants={containerVariants}
        className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-8 md:px-12"
      >
        <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center gap-3">
          {socials.map(({ label, href, Icon, brand, rotate }) => (
            <motion.a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="group inline-flex items-center gap-2.5 rounded-full border border-foreground/12 bg-card/70 py-1.5 pl-1.5 pr-4 text-sm font-medium text-foreground/80 shadow-sm transition-[border-color,box-shadow,color] duration-200 hover:border-[var(--brand)] hover:text-foreground hover:shadow-md"
              style={{ "--brand": brand } as React.CSSProperties}
              whileHover={{ y: -2, rotate }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <span
                aria-hidden
                className="flex h-8 w-8 items-center justify-center rounded-full text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]"
                style={{ backgroundColor: brand }}
              >
                <Icon size={15} />
              </span>
              {label}
            </motion.a>
          ))}
        </motion.div>
      </motion.div>

      {/* Animated diagonal-stripe divider */}
      <motion.div
        className="mt-6 h-8 w-full md:mt-10 md:h-10 bg-[repeating-linear-gradient(315deg,currentColor_0,currentColor_1px,transparent_0,transparent_50%)] text-foreground opacity-10"
        style={{ backgroundSize: "10px 10px" }}
        initial={{ backgroundPositionX: "0%" }}
        whileInView={{ backgroundPositionX: "100%" }}
        viewport={{ once: true }}
        transition={{ ease: "linear", duration: 20 }}
      />

      <div className="mx-auto mt-6 flex w-full max-w-6xl items-center justify-center px-5 text-xs text-foreground/75 md:px-10">
        <span>© {new Date().getFullYear()} Miteshkumar Moirangthem. All rights reserved.</span>
      </div>
    </footer>
  );
}
