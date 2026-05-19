import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Português BR - Aprende Portugués Brasileño",
  description: "Aprende português brasileiro com expressões do dia a día",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {children}
      </body>
    </html>
  );
}
