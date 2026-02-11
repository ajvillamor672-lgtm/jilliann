import React, { useState, useEffect } from 'react';
import { PinkDreamscape } from './components/PinkDreamscape';
import { Overlay } from './components/Overlay';
import { memories, Memory } from './data';

const App: React.FC = () => {
  // State to track if the user has said "Yes" (Triggers explosion)
  const [hasAccepted, setHasAccepted] = useState(false);
  
  // State to track if the explosion is finished and site is ready
  const [isSiteUnlocked, setIsSiteUnlocked] = useState(false);

  // State for the active memory to display
  const [activeMemory, setActiveMemory] = useState<Memory | null>(null);

  // Viewport Height Fix for Mobile Browsers
  useEffect(() => {
    const setVh = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setVh();
    window.addEventListener('resize', setVh);
    return () => window.removeEventListener('resize', setVh);
  }, []);

  useEffect(() => {
    // Default to the Valentine's Day content
    const valentineContent = memories.find(m => m.type === 'valentine');
    setActiveMemory(valentineContent || memories[0]);
  }, []);

  const initMainSite = () => {
    console.log("Site Unlocked");
    setIsSiteUnlocked(true);
  };

  return (
    <div className="relative w-full h-[calc(var(--vh,1vh)*100)] bg-gradient-to-b from-[#ffe6f0] to-[#ffd1dc] overflow-hidden">
      {/* 3D Scene Layer */}
      <PinkDreamscape 
        triggerExplosion={hasAccepted} 
        onExplosionComplete={initMainSite}
        isValentineMode={activeMemory?.type === 'valentine' && isSiteUnlocked}
      />
      
      {/* UI Overlay Layer */}
      <Overlay 
        hasAccepted={hasAccepted} 
        isSiteUnlocked={isSiteUnlocked}
        onAccept={() => setHasAccepted(true)}
        activeMemory={activeMemory}
        setActiveMemory={setActiveMemory}
        memories={memories}
      />
    </div>
  );
};

export default App;