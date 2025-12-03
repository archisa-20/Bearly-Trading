import { useState, useEffect } from 'react';

export default function BearCoinsDisplay({ coins, animate = false }) {
  const [displayCoins, setDisplayCoins] = useState(coins);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (!animate) {
      setDisplayCoins(coins);
      return;
    }

    // Only animate if coins actually changed
    if (coins === displayCoins) return;
    
    setIsAnimating(true);
    
    // Animate the number counting up
    const startValue = displayCoins;
    const difference = coins - startValue;
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = difference / steps;
    let currentStep = 0;
    
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setDisplayCoins(coins);
        clearInterval(interval);
        setTimeout(() => setIsAnimating(false), 500);
      } else {
        setDisplayCoins(Math.round(startValue + increment * currentStep));
      }
    }, duration / steps);

    return () => clearInterval(interval);
  }, [coins, animate]);

  return (
    <div className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg border border-yellow-500/50 ${isAnimating ? 'scale-110 shadow-lg shadow-yellow-500/50' : ''} transition-all duration-300`}>
      <span className="text-2xl">🪙</span>
      <div className="flex flex-col">
        <span className={`text-lg font-bold text-gray-900 ${isAnimating ? 'animate-pulse' : ''}`}>
          {displayCoins.toLocaleString()}
        </span>
        <span className="text-xs text-gray-900">Bear Coins</span>
      </div>
    </div>
  );
}
