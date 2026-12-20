import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ui-button disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "ui-button-default",
        secondary: "ui-button-secondary",
        outline: "ui-button-outline",
        ghost: "ui-button-ghost",
        destructive: "ui-button-destructive",
      },
      size: {
        default: "",
        sm: "ui-button-sm",
        icon: "ui-button-icon",
        "icon-sm": "ui-button-icon-sm",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
