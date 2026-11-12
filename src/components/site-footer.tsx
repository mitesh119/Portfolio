"use client";

import { motion, type Variants } from "framer-motion";
import { SiGooglescholar, SiResearchgate } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import { CONTACT_EMAIL } from "@/components/contact-modal";

const socials = [
  {
    label: "Google Scholar",
    href: "https://scholar.google.com/citations?user=6Nt1fYcAAAAJ&hl=en",
    Icon: SiGooglescholar,
    rotate: -5,
  },
  {
    label: "ResearchGate",
    href: "https://www.researchgate.net/profile/Miteshkumar-Moirangthem",
    Icon: SiResearchgate,
    rotate: 5,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mitesh-moirangthem/",
    Icon: FaLinkedin,
    rotate: -5,
  },
];

const footerLinks = [
  { label: "Home", href: "#home" },
  { label: "Work", href: "#work" },
  { label: "NimbusMD", href: "#nimbusmd" },
  { label: "Email", href: `mailto:${CONTACT_EMAIL}` },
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
        <motion.div variants={itemVariants} className="flex items-center gap-3">
          {socials.map(({ label, href, Icon, rotate }) => (
            <motion.a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/10 text-foreground/65 transition-colors duration-200 hover:border-primary/40 hover:text-primary"
              whileHover={{ scale: 1.1, rotate }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Icon size={17} />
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

      <div className="mx-auto mt-6 flex w-full max-w-6xl flex-col items-center gap-3 px-5 text-xs text-foreground/75 sm:flex-row sm:justify-between md:px-10">
        <span>© {new Date().getFullYear()} Miteshkumar Moirangthem. All rights reserved.</span>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {footerLinks.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
