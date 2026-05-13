import { NavLink } from "react-router-dom";
import { Home, Camera, Sprout, MessageCircle, User, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const items = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/community", icon: Sprout, label: "Community" },
    { to: "/ask", icon: Camera, label: "Diagnose" },
    { to: "/messages", icon: Send, label: "Messages" },
    { to: "/chat", icon: MessageCircle, label: "Bot" },
    { to: "/profile", icon: User, label: "Profile" },
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-background/95 backdrop-blur-md">
      <div className="flex items-center justify-around px-1 pb-[max(env(safe-area-inset-bottom),4px)] pt-1">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            aria-label={label}
            className={({ isActive }) =>
              cn(
                "flex flex-1 items-center justify-center py-2 transition-colors",
                isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )
            }
          >
            {({ isActive }) => (
              <Icon
                className="h-6 w-6"
                strokeWidth={isActive ? 2.5 : 1.75}
                fill={isActive ? "currentColor" : "none"}
              />
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
