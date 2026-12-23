import Assistant from "@/components/assistant/Assistant";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { getSessionUser } from "@/lib/session";

// Public shell: header, the route's content, footer
export default async function MainLayout({ children }) {
  const user = await getSessionUser();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-lime-ink">
        Skip to content
      </a>
      <Navbar user={user} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <Assistant role={user?.role} />
    </>
  );
}
