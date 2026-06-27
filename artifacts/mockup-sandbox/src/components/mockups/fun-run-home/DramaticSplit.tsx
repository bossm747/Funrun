import React, { useEffect } from 'react';
import { ArrowRight, Calendar, MapPin, Medal, Target, Users, Clock } from 'lucide-react';

export default function DramaticSplit() {
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Inter:wght@400;500;600&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <div className="min-h-screen text-[#eef0ff] font-['Inter',sans-serif] bg-[#15173a] selection:bg-[#ff5d3b] selection:text-white">
      {/* Hero Section - 100vh */}
      <div className="h-screen w-full flex flex-col md:flex-row relative">
        {/* Left Side: 60% Image + Text */}
        <div className="relative w-full md:w-[60%] h-[60vh] md:h-full flex flex-col justify-end p-8 md:p-16 lg:p-24 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="/__mockup/images/runners-dramatic.jpg" 
              alt="Runners" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#15173a] via-[#15173a]/60 to-transparent"></div>
            <div className="absolute inset-0 bg-[#ff5d3b]/10 mix-blend-overlay"></div>
          </div>
          
          <div className="relative z-10 flex flex-col gap-6 md:gap-12 mt-auto">
            <div className="flex flex-col">
              <span className="text-[#ffc24b] tracking-widest uppercase font-bold text-sm md:text-base mb-4">Batangas City • July 26, 2026</span>
              <h1 className="font-['Bricolage_Grotesque',sans-serif] text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-extrabold leading-[0.9] text-white uppercase tracking-tighter">
                Fly High<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-[#ff5d3b]">For Charity</span><br/>
                Fun Run
              </h1>
            </div>
            
            <button className="group relative w-full sm:w-auto self-start overflow-hidden rounded-full bg-[#ff5d3b] text-white font-bold uppercase tracking-widest text-sm md:text-base px-8 py-4 md:px-12 md:py-6 transition-all hover:bg-white hover:text-[#15173a]">
              <span className="relative z-10 flex items-center justify-center gap-3">
                Register Now
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </div>
        </div>

        {/* Right Side: 40% Content */}
        <div className="w-full md:w-[40%] bg-[#15173a] flex flex-col justify-between p-8 md:p-16 lg:p-24 border-t md:border-t-0 md:border-l border-white/10">
          
          {/* Logo Area */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#ffc24b]/10 flex items-center justify-center border border-[#ffc24b]/20">
              <svg className="w-8 h-8 text-[#ffc24b]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
                <path d="M4.5 12c0 4.14 3.36 7.5 7.5 7.5s7.5-3.36 7.5-7.5-3.36-7.5-7.5-7.5C7.86 4.5 4.5 7.86 4.5 12zm7.5-5.5c3.03 0 5.5 2.47 5.5 5.5s-2.47 5.5-5.5 5.5-5.5-2.47-5.5-5.5 2.47-5.5 5.5-5.5z" opacity="0.3" />
                <path d="M12 8l-4 4h3v4h2v-4h3z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-white/50 uppercase tracking-widest font-bold">Presented by</p>
              <h3 className="font-['Bricolage_Grotesque',sans-serif] font-bold text-lg leading-tight">Batangas City Supreme<br/>Gentlefolks Eagles Club</h3>
            </div>
          </div>

          {/* Stats List */}
          <div className="flex flex-col gap-8 my-12 md:my-0">
            {[
              { icon: Users, label: "Registered", value: "350+" },
              { icon: Target, label: "Raised for Charity", value: "₱125k" },
              { icon: Medal, label: "Race Categories", value: "4" },
              { icon: Clock, label: "Days Until Event", value: "400+" },
            ].map((stat, i) => (
              <div key={i} className="flex items-center gap-6 group">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center transition-colors group-hover:bg-[#ff5d3b]/20 group-hover:text-[#ff5d3b]">
                  <stat.icon className="w-5 h-5 text-white/50 group-hover:text-[#ff5d3b] transition-colors" />
                </div>
                <div>
                  <div className="font-['Bricolage_Grotesque',sans-serif] text-3xl font-bold tracking-tight text-white group-hover:text-[#ffc24b] transition-colors">{stat.value}</div>
                  <div className="text-sm text-white/50 font-medium uppercase tracking-wider">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Scroll Indicator */}
          <div className="hidden md:flex flex-col items-center gap-2 self-start opacity-50 animate-pulse">
            <span className="text-[10px] uppercase tracking-[0.2em] [writing-mode:vertical-rl] rotate-180">Scroll</span>
            <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent"></div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-24 md:py-32">
        
        {/* The Cause & Details */}
        <div className="grid md:grid-cols-2 gap-16 mb-32">
          <div>
            <h2 className="font-['Bricolage_Grotesque',sans-serif] text-4xl md:text-5xl font-bold mb-6 text-white">Run with Purpose.</h2>
            <p className="text-lg text-[#eef0ff]/70 leading-relaxed mb-8">
              Join us for a day of fitness, community, and giving back. Every stride you take helps fund local educational initiatives and health programs in Batangas City. This isn't just a race; it's a movement to elevate our community.
            </p>
            <div className="flex flex-col gap-6">
              <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
                <Calendar className="w-6 h-6 text-[#ff5d3b] shrink-0" />
                <div>
                  <h4 className="font-bold text-white mb-1">July 26, 2026</h4>
                  <p className="text-sm text-white/60">Assembly Time: 4:00 AM<br/>Gun Start: 5:00 AM</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
                <MapPin className="w-6 h-6 text-[#ffc24b] shrink-0" />
                <div>
                  <h4 className="font-bold text-white mb-1">Batangas City Sports Coliseum</h4>
                  <p className="text-sm text-white/60">Start and Finish Line<br/>Ample parking available</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative h-64 md:h-auto rounded-3xl overflow-hidden border border-white/10 group">
             <div className="absolute inset-0 bg-[#ff5d3b]/20 z-10 group-hover:bg-transparent transition-colors duration-500"></div>
             <img src="/__mockup/images/runners-dramatic.jpg" alt="Charity" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100" />
          </div>
        </div>

        {/* Race Categories */}
        <div>
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div>
              <h2 className="font-['Bricolage_Grotesque',sans-serif] text-4xl md:text-5xl font-bold text-white mb-2">Race Categories</h2>
              <p className="text-[#eef0ff]/60">Choose your distance. Push your limits.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { dist: "3KM", price: "500", color: "from-blue-500/20 to-transparent", border: "border-blue-500/30", text: "text-blue-400", inclusions: ["Race Bib", "Singlet", "Finisher Medal", "Hydration"] },
              { dist: "5KM", price: "700", color: "from-emerald-500/20 to-transparent", border: "border-emerald-500/30", text: "text-emerald-400", inclusions: ["Race Bib", "Singlet", "Finisher Medal", "Hydration", "E-Certificate"] },
              { dist: "10KM", price: "900", color: "from-[#ff5d3b]/20 to-transparent", border: "border-[#ff5d3b]/30", text: "text-[#ff5d3b]", inclusions: ["Race Bib with Timing Chip", "Singlet", "Finisher Medal", "Hydration", "E-Certificate", "Finisher Shirt"] },
              { dist: "VIP", price: "1,500", color: "from-[#ffc24b]/20 to-transparent", border: "border-[#ffc24b]/30", text: "text-[#ffc24b]", inclusions: ["Everything in 10KM", "VIP Lounge Access", "Breakfast Buffet", "Exclusive Jacket", "Priority Parking"] }
            ].map((cat, i) => (
              <div key={i} className={`flex flex-col p-8 rounded-3xl bg-gradient-to-b ${cat.color} border ${cat.border} bg-[#15173a] hover:-translate-y-2 transition-transform duration-300`}>
                <div className={`font-['Bricolage_Grotesque',sans-serif] text-5xl font-bold ${cat.text} mb-2`}>{cat.dist}</div>
                <div className="text-3xl font-bold text-white mb-8">₱{cat.price}</div>
                
                <div className="flex-1 flex flex-col gap-4 mb-8">
                  <div className="text-xs uppercase tracking-widest text-white/40 font-bold mb-2">Inclusions</div>
                  {cat.inclusions.map((inc, j) => (
                    <div key={j} className="flex items-center gap-3 text-sm text-[#eef0ff]/80">
                      <div className={`w-1.5 h-1.5 rounded-full bg-current ${cat.text}`}></div>
                      {inc}
                    </div>
                  ))}
                </div>

                <button className="w-full py-4 rounded-xl bg-white/5 hover:bg-white text-white hover:text-[#15173a] font-semibold transition-colors mt-auto">
                  Select {cat.dist}
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
