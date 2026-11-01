import Footer from "@/components/Footer";
import Navbar, { SampleBanner } from "@/components/Navbar";
import StaffGuard from "@/features/console/components/StaffGuard";

/**
 * Staff console pages (complaints + forum moderation) with the same site header and footer.
 * Only project team accounts get past StaffGuard.
 */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip">
      <SampleBanner />
      <Navbar />
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 md:py-10">
        <StaffGuard>{children}</StaffGuard>
      </main>
      <Footer />
    </div>
  );
}
