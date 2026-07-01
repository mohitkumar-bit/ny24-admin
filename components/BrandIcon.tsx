import { Briefcase } from "lucide-react";

type BrandIconProps = {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "light";
  className?: string;
};

const sizes = {
  sm: { box: "h-10 w-10 rounded-xl", icon: "h-5 w-5" },
  md: { box: "h-12 w-12 rounded-xl", icon: "h-6 w-6" },
  lg: { box: "h-14 w-14 rounded-2xl", icon: "h-7 w-7" },
};

export default function BrandIcon({
  size = "sm",
  variant = "default",
  className = "",
}: BrandIconProps) {
  const s = sizes[size];
  const boxStyle =
    variant === "light"
      ? "bg-white/20 shadow-none backdrop-blur"
      : "bg-blue-600 shadow-md shadow-blue-600/25";

  return (
    <div
      className={`flex shrink-0 items-center justify-center ${boxStyle} ${s.box} ${className}`}
    >
      <Briefcase className={`${s.icon} text-white`} strokeWidth={2} />
    </div>
  );
}
