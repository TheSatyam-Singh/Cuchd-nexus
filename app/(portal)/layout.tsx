import { Sidebar, Topbar, PortalFooter } from "@/components/chrome";
import { ServiceWorkerRegister } from "@/components/offline";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <ServiceWorkerRegister />
      <Sidebar />
      <div className="lg:pl-64">
        <Topbar />
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          {children}
          <PortalFooter />
        </main>
      </div>
    </div>
  );
}
