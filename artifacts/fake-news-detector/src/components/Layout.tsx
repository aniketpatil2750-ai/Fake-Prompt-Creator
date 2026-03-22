import { Link, useLocation } from "wouter";
import { 
  ShieldAlert, Home, Activity, FileSearch, HelpCircle, Flag, Settings, Menu, X, Share2 
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/analyzer", label: "AI Analyzer", icon: FileSearch },
  { href: "/fact-check", label: "Fact Checker", icon: ShieldAlert },
  { href: "/source-checker", label: "Source Checker", icon: Share2 },
  { href: "/trending", label: "Trending Fakes", icon: Activity },
  { href: "/education", label: "Education", icon: HelpCircle },
  { href: "/report", label: "Report News", icon: Flag },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-white/5 bg-card/40 backdrop-blur-xl z-20">
        <div className="flex h-16 items-center gap-2 px-6 border-b border-white/5">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary glow-primary">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">Veritas AI</span>
        </div>
        
        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-primary/10 text-primary border border-primary/20 glow-text-primary" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}>
                <Icon className={cn("h-4 w-4", isActive && "animate-pulse")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 mt-auto">
          <Link href="/admin" className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            location === "/admin" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-white/5"
          )}>
            <Settings className="h-4 w-4" />
            Admin Panel
          </Link>
        </div>
      </aside>

      {/* Mobile Header & Overlay */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <header className="md:hidden flex items-center justify-between h-16 px-4 border-b border-white/5 glass z-30">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" />
            <span className="font-display font-bold text-lg">Veritas</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </header>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 top-16 z-20 glass flex flex-col p-4 animate-in slide-in-from-top-2">
            <nav className="space-y-2 flex-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={cn(
                    "flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium transition-colors",
                    isActive ? "bg-primary/20 text-primary border border-primary/30" : "text-muted-foreground hover:bg-white/5"
                  )}>
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="pt-4 border-t border-white/10 mt-auto">
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium text-muted-foreground hover:bg-white/5">
                <Settings className="h-5 w-5" />
                Admin Panel
              </Link>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto relative">
          <div className="absolute inset-0 bg-[url('/images/cyber-grid.png')] opacity-10 bg-repeat bg-[length:100px_100px] pointer-events-none -z-10" />
          <div className="max-w-7xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
