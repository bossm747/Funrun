import { Link } from "wouter";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";

export function Footer() {
  return (
    <footer className="bg-card border-t border-white/10 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-6">
              <img src={logoPng} alt="Eagles Club Logo" className="h-12 w-12 object-contain" />
              <div className="flex flex-col">
                <span className="font-serif font-bold text-lg leading-tight tracking-tight text-primary">FLY HIGH</span>
                <span className="text-xs text-muted-foreground tracking-widest font-mono">FOR CHARITY</span>
              </div>
            </Link>
            <p className="text-muted-foreground max-w-sm">
              Batangas City Supreme Gentlefolks Eagles Club's signature annual event. Run, reconnect, and restore for a cause.
            </p>
          </div>
          <div>
            <h4 className="font-serif font-bold text-lg mb-6 text-foreground">Quick Links</h4>
            <ul className="space-y-4">
              <li><Link href="/register" className="text-muted-foreground hover:text-primary transition-colors">Register</Link></li>
              <li><Link href="/#categories" className="text-muted-foreground hover:text-primary transition-colors">Categories</Link></li>
              <li><Link href="/#schedule" className="text-muted-foreground hover:text-primary transition-colors">Schedule</Link></li>
              <li><Link href="/#faq" className="text-muted-foreground hover:text-primary transition-colors">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif font-bold text-lg mb-6 text-foreground">Contact</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li>Batangas City, Philippines</li>
              <li>July 26, 2026</li>
              <li>support@flyhighfunrun.com</li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-white/10 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Batangas City Supreme Gentlefolks Eagles Club. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
