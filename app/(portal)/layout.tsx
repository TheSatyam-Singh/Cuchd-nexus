import { Sidebar, Topbar, RightRail, PortalFooter } from "@/components/chrome";
import { ServiceWorkerRegister } from "@/components/offline";
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <ServiceWorkerRegister />
      <Topbar />
      <Sidebar />
      <div className="main"><main className="content">{children}<PortalFooter /></main></div>
      <RightRail />
    </div>
  );
}
