"use client";

import * as React from "react";

export type ButtonVariant = "default" | "outline" | "ghost";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", ...props }, ref) => {
    let variantClasses = "";

    if (variant === "default") {
      variantClasses =
        "bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/30";
    } else if (variant === "outline") {
      variantClasses =
        "border border-white/15 bg-transparent hover:bg-white/5 text-white";
    } else if (variant === "ghost") {
      variantClasses = "bg-transparent hover:bg-white/5 text-white/80";
    }

    const baseClasses =
      "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-50 disabled:pointer-events-none";

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses} ${className}`}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
