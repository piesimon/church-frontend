import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Church Management System",
  description: "Manage church members, contributions, and events.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
