import * as IoIcons from "react-icons/io5";

function toIconKey(name: string): keyof typeof IoIcons {
  const pascal = name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  return `Io${pascal}` as keyof typeof IoIcons;
}

type CategoryIconProps = {
  name: string;
  size?: number;
  className?: string;
};

export function CategoryIcon({ name, size = 20, className = "" }: CategoryIconProps) {
  const Icon = IoIcons[toIconKey(name)] || IoIcons.IoBriefcaseOutline;
  return <Icon size={size} className={className} aria-hidden />;
}
