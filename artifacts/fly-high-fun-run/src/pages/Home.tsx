import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";
import { Calendar, MapPin, Trophy, Users, Heart, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden flex-1 flex flex-col justify-center">
        {/* Background elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay pointer-events-none" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="mb-8 relative"
            >
              <div className="absolute -inset-8 bg-primary/20 blur-3xl rounded-full" />
              <img src={logoPng} alt="Eagles Club" className="w-48 h-48 md:w-64 md:h-64 object-contain relative z-10 drop-shadow-2xl" />
            </motion.div>
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-foreground via-primary to-accent mb-4 tracking-tighter uppercase">
                Fly High
                <span className="block text-3xl md:text-5xl lg:text-6xl text-foreground mt-2 tracking-normal">For Charity</span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground font-medium tracking-wide font-mono mb-8">
                RUN &bull; RECONNECT &bull; RESTORE
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 mb-16"
            >
              <Button asChild size="lg" className="h-14 px-8 text-lg font-bold rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_40px_-10px_hsl(var(--primary))] transition-all hover:scale-105">
                <Link href="/register">Register Now <ArrowRight className="ml-2 w-5 h-5" /></Link>
              </Button>
            </motion.div>
            
            {/* Live Stats */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto w-full"
            >
              {[
                { label: "Registered", value: "350+", icon: Users },
                { label: "Raised", value: "₱125k", icon: Heart },
                { label: "Categories", value: "4", icon: Trophy },
                { label: "Days Left", value: "400+", icon: Calendar },
              ].map((stat, i) => (
                <div key={i} className="bg-card/50 backdrop-blur-sm border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                  <stat.icon className="w-6 h-6 text-primary mb-2" />
                  <span className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Details Section */}
      <section id="about" className="py-24 bg-card relative">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 text-foreground">The Cause</h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Join the Batangas City Supreme Gentlefolks Eagles Club for our signature annual event. Every step you take helps restore our local communities and supports vital charity initiatives across Batangas.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Date & Time</h3>
                    <p className="text-muted-foreground">July 26, 2026 &bull; 4:00 AM Call Time</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Venue</h3>
                    <p className="text-muted-foreground">Batangas City Sports Coliseum</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden">
                <img src="https://images.unsplash.com/photo-1552674605-15c82531e21b?auto=format&fit=crop&q=80" alt="Runners" className="object-cover w-full h-full opacity-80" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-24 bg-background relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-foreground">Race Categories</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Choose your distance and rise to the challenge. All categories include a race kit with singlet, bib, and finisher medal.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              { dist: "3KM", price: "500", desc: "Perfect for beginners and families", inclusions: ["Singlet", "Race Bib", "Finisher Medal"] },
              { dist: "5KM", price: "700", desc: "A great challenge for casual runners", inclusions: ["Singlet", "Race Bib", "Finisher Medal", "Snacks"] },
              { dist: "10KM", price: "900", desc: "Push your limits to the next level", inclusions: ["Singlet", "Race Bib", "Finisher Medal", "Certificate", "Snacks"] },
              { dist: "VIP", price: "1,500", desc: "The ultimate charity run experience", inclusions: ["Premium Singlet", "VIP Bib", "Finisher Medal", "Certificate", "Neck Tube", "VIP Lounge Access"] },
            ].map((cat, i) => (
              <div key={i} className="bg-card border border-white/10 rounded-2xl p-6 flex flex-col hover:border-primary/50 transition-colors">
                <h3 className="text-3xl font-black text-primary font-serif mb-2">{cat.dist}</h3>
                <p className="text-2xl font-bold text-foreground mb-4">₱{cat.price}</p>
                <p className="text-sm text-muted-foreground mb-6 flex-1">{cat.desc}</p>
                <ul className="space-y-2 mb-8 text-sm">
                  {cat.inclusions.map((inc, j) => (
                    <li key={j} className="flex items-center gap-2 text-foreground/80">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                      {inc}
                    </li>
                  ))}
                </ul>
                <Button asChild variant={cat.dist === "VIP" ? "default" : "outline"} className="w-full">
                  <Link href="/register">Select {cat.dist}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
