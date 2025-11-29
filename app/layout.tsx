import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartTeammates by Skyline",
  description: "Advanced teammate AI mod control center with full logic simulation."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
