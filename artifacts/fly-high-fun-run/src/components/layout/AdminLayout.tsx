import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, CreditCard, ScanLine, Ticket, Megaphone, HandHeart, FileText, Package, Award, LogOut } from "lucide-react";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/participants", label: "Participants", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/checkin", label: "Check-in", icon: ScanLine },
  { href: "/admin/raffle", label: "Raffle", icon: Ticket },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/sponsors", label: "Sponsors", icon: HandHeart },
  { href: "/admin/merchandise", label: "Merchandise", icon: Package },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/reports", label: "Reports", icon: FileText },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-card hidden md:flex flex-col">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <Link href="/admin" className="flex items-center gap-3">
            <img src={logoPng} alt="Logo" className="h-8 w-8 object-contain" />
            <span className="font-serif font-bold text-lg text-primary">Admin Command</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-6">
          <nav className="space-y-1 px-3">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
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
        <div className="p-4 border-t border-white/10">
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-white/5">
            <LogOut className="w-5 h-5" />
            Back to Site
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="h-20 border-b border-white/10 bg-background/50 backdrop-blur-sm flex items-center px-8 md:hidden">
          <span className="font-serif font-bold text-lg text-primary">Admin Command</span>
        </div>
        <div className="flex-1 p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
