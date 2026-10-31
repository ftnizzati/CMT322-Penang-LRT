import Navbar, { SampleBanner } from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    // overflow-x-clip stops the full-bleed hero (w-screen) causing a sideways scrollbar.
    <div className="flex min-h-svh flex-col overflow-x-clip">
      <SampleBanner />
      <Navbar />
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 md:py-10">{children}</main>
      <Footer />
    </div>
  );
}
