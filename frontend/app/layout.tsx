import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "CareerLens AI | Career intelligence", description: "Understand a job, assess your resume and prepare your next career move." };
export default function RootLayout({ children }: {children: React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
