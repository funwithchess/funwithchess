import { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import type { ReactElement } from "react";

export const buttonVariants = cva(
  "inline-flex min-h-12.5 cursor-pointer select-none items-center justify-center gap-2.5 rounded-md px-6 font-bold no-underline transition-[translate,box-shadow,background-color] duration-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none",
  {
    defaultVariants: { variant: "primary" },
    variants: {
      variant: {
        ghost: "text-foreground hover:bg-secondary active:bg-border",
        outline:
          "thick bg-card text-foreground outline-1 -outline-offset-1 outline-border [--edge:var(--border)] hover:outline-foreground",
        primary:
          "thick bg-primary text-primary-foreground [--edge:var(--primary-edge)] hover:bg-primary-hover",
        success:
          "thick bg-success text-success-foreground [--edge:var(--success-edge)] hover:brightness-110",
      },
    },
  },
);

export function Button({
  className,
  variant,
  ...props
}: Omit<ButtonPrimitive.Props, "className"> &
  VariantProps<typeof buttonVariants> & { className?: string }): ReactElement {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant }), className)}
      data-slot="button"
      {...props}
    />
  );
}
