import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";

export const metadata: Metadata = {
  title: "AL-KHOLILY RAPORT DINIYAH | Yayasan Pondok Pesantren Al-Kholily",
  description: "Sistem Informasi Raport Diniyah Yayasan Pondok Pesantren Al-Kholily",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
