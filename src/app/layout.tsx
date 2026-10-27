import "./globals.css";
import { AuthProvider } from "@/features/auth/AuthContext";
import {Metadata} from "next";

export const metadata: Metadata = {
  title: "Mutiara Line Community Portal",
  icons: {icon: "https://www.mymrt.com.my/wp-content/uploads/2017/09/mrt_icon_LogoMRTCorp.png"}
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