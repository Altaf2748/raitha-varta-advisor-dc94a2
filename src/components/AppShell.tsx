import { Outlet, useLocation } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";

export default function AppShell() {
  const { pathname } = useLocation();
  // Feed is full-bleed reels; chat is its own full-screen surface; rest get bottom padding for the nav.
  const fullBleed = pathname === "/";
  const isChat = /^\/messages\/[^/]+$/.test(pathname);
  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-[480px] bg-background relative overflow-x-hidden">
      <div className={fullBleed || isChat ? "" : "pb-16"}>
        <Outlet />
      </div>
      {!isChat && <BottomNav />}
    </div>
  );
}
