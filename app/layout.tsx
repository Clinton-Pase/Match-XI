import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Fira_Sans } from "next/font/google";
import MatchdayShell from "./MatchdayShell";

const firaRegular = Fira_Sans({
  subsets: ["latin"],
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-fira-regular",
});

const firaLightItalic = Fira_Sans({
  subsets: ["latin"],
  weight: "300",
  style: "italic",
  display: "swap",
  variable: "--font-fira-light-italic",
});


export const metadata: Metadata = {
  title: "Matchday XI",
  description:
    "Predict Arsenal’s starting XI, share your lineup and compete with your group.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
  <html
  lang="en"
  className={`${firaRegular.variable} ${firaLightItalic.variable}`}
>
     <body>
  <MatchdayShell>{children}</MatchdayShell>
</body>
    </html>
  );
}