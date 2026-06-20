import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../ai_studio_code.css";

export const metadata: Metadata = {
  title: "LoanFlow CRM | Loan Agency Management System",
  description: "Premium loan agency CRM for admins, agents, lead tracking, reports, and Supabase-backed workflows."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
