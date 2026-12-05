import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/Toast";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "DNS Market",
  description: "Учебный интернет-магазин на FastAPI + Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <StoreProvider>
          <ToastProvider>
            <Header />
            <main style={{ padding: "28px 0 48px", minHeight: "70vh" }}>
              <div className="container">{children}</div>
            </main>
            <footer style={{ background: "#111827", color: "#9ca3af", padding: "20px 0", textAlign: "center", fontSize: 13 }}>
              <div className="container">© 2026 DNS Market — FastAPI + Next.js</div>
            </footer>
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
