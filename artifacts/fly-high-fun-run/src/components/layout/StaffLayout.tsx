import { Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Activity, ScanLine, LayoutDashboard, LogOut } from "lucide-react";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";

const NAV_ITEMS = [
  { href: "/staff", label: "Dashboard", icon: LayoutDashboard },
  { href: "/staff/checkin", label: "Check-in", icon: ScanLine },
  { href: "/staff/incidents", label: "Incidents", icon: Activity },
];

export function StaffLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Top bar for mobile */}
      <div className="md:hidden h-16 border-b border-white/10 bg-card flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <img src={logoPng} alt="Logo" className="h-8 w-8 object-contain" />
          <span className="font-bold text-primary text-sm">STAFF OPS</span>
        </div>
        <div className="text-xs font-mono text-muted-foreground">
          {time.toLocaleTimeString()}
        </div>
      </div>

      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-white/10 bg-card flex flex-col md:min-h-screen border-b md:border-b-0">
        <div className="hidden md:flex h-20 items-center justify-between px-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img src={logoPng} alt="Logo" className="h-8 w-8 object-contain" />
            <div className="flex flex-col">
              <span className="font-bold text-sm text-primary leading-tight">STAFF</span>
              <span className="font-bold text-sm text-primary leading-tight">OPERATIONS</span>
            </div>
          </div>
        </div>
        
        <div className="hidden md:flex px-6 py-3 border-b border-white/10 bg-white/5">
          <span className="text-sm font-mono text-muted-foreground w-full text-center">
            {time.toLocaleTimeString()}
          </span>
        </div>

        <div className="flex-1 overflow-x-auto md:overflow-y-auto py-2 md:py-6">
          <nav className="flex md:flex-col space-x-2 md:space-x-0 md:space-y-1 px-3">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="hidden md:block p-4 border-t border-white/10">
          <Link href="/" className="flex items-center gap-3 px-3 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-white/5">
            <LogOut className="w-5 h-5" />
            Exit Portal
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-background/50">
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
