import React, { useState, useRef, useEffect, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Memory } from '../data';

gsap.registerPlugin(ScrollTrigger);

interface OverlayProps {
  hasAccepted: boolean;
  isSiteUnlocked: boolean;
  onAccept: () => void;
  activeMemory: Memory | null;
  setActiveMemory: (memory: Memory) => void;
  memories: Memory[];
}

// --- Components ---

interface PolaroidCardProps {
  src: string;
  index: number;
  onClick: (e: React.MouseEvent<HTMLDivElement>, src: string) => void;
}

const PolaroidCard: React.FC<PolaroidCardProps> = ({ src, index, onClick }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Tilt Effect Logic
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;

    gsap.to(cardRef.current, {
      rotationY: x * 15, // Tilt intensity
      rotationX: -y * 15,
      scale: 1.05,
      boxShadow: "0 20px 40px rgba(255, 255, 255, 0.6), 0 0 20px rgba(255, 255, 255, 0.4)", // White outer glow
      transformPerspective: 1000,
      duration: 0.4,
      ease: "power2.out"
    });
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotationY: 0,
      rotationX: 0,
      scale: 1,
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      duration: 0.5,
      ease: "elastic.out(1, 0.75)"
    });
  };

  return (
    <div 
      ref={cardRef}
      className="polaroid-item reveal-item relative bg-white p-3 pb-12 shadow-md rounded-sm cursor-zoom-in transform transition-all will-change-transform opacity-0"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => onClick(e, src)}
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-100 border border-gray-100 relative">
        {isLoading && (
          <div className="absolute inset-0 bg-gradient-to-r from-pink-100 via-white to-pink-100 animate-shimmer bg-[length:200%_100%]" />
        )}
        <img 
          src={src} 
          alt={`Memory ${index}`} 
          className={`w-full h-full object-cover pointer-events-none transition-opacity duration-700 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
          onLoad={() => setIsLoading(false)}
        />
      </div>
      <div className="absolute bottom-2 left-0 right-0 text-center">
        <span className="font-['Caveat'] text-2xl text-gray-700">
           Memory #{index + 1}
        </span>
      </div>
    </div>
  );
};

// --- Main Overlay ---

export const Overlay: React.FC<OverlayProps> = ({ 
  hasAccepted, 
  isSiteUnlocked, 
  onAccept, 
  activeMemory, 
  setActiveMemory,
  memories 
}) => {
  const noBtnRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const galleryGridRef = useRef<HTMLDivElement>(null);
  const modalListRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLImageElement>(null);
  const lightboxBackdropRef = useRef<HTMLDivElement>(null);

  const [noText, setNoText] = useState("No");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showScrollIndicator, setShowScrollIndicator] = useState(false);
  const [isNoBtnFixed, setIsNoBtnFixed] = useState(false);
  
  // Lightbox State
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  
  // System Logs State
  const [logs, setLogs] = useState<{id: number, text: string, top: string, left: string}[]>([]);

  // Programmatically sort memories for the archive
  const sortedMemories = useMemo(() => {
    // Defines the precise order required
    const orderMap: Record<string, number> = {
      "valentine-main": 0,
      "month10": 1,
      "month9": 2,
      "month8": 3,
      "month7": 4,
      "month6": 5,
      "month5": 6,
      "month4": 7,
      "birthday19": 8,
      "month3": 9,
      "month2": 10,
      "month1": 11
    };

    return [...memories].sort((a, b) => {
      const orderA = orderMap[a.id] ?? 99;
      const orderB = orderMap[b.id] ?? 99;
      return orderA - orderB;
    });
  }, [memories]);

  // System Logs Effect
  useEffect(() => {
    if (!isSiteUnlocked) return;

    // Specific Valentine's Tech Logs
    const logMessages = [
      "AJ.exe loves Jilliann",
      "Status: Deeply in love",
      "System: Heartbeat stable at 120bpm",
      "Loading memories...",
      "Optimizing memories for Jilliann...",
      "Cache: Filled with Love",
      "Analyzing Cuteness... 100%",
      "Error: Cannot stop thinking about her"
    ];

    const interval = setInterval(() => {
      const newLog = {
        id: Date.now(),
        text: logMessages[Math.floor(Math.random() * logMessages.length)],
        top: `${Math.random() * 80 + 10}%`,
        left: `${Math.random() * 80 + 10}%`,
      };

      setLogs(prev => [...prev.slice(-4), newLog]); // Keep last 5 logs
    }, 2000);

    return () => clearInterval(interval);
  }, [isSiteUnlocked]);

  // Animate Main Card Entrance
  useEffect(() => {
    if (isSiteUnlocked && cardRef.current) {
      gsap.fromTo(cardRef.current, 
        { 
          opacity: 0, 
          y: 100,
          scale: 0.95
        },
        { 
          opacity: 1, 
          y: 0, 
          scale: 1,
          duration: 1.5, 
          ease: "power3.out",
          delay: 0.5
        }
      );
    }
  }, [isSiteUnlocked]);

  // Check Scroll Logic for Indicator
  const checkScroll = () => {
    if (contentRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
      // Show if content is taller than container AND we haven't scrolled much yet
      const isScrollable = scrollHeight > clientHeight + 20; // +20 buffer
      const isAtTop = scrollTop < 50;
      setShowScrollIndicator(isScrollable && isAtTop);
    }
  };

  // Setup GSAP ScrollTrigger for Reveal Animations & Page Transitions
  useEffect(() => {
    if (!isSiteUnlocked || !activeMemory || !contentRef.current) return;

    // 1. Reset Scroll Position immediately
    contentRef.current.scrollTop = 0;

    // 2. Kill old ScrollTriggers
    ScrollTrigger.getAll().forEach(t => t.kill());
    
    // 3. Carousel Entry Animation (Slide in from Right)
    gsap.fromTo(contentRef.current,
      { x: 50, opacity: 0 },
      { 
        x: 0, 
        opacity: 1, 
        duration: 0.5, 
        ease: "power2.out",
        clearProps: "x"
      }
    );

    // 4. Special Valentine Title Animations
    if (activeMemory.type === 'valentine') {
      const tl = gsap.timeline();
      
      // "Happy" - Fade in and slide down (modified from -30 to 20 to avoid clipping)
      tl.fromTo(".v-happy", 
        { y: 20, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1.2, ease: "power3.out" },
        "+=0.2"
      );
      
      // "Valentine's Day" - Fade in and slide up
      tl.fromTo(".v-main", 
        { y: 20, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1.0, ease: "power2.out" },
        "-=0.8"
      );
      
      // "Signature" - Reveal
      tl.fromTo(".v-sig", 
        { opacity: 0, scaleX: 0.8 }, 
        { opacity: 1, scaleX: 1, duration: 1, ease: "power2.out" },
        "-=0.4"
      );
    }
    
    // 5. Check for scroll indicator after render
    setTimeout(checkScroll, 100);

    // 6. Setup Reveal Animations for internal content (common for both types)
    const elements = contentRef.current.querySelectorAll('.reveal-item');
    
    ScrollTrigger.defaults({
      scroller: contentRef.current
    });

    elements.forEach((el) => {
      gsap.fromTo(el, 
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%", 
            toggleActions: "play none none reverse"
          }
        }
      );
    });
    
    ScrollTrigger.refresh();

  }, [activeMemory, isSiteUnlocked]);

  // Handle Scroll Event
  const handleScroll = () => {
    checkScroll();
  };

  // Handle Modal Open Animation
  useEffect(() => {
    if (isMenuOpen && modalListRef.current) {
      const items = modalListRef.current.children;
      gsap.fromTo(items, 
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.05, duration: 0.5, ease: "back.out(1.7)" }
      );
    }
  }, [isMenuOpen]);

  // Lightbox Animation Logic
  useEffect(() => {
    if (lightboxImg && lightboxRef.current && originRect && lightboxBackdropRef.current) {
      // Open Animation
      const finalRect = lightboxRef.current.getBoundingClientRect();
      const x = originRect.left + originRect.width / 2 - (finalRect.left + finalRect.width / 2);
      const y = originRect.top + originRect.height / 2 - (finalRect.top + finalRect.height / 2);
      const scale = originRect.width / finalRect.width;

      // Backdrop fade (Blur 15px)
      gsap.fromTo(lightboxBackdropRef.current, 
        { opacity: 0, backdropFilter: "blur(0px)" },
        { opacity: 1, backdropFilter: "blur(15px)", duration: 0.5 }
      );

      // Image Fly-In (FLIP)
      gsap.from(lightboxRef.current, {
        x: x,
        y: y,
        scale: scale,
        opacity: 0.5,
        duration: 0.6,
        ease: "power4.out"
      });
    }
  }, [lightboxImg, originRect]);

  const closeLightbox = () => {
    if (lightboxRef.current && originRect && lightboxBackdropRef.current) {
      const finalRect = lightboxRef.current.getBoundingClientRect();
      const x = originRect.left + originRect.width / 2 - (finalRect.left + finalRect.width / 2);
      const y = originRect.top + originRect.height / 2 - (finalRect.top + finalRect.height / 2);
      const scale = originRect.width / finalRect.width;

      // Backdrop fade out
      gsap.to(lightboxBackdropRef.current, {
        opacity: 0,
        backdropFilter: "blur(0px)",
        duration: 0.4
      });

      // Image Fly-Back
      gsap.to(lightboxRef.current, {
        x: x,
        y: y,
        scale: scale,
        opacity: 0,
        duration: 0.4,
        ease: "power2.inOut",
        onComplete: () => {
          setLightboxImg(null);
          setOriginRect(null);
        }
      });
    } else {
      setLightboxImg(null);
    }
  };

  // Keyboard support for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxImg) {
        closeLightbox();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImg]);
  
  // Mobile Swipe to Close
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const currentY = e.targetTouches[0].clientY;
    const diff = currentY - touchStart;
    
    // Swipe down threshold
    if (diff > 70) {
      closeLightbox();
      setTouchStart(null);
    }
  };

  // Handle Memory Switching with Carousel Effect (Slide Out Left)
  const handleMemorySwitch = (memory: Memory) => {
    setIsMenuOpen(false);
    if (activeMemory?.id === memory.id || !contentRef.current) return;

    // Slide Out Left
    gsap.to(contentRef.current, {
      x: -50,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      onComplete: () => {
        setActiveMemory(memory);
        // The Entry animation (Slide In Right) is handled by the useEffect dependent on activeMemory
      }
    });
  };

  const handleNoInteraction = (e?: React.SyntheticEvent) => {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    if (!noBtnRef.current) return;

    // Set fixed state to true on first interaction to allow free movement
    if (!isNoBtnFixed) setIsNoBtnFixed(true);

    const texts = ["Nice try!", "Nope!", "Click Yes!", "Too slow!", "Not an option", "Try again!", "Seriously?"];
    const randomText = texts[Math.floor(Math.random() * texts.length)];
    setNoText(randomText);

    const buttonWidth = noBtnRef.current.offsetWidth;
    const buttonHeight = noBtnRef.current.offsetHeight;
    
    // Determine boundaries
    const padding = 20;
    const maxX = window.innerWidth - buttonWidth - padding;
    const maxY = window.innerHeight - buttonHeight - padding;
    
    const randomX = Math.max(padding, Math.random() * maxX);
    const randomY = Math.max(padding, Math.random() * maxY);

    const isMobile = window.innerWidth < 768;

    if (isMobile) {
      // Mobile: Shrink to 0, move hidden, reappear
      gsap.to(noBtnRef.current, {
        scale: 0,
        opacity: 0,
        duration: 0.2,
        onComplete: () => {
          if (noBtnRef.current) {
            gsap.set(noBtnRef.current, { left: randomX, top: randomY, x: 0, y: 0 });
            gsap.to(noBtnRef.current, {
              scale: 1,
              opacity: 1,
              duration: 0.4,
              delay: 0.1, // Short delay before reappearing
              ease: "back.out(1.7)"
            });
          }
        }
      });
    } else {
      // Desktop: Fly to new position
      gsap.to(noBtnRef.current, {
        left: randomX,
        top: randomY,
        x: 0, 
        y: 0,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>, src: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setOriginRect(rect);
    setLightboxImg(src);
  };

  // Render Content Function
  const renderContent = (data: Memory) => {
    if (data.type === 'valentine') {
      return (
        <div className="flex flex-col items-center justify-center min-h-full w-full text-center py-10 relative">
          
          {/* Header Date */}
          <span className="reveal-item text-[#a85d75] tracking-[0.3em] text-sm uppercase font-bold mb-8 opacity-80 block">
            {new Date(data.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          
          {/* Main Title Structure */}
          <h1 className="main-title flex flex-col items-center w-full break-keep overflow-wrap-anywhere mb-6 relative z-10 box-border">
            <span 
              className="title-happy v-happy block w-full text-center text-[#ff8da1] leading-none mb-2"
              style={{ 
                fontFamily: "'Great Vibes', cursive", 
                fontSize: "clamp(2.5rem, 12vw, 6rem)", 
                textShadow: "3px 3px 6px rgba(255, 182, 193, 0.4)"
              }}
            >
              Happy
            </span>
            <span 
              className="title-vday v-main block w-full text-center text-[#8b3d55] font-bold uppercase tracking-widest leading-none"
              style={{ 
                fontFamily: "'Cormorant Garamond', serif", 
                fontSize: "clamp(2rem, 8vw, 4.5rem)",
              }}
            >
              Valentine's Day
            </span>
          </h1>

          {/* Signature with Divider */}
          <div className="v-sig flex flex-col items-center justify-center gap-3 mb-10 w-full max-w-sm mx-auto opacity-0">
             <div className="h-px w-full bg-[#a85d75]/30"></div>
             <span className="font-serif italic text-xl md:text-2xl text-[#a85d75] tracking-wide">For: Jilliann Rein</span>
             <div className="h-px w-full bg-[#a85d75]/30"></div>
          </div>

          {/* Body Message */}
          <div className="w-full max-w-3xl">
             <div className="reveal-item text-xl md:text-2xl text-gray-800 font-serif leading-loose italic whitespace-pre-line">
               {data.message}
             </div>
             <div className="reveal-item w-20 h-1 bg-[#a85d75]/30 mx-auto mt-10"></div>
          </div>

          {/* Mobile Swipe/Scroll Hint */}
          <div className="md:hidden mt-8 animate-bounce opacity-70">
            <span className="text-xs uppercase tracking-widest text-[#a85d75]">Scroll Down to Read</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto mt-1 text-[#a85d75]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      );
    } else {
      return (
        <div className="flex flex-col items-center w-full">
           {/* Header Typography */}
           <div className="flex flex-col items-center text-center mb-10 w-full">
            <span className="reveal-item text-[#a85d75] tracking-[0.2em] text-xs uppercase font-bold mb-4 border-b border-[#a85d75]/30 pb-2 block">
              {new Date(data.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            
            <h2 className="reveal-item text-4xl md:text-6xl font-serif text-[#8b3d55] font-medium leading-tight mb-6 drop-shadow-sm block">
              {data.title}
            </h2>
            
            {/* Profile Pic with Soft Border */}
            <div className="reveal-item relative group w-32 h-32 md:w-40 md:h-40 rounded-full p-1 bg-gradient-to-tr from-pink-300 to-rose-300 shadow-lg mb-4">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-white/90">
                  <img 
                  src={data.profilePic} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Short Message Body */}
          <div className="w-full max-w-2xl text-center mb-12">
            <p className="reveal-item text-lg md:text-xl text-gray-800 font-serif leading-loose italic">
              "{data.message}"
            </p>
          </div>

          {/* Gallery - "Attached Photos" */}
          <div className="w-full max-w-3xl">
            <div className="reveal-item flex items-center gap-4 mb-6 opacity-60">
                <div className="h-px bg-gray-400 flex-grow"></div>
                <span className="text-xs uppercase tracking-widest font-sans text-gray-500">Attached Memories</span>
                <div className="h-px bg-gray-400 flex-grow"></div>
            </div>
            
            {/* Polaroid Grid - Filmstrip style on Mobile (Vertical Stack) */}
            <div ref={galleryGridRef} className="grid grid-cols-1 md:grid-cols-2 gap-8 p-4">
              {data.gallery.map((img, index) => (
                <PolaroidCard 
                  key={index} 
                  src={img} 
                  index={index} 
                  onClick={handleImageClick}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }
  };

  // 1. Unlocked State (Main Site) - Shows after explosion
  if (isSiteUnlocked && activeMemory) {
    return (
      <div className="absolute inset-0 z-30 overflow-hidden font-sans">
        
        {/* Background System Logs */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {logs.map(log => (
            <div 
              key={log.id}
              className="absolute text-[#c24a75] font-mono text-xs md:text-sm opacity-40 animate-fade-in-out whitespace-nowrap select-none pointer-events-none"
              style={{ top: log.top, left: log.left }}
            >
              {`> ${log.text}`}
            </div>
          ))}
        </div>

        {/* Main "Love Letter" Container */}
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-4">
          <div 
            ref={cardRef}
            className="relative bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_20px_60px_-15px_rgba(255,182,193,0.5)] rounded-[2rem] w-full max-w-4xl flex flex-col overflow-hidden transition-all duration-500 min-h-[60vh] max-h-[85vh] box-border"
            id="main-card"
          >
            {/* Paper Texture Overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]"></div>

            {/* Scrollable Content Area - Dynamic Height */}
            <div 
              ref={contentRef} 
              onScroll={handleScroll}
              className="relative z-10 overflow-y-auto custom-scrollbar p-8 md:p-14 w-full h-full flex flex-col items-center scroll-smooth"
            >
              {renderContent(activeMemory)}
            </div>
            
            {/* Scroll Indicator (Bouncing Arrow) */}
            {showScrollIndicator && (
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 pointer-events-none">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#a85d75] animate-bounce drop-shadow-sm opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                 </svg>
              </div>
            )}
            
            {/* Bottom Gradient Fade */}
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white/80 to-transparent pointer-events-none z-20"></div>
          </div>
        </div>

        {/* Heart Archive Widget (Floating FAB) - 3D Pulsing Heart - Adjusted for mobile */}
        <button 
          onClick={() => setIsMenuOpen(true)}
          className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50 group transition-transform duration-300 hover:scale-105 transform scale-75 md:scale-100 origin-bottom-right"
        >
          <div className="relative w-20 h-20 md:w-24 md:h-24 flex items-center justify-center">
            {/* Pulsing Outer Rings */}
            <div className="absolute inset-0 bg-pink-500 rounded-full opacity-20 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
            <div className="absolute inset-2 bg-pink-400 rounded-full opacity-30 animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
            
            {/* 3D Glass Heart Container */}
            <div className="absolute inset-4 bg-gradient-to-br from-rose-400 via-pink-500 to-rose-600 rounded-full shadow-[0_10px_20px_rgba(255,105,180,0.5)] flex items-center justify-center border-2 border-pink-200/50 backdrop-blur-sm group-active:scale-95 transition-transform duration-200">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white drop-shadow-md animate-[pulse_2s_ease-in-out_infinite]" viewBox="0 0 24 24" fill="currentColor">
                 <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3.25 7.502 3.25c1.548 0 3.09.803 3.75 2.045.326.613.916.613 1.242 0 .66-1.242 2.202-2.045 3.75-2.045 2.788 0 5.25 2.072 5.25 5.072 0 3.924-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
               </svg>
            </div>
          </div>
          <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white/90 px-3 py-1 rounded-lg text-xs font-bold text-pink-600 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none hidden md:block">
            Open Archive
          </span>
        </button>

        {/* The Memory Archive Modal */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-white/40 backdrop-blur-2xl transition-opacity duration-300"
              onClick={() => setIsMenuOpen(false)}
            ></div>

            {/* Content */}
            <div className="relative z-10 w-[90vw] md:w-[40vw] max-h-[85vh] p-6 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl flex flex-col overflow-hidden">
              <div className="text-center mb-6 flex-shrink-0">
                <h3 className="text-3xl font-serif text-[#8b3d55] font-bold">The Memory Archive</h3>
                <p className="text-xs text-[#c24a75] uppercase tracking-[0.2em] mt-2">Our Story So Far</p>
              </div>
              
              <div className="flex-grow overflow-y-auto custom-scrollbar p-2">
                <div ref={modalListRef} className="space-y-3">
                  {sortedMemories.map((mem) => {
                    const isActive = activeMemory.id === mem.id;
                    return (
                      <button
                        key={mem.id}
                        onClick={() => handleMemorySwitch(mem)}
                        className={`
                          w-full p-4 rounded-xl flex items-center gap-4 transition-all duration-300 group relative overflow-hidden text-left
                          ${isActive 
                            ? 'bg-white shadow-[0_0_15px_rgba(255,182,193,0.5)] border-2 border-pink-300' 
                            : 'bg-white/50 border-2 border-transparent hover:bg-white/80 hover:scale-[1.01]'}
                        `}
                      >
                        <div className={`w-12 h-12 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center border-2 ${isActive ? 'border-pink-500' : 'border-pink-200'}`}>
                          {mem.type === 'valentine' ? (
                            <div className="w-full h-full bg-pink-100 flex items-center justify-center text-xl">💌</div>
                          ) : (
                            <img src={mem.profilePic} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        
                        <div className="flex-grow z-10">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-lg leading-tight transition-colors ${isActive ? 'text-pink-600' : 'text-gray-800 group-hover:text-pink-600'}`}>
                              {mem.title}
                            </span>
                            {/* NEW Tag for Valentine */}
                            {mem.type === 'valentine' && (
                              <span className="bg-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse shadow-sm">
                                NEW
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">
                            {new Date(mem.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                        </div>

                        {/* Status Icons */}
                        {mem.id === 'birthday19' && <span className="text-xl animate-bounce">🎂</span>}
                        
                        {/* Active Indicator Dot */}
                        {isActive && (
                          <div className="w-3 h-3 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.8)]"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="mt-6 mx-auto w-12 h-12 rounded-full bg-gray-100 hover:bg-pink-100 text-gray-500 hover:text-pink-600 shadow-sm flex items-center justify-center transition-all duration-300 transform hover:rotate-90 flex-shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Cinematic Lightbox Overlay */}
        {lightboxImg && (
           <div 
             className="fixed inset-0 z-[70] flex items-center justify-center touch-none"
             onClick={closeLightbox}
             onTouchStart={handleTouchStart}
             onTouchMove={handleTouchMove}
           >
             <div ref={lightboxBackdropRef} className="absolute inset-0 bg-black/60 opacity-0"></div>
             
             {/* Close Button */}
             <button 
               className="absolute top-6 right-6 z-20 text-white/80 hover:text-white transition-colors p-2 bg-black/20 rounded-full backdrop-blur-sm"
               onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 drop-shadow-lg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
               </svg>
             </button>

             <img 
               ref={lightboxRef}
               src={lightboxImg} 
               alt="Full Memory" 
               className="relative z-10 max-w-[95vw] max-h-[90vh] rounded-lg shadow-2xl object-contain cursor-zoom-out"
               onClick={(e) => e.stopPropagation()} 
             />
           </div>
        )}

        {/* Global Styles */}
        <style>{`
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
          .animate-shimmer {
            animation: shimmer 1.5s infinite linear;
          }
          @keyframes breathing {
            0% { transform: scale(1); box-shadow: 0 0 20px rgba(255, 182, 193, 0.5); }
            50% { transform: scale(1.05); box-shadow: 0 0 30px rgba(255, 105, 180, 0.6); }
            100% { transform: scale(1); box-shadow: 0 0 20px rgba(255, 182, 193, 0.5); }
          }
          @keyframes fadeInOut {
            0% { opacity: 0; transform: translateY(10px); }
            20% { opacity: 0.6; transform: translateY(0); }
            80% { opacity: 0.6; transform: translateY(0); }
            100% { opacity: 0; transform: translateY(-10px); }
          }
          .animate-fade-in-out {
            animation: fadeInOut 4s ease-in-out forwards;
          }
          .custom-scrollbar::-webkit-scrollbar {
            width: 8px; /* Slightly wider for elegance */
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: rgba(255, 230, 240, 0.3);
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(194, 74, 117, 0.3);
            border-radius: 10px;
            border: 2px solid transparent; /* Padding effect */
            background-clip: content-box;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background-color: rgba(194, 74, 117, 0.6);
          }
        `}</style>
      </div>
    );
  }

  // 2. Transition State
  const containerClass = `absolute inset-0 flex flex-col items-center justify-center z-20 px-4 transition-opacity duration-500 ease-out ${
    hasAccepted ? 'opacity-0 pointer-events-none' : 'opacity-100'
  }`;

  // 3. Gate UI
  return (
    <div className={containerClass}>
      <div className="bg-white/20 backdrop-blur-md p-10 md:p-14 rounded-[2.5rem] border border-white/40 shadow-2xl max-w-2xl w-full text-center transform transition-all hover:scale-[1.01]">
        <h1 className="text-4xl md:text-6xl font-serif text-gray-800 mb-6 drop-shadow-sm leading-tight">
          Jilliann Rein, will you be my Valentine?
        </h1>
        <p className="text-xl md:text-2xl text-gray-700 font-serif italic mb-10 opacity-90">
          — AJ
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 relative">
          <button
            onClick={onAccept}
            className="group relative px-8 py-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full text-white text-xl font-bold tracking-wide shadow-lg hover:shadow-pink-500/50 transition-all duration-300 transform hover:-translate-y-1 w-40 overflow-hidden"
          >
             <span className="relative z-10">Yes</span>
             <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 ease-in-out -translate-x-full skew-x-12"></div>
          </button>
          <button
            ref={noBtnRef}
            onMouseEnter={handleNoInteraction}
            onTouchStart={handleNoInteraction}
            onClick={handleNoInteraction}
            onFocus={handleNoInteraction}
            style={{ position: isNoBtnFixed ? 'fixed' : 'relative' }}
            className="px-8 py-4 bg-white/30 text-gray-700 rounded-full text-xl font-medium tracking-wide border border-white/50 shadow-md backdrop-blur-sm hover:bg-white/40 transition-colors w-40 cursor-pointer select-none"
          >
            {noText}
          </button>
        </div>
      </div>
    </div>
  );
};