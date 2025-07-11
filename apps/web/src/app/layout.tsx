import type { Metadata } from "next";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { AuthProvider, I18nProvider } from "../providers";
import { instrumentSans } from "../lib/fonts";

export const metadata: Metadata = {
  title: "Cosmo - Plataforma de Finanzas Sostenibles",
  description:
    "Automatización de seguimiento de gastos y reportes de sostenibilidad para cumplimiento ESG",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${instrumentSans.className} ${instrumentSans.variable} antialiased`}
      >
        <I18nProvider>
          <AuthProvider>
            <Header />
            <main>{children}</main>
            <Footer />
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
