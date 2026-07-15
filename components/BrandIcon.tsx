import Image from "next/image";

type BrandIconProps = {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "light";
  className?: string;
};

const sizes = {
  sm: 40,
  md: 48,
  lg: 56,
};

export default function BrandIcon({
  size = "sm",
  className = "",
}: BrandIconProps) {
  const px = sizes[size];

  return (
    <Image
      src="/gigseva-logo.png"
      alt="gigSEVA"
      width={px}
      height={px}
      className={`shrink-0 rounded-xl object-cover ${className}`}
      priority
    />
  );
}
