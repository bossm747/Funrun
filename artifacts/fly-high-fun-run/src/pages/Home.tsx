import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RunningScene } from "@/components/three/RunningScene";
import logoPng from "@assets/IMG_6497_Background_Removed_1782533412177.png";
import { Calendar, MapPin, Trophy, Users, Heart, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0a0c20" }}>

      {/* ── 3D canvas — fixed full-screen background ── */}
      <div
        className="fixed inset-0 z-0"
        style={{ pointerEvents: "none" }}
        aria-hidden="true"
      >
        <RunningScene />
      </div>

      {/* ── Page content above canvas ── */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        {/* ───── Hero ─────
            Text sits in the top 55% of viewport.
            Runners animate on the track in the bottom 40% (visible through transparent bottom).
        ───── */}
        <section className="relative min-h-screen flex flex-col pt-24 pb-0">

          {/* Content: fills top portion */}
          <div className="container mx-auto px-4 flex-1 flex flex-col items-center text-center justify-start py-8">

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="mb-5 relative"
            >
              <div className="absolute -inset-6 bg-primary/20 blur-3xl rounded-full" />
              <img
                src={logoPng}
                alt="Eagles Club"
                className="w-28 h-28 md:w-36 md:h-36 object-contain relative z-10 drop-shadow-2xl"
              />
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="mb-2"
            >
              <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-primary to-accent tracking-tighter uppercase leading-none">
                Fly High
              </h1>
              <p className="text-2xl md:text-4xl lg:text-5xl font-bold text-foreground mt-1 tracking-wide">
                For Charity
              </p>
            </motion.div>

            <motion.p
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="text-sm md:text-base text-muted-foreground font-medium tracking-[0.25em] font-mono mb-6 uppercase"
            >
              Run &bull; Reconnect &bull; Restore
            </motion.p>

            {/* Stats row */}
            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="grid grid-cols-4 gap-3 mb-6 w-full max-w-2xl"
            >
              {[
                { label: "Registered", value: "350+", icon: Users },
                { label: "Raised", value: "₱125k", icon: Heart },
                { label: "Categories", value: "4", icon: Trophy },
                { label: "Days Left", value: "28", icon: Calendar },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="backdrop-blur-md rounded-xl p-3 flex flex-col items-center"
                  style={{
                    background: "rgba(21,23,58,0.60)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <stat.icon className="w-4 h-4 text-primary mb-1" />
                  <span className="text-lg md:text-2xl font-bold text-foreground leading-none">
                    {stat.value}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.6 }}
            >
              <Button
                asChild
                size="lg"
                className="h-13 px-10 text-lg font-bold rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_48px_-8px_hsl(var(--primary))] transition-all hover:scale-105"
              >
                <Link href="/register">
                  Register Now <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </motion.div>

            {/* Scroll hint */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
              className="mt-5 text-[11px] text-muted-foreground/50 tracking-widest uppercase font-mono animate-bounce"
            >
              scroll to run ↓
            </motion.p>
          </div>

          {/* Bottom fade — blends hero into the 3D track below */}
          <div
            className="h-24 pointer-events-none"
            style={{
              background: "linear-gradient(to bottom, transparent, #0a0c20)",
            }}
          />
        </section>

        {/* ───── The Cause ───── */}
        <section
          id="about"
          className="py-24 relative"
          style={{ background: "rgba(13,15,35,0.97)", backdropFilter: "blur(4px)" }}
        >
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 text-foreground">
                  The Cause
                </h2>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  Join the Batangas City Supreme Gentlefolks Eagles Club for our
                  signature annual event. Every step you take helps restore our
                  local communities and supports vital charity initiatives across
                  Batangas.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">Date &amp; Time</h3>
                      <p className="text-muted-foreground">
                        July 26, 2026 &bull; 4:00 AM Call Time
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">Venue</h3>
                      <p className="text-muted-foreground">
                        Batangas City Sports Coliseum
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden ring-1 ring-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1552674605-15c82531e21b?auto=format&fit=crop&q=80"
                    alt="Runners"
                    className="object-cover w-full h-full opacity-80"
                  />
                </div>
                <div
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(13,15,35,0.7) 0%, transparent 60%)",
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ───── Race Categories ───── */}
        <section
          id="categories"
          className="py-24 relative"
          style={{ background: "rgba(10,12,32,0.98)", backdropFilter: "blur(4px)" }}
        >
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-foreground">
                Race Categories
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Choose your distance and rise to the challenge. All categories
                include a race kit with singlet, bib, and finisher medal.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {[
                {
                  dist: "3KM",
                  price: "500",
                  desc: "Perfect for beginners and families",
                  inclusions: ["Singlet", "Race Bib", "Finisher Medal"],
                },
                {
                  dist: "5KM",
                  price: "700",
                  desc: "A great challenge for casual runners",
                  inclusions: ["Singlet", "Race Bib", "Finisher Medal", "Snacks"],
                },
                {
                  dist: "10KM",
                  price: "900",
                  desc: "Push your limits to the next level",
                  inclusions: [
                    "Singlet",
                    "Race Bib",
                    "Finisher Medal",
                    "Certificate",
                    "Snacks",
                  ],
                },
                {
                  dist: "VIP",
                  price: "1,500",
                  desc: "The ultimate charity run experience",
                  inclusions: [
                    "Premium Singlet",
                    "VIP Bib",
                    "Finisher Medal",
                    "Certificate",
                    "Neck Tube",
                    "VIP Lounge Access",
                  ],
                },
              ].map((cat, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 20, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className="rounded-2xl p-6 flex flex-col hover:ring-1 hover:ring-primary/50 transition-all"
                  style={{
                    background: "rgba(21,23,58,0.7)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <h3 className="text-3xl font-black text-primary font-serif mb-2">
                    {cat.dist}
                  </h3>
                  <p className="text-2xl font-bold text-foreground mb-4">
                    ₱{cat.price}
                  </p>
                  <p className="text-sm text-muted-foreground mb-6 flex-1">
                    {cat.desc}
                  </p>
                  <ul className="space-y-2 mb-8 text-sm">
                    {cat.inclusions.map((inc, j) => (
                      <li
                        key={j}
                        className="flex items-center gap-2 text-foreground/80"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                        {inc}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    variant={cat.dist === "VIP" ? "default" : "outline"}
                    className="w-full"
                  >
                    <Link href="/register">Select {cat.dist}</Link>
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
