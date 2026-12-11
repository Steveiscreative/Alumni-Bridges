import type { Metadata } from "next";

import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: {
    default: "Alumni Bridges | Stronger alumni relationships",
    template: "%s | Alumni Bridges",
  },
  description:
    "A trusted alumni community and engagement platform for institutions, advancement teams, and alumni.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
