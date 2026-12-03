import Image from "next/image";

/** The BITS Pilani logo in the version that suits the background: the full-colour
 * one on light surfaces, the white-text one on dark (including dark regions such as
 * the hero in light mode). Which shows is decided in CSS (.bits-on-light/.bits-on-dark). */
export function BitsLogo({ className = "h-12 w-auto", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <>
      <Image src="/brand/bits-pilani-on-light.webp" alt="BITS Pilani" width={290} height={96} priority={priority} className={`bits-on-light ${className}`} />
      <Image src="/brand/bits-pilani-on-dark.webp" alt="" aria-hidden width={290} height={96} priority={priority} className={`bits-on-dark ${className}`} />
    </>
  );
}

export const BITS_HYDERABAD_URL = "https://www.bits-pilani.ac.in/hyderabad/";
