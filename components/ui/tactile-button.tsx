import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TactileVariant = "primary" | "outline";

interface TactileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TactileVariant;
}

export function TactileButton({
  variant = "primary",
  className,
  type = "button",
  ...props
}: TactileButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        variant === "primary" ? "btn-tactile" : "btn-tactile-outline",
        className
      )}
      {...props}
    />
  );
}
