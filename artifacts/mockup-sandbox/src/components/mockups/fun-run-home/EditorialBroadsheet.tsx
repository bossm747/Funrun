import React, { useEffect } from 'react';

const EditorialBroadsheet = () => {
  useEffect(() => {
    // Inject fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#eef0ff] text-[#15173a] font-['Inter',sans-serif] selection:bg-[#ff5d3b] selection:text-white flex flex-col">
      <style dangerouslySetInnerHTML={{ __html: `
        .font-editorial { font-family: 'Playfair Display', Georgia, serif; }
        .text-giant { font-size: clamp(4rem, 18vw, 15rem); line-height: 0.85; letter-spacing: -0.04em; }
        .rule-coral { border-top: 2px solid #ff5d3b; }
        .rule-navy { border-top: 1px solid #15173a; }
      `}} />

      {/* Masthead */}
      <header className="bg-[#15173a] text-[#eef0ff] py-2 px-6 flex justify-between items-center text-xs tracking-widest uppercase font-semibold border-b-4 border-[#ff5d3b]">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-[#ffc24b] rounded-full"></div>
          <span>Batangas City Supreme Gentlefolks Eagles Club</span>
        </div>
        <div>July 26, 2026</div>
      </header>

      {/* Hero Typography */}
      <div className="pt-12 pb-16 px-6 flex-1 flex flex-col justify-center border-b-8 border-[#15173a]">
        <h1 className="font-editorial text-giant font-black text-center text-[#15173a] uppercase mx-auto max-w-full overflow-hidden leading-none">
          Fly High<br/>
          <span className="italic font-light text-[#ff5d3b]">&amp;</span> Charity
        </h1>
        <p className="text-center mt-6 uppercase tracking-[0.2em] font-medium text-sm text-[#15173a]">
          The Official 2026 Fun Run Event
        </p>
      </div>

      <div className="rule-coral w-full"></div>

      {/* Editorial Grid */}
      <main className="grid grid-cols-1 md:grid-cols-3 gap-12 p-12 bg-[#eef0ff]">
        {/* Left Column: The Cause */}
        <div className="col-span-1 border-r border-[#15173a]/20 pr-12">
          <h2 className="font-editorial text-4xl font-bold mb-6 italic">The Cause</h2>
          <p className="text-lg leading-relaxed mb-6 font-medium">
            Join us for a day of fitness, community, and giving back. Every step you take helps fund our educational scholarships and community outreach programs across Batangas.
          </p>
          <div className="rule-navy my-6"></div>
          <div className="space-y-4 text-sm">
            <div>
              <strong className="block uppercase tracking-wider text-xs text-[#ff5d3b] mb-1">Date</strong>
              <span className="font-serif text-xl">Sunday, July 26, 2026</span>
            </div>
            <div>
              <strong className="block uppercase tracking-wider text-xs text-[#ff5d3b] mb-1">Venue</strong>
              <span className="font-serif text-xl">Batangas City Sports Coliseum</span>
            </div>
          </div>
        </div>

        {/* Center Column: Categories */}
        <div className="col-span-1 border-r border-[#15173a]/20 pr-12">
          <h2 className="font-editorial text-4xl font-bold mb-6">Categories</h2>
          <div className="space-y-6">
            {[
              { distance: '3KM', price: '₱500', inclusions: 'Race Bib, Finisher Medal' },
              { distance: '5KM', price: '₱700', inclusions: 'Race Bib, Finisher Medal, Singlet' },
              { distance: '10KM', price: '₱900', inclusions: 'Race Bib, Finisher Medal, Singlet, String Bag' },
              { distance: 'VIP', price: '₱1,500', inclusions: 'All 10K inclusions + VIP Lounge Access & Breakfast' },
            ].map((cat, i) => (
              <div key={i} className="group relative">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-editorial text-2xl font-bold">{cat.distance}</h3>
                  <span className="text-xl font-medium text-[#ff5d3b]">{cat.price}</span>
                </div>
                <p className="text-sm text-[#15173a]/70">{cat.inclusions}</p>
                <div className="rule-navy mt-4 opacity-30"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Stats & CTA */}
        <div className="col-span-1 flex flex-col justify-between">
          <div>
            <h2 className="font-editorial text-4xl font-bold mb-6 italic">Impact</h2>
            <div className="grid grid-cols-2 gap-8">
              {[
                { value: '350+', label: 'Registered' },
                { value: '₱125k', label: 'Raised' },
                { value: '4', label: 'Categories' },
                { value: '400+', label: 'Days Until Event' },
              ].map((stat, i) => (
                <div key={i}>
                  <div className="font-editorial text-4xl font-black text-[#15173a]">{stat.value}</div>
                  <div className="text-xs uppercase tracking-widest text-[#ff5d3b] font-bold mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 bg-[#15173a] p-8 text-center text-[#eef0ff]">
            <h3 className="font-editorial text-2xl mb-4">Ready to run?</h3>
            <button className="w-full bg-[#ff5d3b] text-white uppercase tracking-widest text-sm font-bold py-4 hover:bg-[#ffc24b] hover:text-[#15173a] transition-colors duration-300">
              Register Now
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#15173a] text-[#eef0ff] py-12 px-12 border-t-8 border-[#ffc24b]">
        <div className="flex justify-between items-end">
          <div className="font-editorial text-5xl font-black italic max-w-md leading-none">
            Make every step count.
          </div>
          <div className="text-right text-sm uppercase tracking-widest opacity-60">
            © 2026 Batangas City Supreme<br/>Gentlefolks Eagles Club
          </div>
        </div>
      </footer>
    </div>
  );
};

export default EditorialBroadsheet;
