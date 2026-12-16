import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  as?: "div" | "article" | "section";
}

export function GlassCard({
  as: Tag = "div",
  className,
  ...props
}: GlassCardProps) {
  return <Tag className={cn("glass-card", className)} {...props} />;
}
