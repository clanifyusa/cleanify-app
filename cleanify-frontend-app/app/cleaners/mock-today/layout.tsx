import type { ReactNode } from "react";

type CleanerTodayLayoutProps = {
  children: ReactNode;
};

export default function CleanerTodayLayout({
  children,
}: CleanerTodayLayoutProps) {
  return <>{children}</>;
}
