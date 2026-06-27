import React, { useState, useEffect, useRef } from 'react';
import './_group.css';
import { MapPin, Calendar, Check, ArrowRight } from 'lucide-react';

// Target Date: July 26, 2026 04:00 AM PHT (UTC+8)
const TARGET_DATE = new Date('2026-07-26T04:00:00+08:00').getTime();

const CircularProgress = ({ value, max, label, color = "#ffc24b" }: { value: number, max: number, label: string, color?: string }) => {
  const size = 160;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / max) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background ring */}
        <svg className="transform -rotate-90 w-full h-full">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1a1c36"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress ring */}
          <circle
            className="timer-ring"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-space text-4xl font-bold text-white tracking-tighter">
            {value.toString().padStart(2, '0')}
          </span>
          <span className="font-bricolage text-[10px] uppercase tracking-[0.2em] text-[#eef0ff]/60 mt-1">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
};

export default function KineticCountdown() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    // Inject fonts just in case _group.css doesn't load early enough
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = TARGET_DATE - now;

      if (distance < 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => {
      clearInterval(interval);
      document.head.removeChild(link);
    };
  }, []);

  const stats = [
    { value: '350+', label: 'Registered' },
    { value: '₱125k', label: 'Raised' },
    { value: '4', label: 'Categories' },
    { value: '400+', label: 'Days Until Event' },
  ];

  const categories = [
    { name: '3KM', price: '₱500', inclusions: ['Race Bib', 'Singlet', 'Finisher Medal', 'E-Certificate'] },
    { name: '5KM', price: '₱700', inclusions: ['Race Bib', 'Singlet', 'Finisher Medal', 'E-Certificate', 'Drawstring Bag'] },
    { name: '10KM', price: '₱900', inclusions: ['Race Bib with RFID', 'Singlet', 'Finisher Medal', 'E-Certificate', 'Drawstring Bag', 'Finisher Shirt'] },
    { name: 'VIP', price: '₱1,500', inclusions: ['Race Bib with RFID', 'Premium Singlet', 'Finisher Medal', 'Printed Certificate', 'Premium Bag', 'Finisher Shirt', 'VIP Lounge Access'] },
  ];

  return (
    <div className="min-h-screen bg-[#0d0f24] text-[#eef0ff] font-bricolage selection:bg-[#ff5d3b] selection:text-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden py-20 px-4">
        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#15173a] via-[#0d0f24] to-[#0d0f24] opacity-80" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#ffc24b] rounded-full blur-[120px] opacity-[0.03] pointer-events-none" />

        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center text-center">
          {/* Logo & Top Label */}
          <div className="mb-12 flex flex-col items-center">
            <div className="w-16 h-16 mb-6 rounded-full bg-[#15173a] border border-[#ffc24b]/20 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#ffc24b" strokeWidth="2" className="w-8 h-8">
                <path d="M2 22L12 2L22 22H2Z" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 12V22" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#15173a]/50 border border-[#eef0ff]/10 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-[#ffc24b] animate-pulse" />
              <span className="font-space text-xs tracking-widest text-[#ffc24b] uppercase font-bold">July 26 · Batangas</span>
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-4 text-white uppercase">
            Fly High For
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffc24b] to-[#ff5d3b]">Charity Run</span>
          </h1>
          
          <p className="text-lg md:text-xl text-[#eef0ff]/60 max-w-2xl mx-auto mb-16">
            Join the Batangas City Supreme Gentlefolks Eagles Club for a day of fitness, community, and giving back.
          </p>

          {/* Countdown Rings */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-12 mb-16">
            <CircularProgress value={timeLeft.days} max={500} label="Days" />
            <CircularProgress value={timeLeft.hours} max={24} label="Hours" />
            <CircularProgress value={timeLeft.minutes} max={60} label="Minutes" />
            <CircularProgress value={timeLeft.seconds} max={60} label="Seconds" color="#ff5d3b" />
          </div>

          {/* CTA */}
          <button className="btn-glow group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white bg-[#ff5d3b] rounded-full overflow-hidden transition-transform hover:scale-105 active:scale-95">
            <span className="absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-black" />
            <span className="relative font-space tracking-widest flex items-center gap-2">
              REGISTER NOW
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 border-y border-[#15173a] bg-[#0a0c1d]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 divide-x-0 md:divide-x divide-[#15173a]">
            {stats.map((stat, i) => (
              <div key={i} className="flex flex-col items-center justify-center text-center px-4">
                <div className="font-space text-4xl md:text-5xl lg:text-6xl font-bold text-[#ffc24b] mb-2">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base text-[#eef0ff]/60 uppercase tracking-widest font-bold">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-32 px-4 relative">
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-black uppercase text-white mb-6">Race Categories</h2>
            <p className="text-[#eef0ff]/60 max-w-2xl mx-auto text-lg">Choose your distance and make a difference. All categories include a race kit and finisher entitlements.</p>
          </div>

          <div className="flex flex-col gap-6">
            {categories.map((cat, i) => (
              <div key={i} className="group flex flex-col md:flex-row items-center justify-between bg-[#15173a]/30 border border-[#15173a] rounded-full p-6 md:p-8 hover:bg-[#15173a]/60 hover:border-[#ffc24b]/30 transition-all cursor-pointer">
                <div className="flex items-center gap-8 md:gap-12 mb-6 md:mb-0 w-full md:w-auto">
                  <div className="w-24 md:w-32 text-center md:text-left shrink-0">
                    <div className="font-space text-4xl md:text-5xl font-bold text-white">{cat.name}</div>
                    <div className="text-[#ffc24b] font-bold text-xl mt-1">{cat.price}</div>
                  </div>
                  
                  <div className="hidden md:flex flex-wrap items-center gap-3">
                    {cat.inclusions.map((item, j) => (
                      <span key={j} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d0f24] border border-[#15173a] text-xs font-medium text-[#eef0ff]/80">
                        <Check className="w-3 h-3 text-[#ffc24b]" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-full md:w-auto md:shrink-0 flex items-center justify-center">
                  <button className="w-full md:w-auto px-8 py-3 rounded-full bg-white text-[#0d0f24] font-bold font-space uppercase tracking-wider hover:bg-[#ffc24b] transition-colors group-hover:scale-105 duration-300">
                    Select
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cause / Event Details Section */}
      <section className="py-32 bg-[#ff5d3b] text-white px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-5xl md:text-7xl font-black uppercase mb-8 leading-none">The<br/>Cause</h2>
            <p className="text-xl md:text-2xl font-medium mb-8 text-white/90 leading-relaxed">
              Every step you take helps fund local community projects in Batangas City. Organized by the Supreme Gentlefolks Eagles Club, this event aims to bring together fitness enthusiasts and philanthropists for a common goal.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-black/20 flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-[#ffc24b]" />
                </div>
                <div>
                  <div className="font-bold text-xl">July 26, 2026</div>
                  <div className="text-white/80">Assembly Time: 04:00 AM</div>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-black/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6 text-[#ffc24b]" />
                </div>
                <div>
                  <div className="font-bold text-xl">Batangas City Sports Coliseum</div>
                  <div className="text-white/80">Batangas City, Philippines</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="aspect-square rounded-3xl overflow-hidden bg-[#0d0f24] border-8 border-white/10 relative">
              <div className="absolute inset-0 opacity-50 bg-[url('https://images.unsplash.com/photo-1551698618-1dfe5d97d256?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center mix-blend-luminosity"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f24] via-transparent to-transparent"></div>
              <div className="absolute bottom-10 left-10 right-10">
                <div className="font-space text-4xl font-bold text-[#ffc24b] mb-2">100%</div>
                <div className="text-xl font-medium">Of proceeds go directly to chosen charities.</div>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-[#ffc24b] rounded-full blur-2xl opacity-40"></div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#0d0f24] border-t border-[#15173a] px-4 text-center">
        <div className="w-12 h-12 mx-auto mb-6 rounded-full bg-[#15173a] flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="#ffc24b" strokeWidth="2" className="w-6 h-6">
            <path d="M2 22L12 2L22 22H2Z" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 12V22" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="font-bold text-xl mb-2 text-white">Fly High For Charity</div>
        <div className="text-[#eef0ff]/40 text-sm">
          © 2026 Batangas City Supreme Gentlefolks Eagles Club. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
