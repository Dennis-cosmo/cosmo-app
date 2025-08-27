import type { Metadata } from "next";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { AuthProvider, I18nProvider } from "../providers";
import { instrumentSans } from "../lib/fonts";
import { Onborda, OnbordaProvider } from "onborda";
import { TourCard } from "../components/Onborda/TourCard";
import { steps } from "./dashboard/utils/steps";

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
            <OnbordaProvider>
              <Onborda
                steps={steps}
                cardComponent={TourCard}
                shadowOpacity="0.8"
              >
                <Header />
                <main>{children}</main>
                <Footer />
              </Onborda>
            </OnbordaProvider>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
