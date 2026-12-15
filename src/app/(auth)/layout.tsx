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
      <div className="min-h-screen">
        <Sidebar />
        <div className="ml-0 truncate md:ml-[250px]">{children}</div>
        <div className="sticky top-full md:ml-[250px]">
          <Footer />
        </div>
      </div>
    </AuthGuard>
  );
}
