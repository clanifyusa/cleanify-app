"use client";

import * as React from "react";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "destructive";
}

export function Alert({
  className = "",
  variant = "default",
  ...props
}: AlertProps) {
  let variantClasses =
    "border-white/20 bg-white/5 text-white"; // default

  if (variant === "success") {
    variantClasses =
      "border-emerald-500/40 bg-emerald-500/10 text-emerald-50";
  } else if (variant === "destructive") {
    variantClasses = "border-red-500/40 bg-red-500/10 text-red-50";
  }

  return (
    <div
      role="alert"
      className={
        "flex w-full gap-3 rounded-2xl border px-4 py-3 text-sm " +
        variantClasses +
        " " +
        className
      }
      {...props}
    />
  );
}

export function AlertTitle({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5
      className={
        "mb-1 text-sm font-semibold leading-none tracking-tight " + className
      }
      {...props}
    />
  );
}

export function AlertDescription({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={"text-sm leading-relaxed text-white/80 " + className}
      {...props}
    />
  );
}
