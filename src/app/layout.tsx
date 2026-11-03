import "./globals.css";
import { AuthProvider } from "@/features/auth/AuthContext";
import {Metadata} from "next";

<html lang="en" data-scroll-behavior="smooth"></html>
export const metadata: Metadata = {
  title: "Mutiara Line Community Portal",
  icons: {icon: "/images/logo.png"},
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}