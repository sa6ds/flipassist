import AuthGuard from "@/app/components/AuthGuard";
import Sidebar from "@/app/components/Sidebar";
import Footer from "@/app/components/Footer";

/** Shared shell for every signed-in page: auth check, sidebar and footer. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="relative min-h-screen">
        <div className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-glow opacity-60 md:left-[240px]" />
        <Sidebar />
        <div className="relative flex min-h-screen flex-col md:ml-[240px]">
          <main className="mx-auto w-full max-w-[1400px] flex-1 animate-fade-in">
            {children}
          </main>
          <div className="border-t border-line/[0.06]">
            <Footer />
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
