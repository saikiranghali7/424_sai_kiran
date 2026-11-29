import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weather — City Forecast",
  description: "Search a city and see the latest weather conditions and forecast.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
