import Image from "next/image";

type BrandLogoProps = {
  className?: string;
  priority?: boolean;
};

export function BrandLogo({ className = "", priority = false }: BrandLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="Shoot Your Shot Wednesday"
      width={1563}
      height={1563}
      priority={priority}
      className={`h-auto w-14 rounded-2xl border-2 border-brandInk object-cover shadow-[3px_3px_0_#3f120f] sm:w-16 ${className}`}
    />
  );
}
