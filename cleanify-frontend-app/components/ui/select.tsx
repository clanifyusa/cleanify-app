"use client";

import * as React from "react";

type SelectContextValue = {
  value?: string;
  setValue: (v: string) => void;
  label?: string;
  setLabel: (l: string) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  placeholder?: string;
  setPlaceholder: (p?: string) => void;
  onValueChange?: (v: string) => void;
};

const SelectContext = React.createContext<SelectContextValue | undefined>(
  undefined
);

function useSelectContext() {
  const ctx = React.useContext(SelectContext);
  if (!ctx) {
    throw new Error("Select components must be used within <Select>");
  }
  return ctx;
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

export function Select({
  value: controlledValue,
  defaultValue,
  onValueChange,
  children,
}: SelectProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<
    string | undefined
  >(defaultValue);
  const [label, setLabel] = React.useState<string | undefined>(undefined);
  const [open, setOpen] = React.useState(false);
  const [placeholder, setPlaceholder] = React.useState<string | undefined>(
    undefined
  );

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const setValue = (v: string) => {
    if (!isControlled) setUncontrolledValue(v);
    if (onValueChange) onValueChange(v);
  };

  const ctx: SelectContextValue = {
    value,
    setValue,
    label,
    setLabel,
    open,
    setOpen,
    placeholder,
    setPlaceholder,
    onValueChange,
  };

  return (
    <SelectContext.Provider value={ctx}>
      <div className="relative w-full">{children}</div>
    </SelectContext.Provider>
  );
}

export interface SelectTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export function SelectTrigger({
  className = "",
  children,
  ...props
}: SelectTriggerProps) {
  const { open, setOpen } = useSelectContext();

  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      className={
        "flex h-11 w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white shadow-sm outline-none ring-0 transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-50 " +
        className
      }
      {...props}
    >
      <span className="flex-1 text-left">{children}</span>
      <span className="ml-2 text-xs text-white/60">▾</span>
    </button>
  );
}

export interface SelectValueProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  placeholder?: string;
}

export function SelectValue({
  placeholder,
  className = "",
  ...props
}: SelectValueProps) {
  const { value, label, placeholder: ctxPlaceholder, setPlaceholder } =
    useSelectContext();

  React.useEffect(() => {
    if (placeholder) {
      setPlaceholder(placeholder);
    }
  }, [placeholder, setPlaceholder]);

  const display =
    label || value || ctxPlaceholder || placeholder || "Select option";

  return (
    <span
      className={
        "block truncate text-sm " +
        (value ? "text-white" : "text-white/40") +
        " " +
        className
      }
      {...props}
    >
      {display}
    </span>
  );
}

export interface SelectContentProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function SelectContent({
  className = "",
  children,
  ...props
}: SelectContentProps) {
  const { open } = useSelectContext();

  if (!open) return null;

  return (
    <div
      className={
        "absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-white/10 bg-neutral-900/95 p-1 shadow-xl shadow-black/40 " +
        className
      }
      {...props}
    >
      {children}
    </div>
  );
}

export interface SelectItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export function SelectItem({
  value,
  className = "",
  children,
  ...props
}: SelectItemProps) {
  const { value: current, setValue, setLabel, setOpen } = useSelectContext();
  const isSelected = current === value;

  const handleClick = () => {
    setValue(value);
    setLabel(
      typeof children === "string" ? (children as string) : String(children)
    );
    setOpen(false);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={
        "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/10 " +
        (isSelected ? "bg-white/15 text-white" : "text-white/80") +
        " " +
        className
      }
      {...props}
    >
      <span className="truncate">{children}</span>
      {isSelected && <span className="ml-2 text-xs">✔</span>}
    </button>
  );
}
