import { Link, useLocation } from "wouter";
import { TerminalSquare, LayoutDashboard, FolderKanban, MessageSquare, Database, Workflow, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Project Studio", icon: FolderKanban },
  { href: "/chat", label: "AI Chat", icon: MessageSquare },
  { href: "/knowledge-base", label: "Knowledge Base", icon: Database },
  { href: "/workflows", label: "Workflows", icon: Workflow },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 border-r border-border bg-card/50 flex flex-col h-[100dvh] backdrop-blur-xl">
      <div className="p-6 flex items-center gap-3 border-b border-border/50">
        <div className="w-8 h-8 rounded-sm bg-primary/20 flex items-center justify-center border border-primary/50 text-primary shadow-[0_0_10px_rgba(0,255,255,0.2)]">
          <TerminalSquare size={18} />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-lg leading-tight tracking-tight">GRUVE</span>
          <span className="text-[10px] uppercase text-primary tracking-widest leading-tight font-mono">Vibe Platform</span>
        </div>
      </div>

      <div className="flex-1 py-6 flex flex-col gap-2 px-3 overflow-y-auto">
        <div className="text-xs font-mono text-muted-foreground mb-2 px-3 uppercase tracking-wider">Mission Control</div>
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 font-medium text-sm group",
                isActive 
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-[inset_2px_0_0_0_hsl(var(--primary))]" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <item.icon size={18} className={cn("transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-border/50">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 font-medium text-sm group",
            location === "/settings"
              ? "bg-primary/10 text-primary border border-primary/20 shadow-[inset_2px_0_0_0_hsl(var(--primary))]" 
              : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
          )}
        >
          <Settings size={18} className={cn("transition-colors", location === "/settings" ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
          System Config
        </Link>
      </div>
    </div>
  );
}
