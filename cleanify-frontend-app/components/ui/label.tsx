"use client";

import * as React from "react";

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export function Label({ className = "", ...props }: LabelProps) {
  return (
    <label
      className={
        "mb-1 block text-sm font-medium text-white/80 " + className
      }
      {...props}
    />
  );
}
