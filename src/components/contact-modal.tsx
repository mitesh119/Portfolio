"use client";

import { PiEnvelopeSimpleDuotone, PiMapPinDuotone } from "react-icons/pi";
import { Modal } from "@/components/ui/modal";

export const CONTACT_EMAIL = "miteshkumar.23chz0012@iitrpr.ac.in";

export const CONTACT_ADDRESS = [
  "Miteshkumar Moirangthem",
  "SAB-B204, SAB Building",
  "Indian Institute of Technology Ropar",
  "Rupnagar, Punjab 140001, India",
];

export function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} panelClassName="w-[92vw] max-w-md">
      <div className="p-8 md:p-10">
        <h2 className="text-2xl  text-foreground">Contact</h2>

        <div className="mt-6 flex gap-3">
          <PiMapPinDuotone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <address className="space-y-1.5 text-sm not-italic leading-relaxed text-foreground">
            {CONTACT_ADDRESS.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </address>
        </div>

        <div className="mt-4 flex gap-3">
          <PiEnvelopeSimpleDuotone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="break-all text-sm text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </Modal>
  );
}
