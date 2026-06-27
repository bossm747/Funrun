import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src={logoPng} alt="Eagles Club Logo" className="h-12 w-12 object-contain" />
          <div className="flex flex-col">
            <span className="font-serif font-bold text-lg leading-tight tracking-tight text-primary">FLY HIGH</span>
            <span className="text-xs text-muted-foreground tracking-widest font-mono">FUN RUN 2026</span>
          </div>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <Link href="/staff" className="text-sm font-medium text-accent hover:text-accent/80 transition-colors">Staff Portal</Link>
          <Link href="/#about" className="text-sm font-medium hover:text-primary transition-colors">About</Link>
          <Link href="/#categories" className="text-sm font-medium hover:text-primary transition-colors">Categories</Link>
          <Link href="/#schedule" className="text-sm font-medium hover:text-primary transition-colors">Schedule</Link>
          <Link href="/#faq" className="text-sm font-medium hover:text-primary transition-colors">FAQ</Link>
          <Button asChild className="rounded-full px-8 bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/register">Register Now</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
