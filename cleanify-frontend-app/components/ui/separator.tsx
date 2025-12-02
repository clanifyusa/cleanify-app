"use client";

import * as React from "react";

export interface SeparatorProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function Separator({ className = "", ...props }: SeparatorProps) {
  return (
    <div
      role="separator"
      className={"my-4 h-px w-full bg-white/10 " + className}
      {...props}
    />
  );
}
