import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-lg border border-border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-surface-2 text-text-1",
        secondary: "bg-surface-0 border-transparent text-text-2 hover:bg-surface-2/80",
        destructive: "border-transparent bg-red-50 text-red-700 hover:bg-red-100/80",
        outline: "text-foreground",
        accent: "border-transparent bg-accent/30 text-primary hover:bg-accent/40",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
  VariantProps<typeof badgeVariants> { }

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}


