/**
 * Check if US stock market is currently open
 * Market hours: 9:30 AM - 4:00 PM ET, Monday-Friday
 */
export function isMarketOpen() {
  const now = new Date();
  
  // Convert to ET timezone
  const etTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  
  // Check if weekend
  const day = etTime.getDay();
  if (day === 0 || day === 6) {
    return false;
  }
  
  // Check if within market hours (9:30 AM - 4:00 PM ET)
  const hours = etTime.getHours();
  const minutes = etTime.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  
  const marketOpen = 9 * 60 + 30; // 9:30 AM
  const marketClose = 16 * 60; // 4:00 PM
  
  return timeInMinutes >= marketOpen && timeInMinutes < marketClose;
}

/**
 * Get market status message
 */
export function getMarketStatus() {
  const now = new Date();
  const etTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const day = etTime.getDay();
  
  if (day === 0 || day === 6) {
    return {
      isOpen: false,
      message: 'Market Closed (Weekend)',
      nextOpen: getNextMarketOpen(etTime)
    };
  }
  
  const hours = etTime.getHours();
  const minutes = etTime.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  
  const marketOpen = 9 * 60 + 30; // 9:30 AM
  const marketClose = 16 * 60; // 4:00 PM
  
  if (timeInMinutes < marketOpen) {
    const minsUntilOpen = marketOpen - timeInMinutes;
    const hoursUntil = Math.floor(minsUntilOpen / 60);
    const minsUntil = minsUntilOpen % 60;
    return {
      isOpen: false,
      message: `Market Opens in ${hoursUntil}h ${minsUntil}m`,
      nextOpen: null
    };
  }
  
  if (timeInMinutes >= marketClose) {
    return {
      isOpen: false,
      message: 'Market Closed',
      nextOpen: getNextMarketOpen(etTime)
    };
  }
  
  return {
    isOpen: true,
    message: 'Market Open',
    nextOpen: null
  };
}

function getNextMarketOpen(etTime) {
  const day = etTime.getDay();
  let daysUntilOpen = 1;
  
  if (day === 5) { // Friday
    daysUntilOpen = 3; // Next Monday
  } else if (day === 6) { // Saturday
    daysUntilOpen = 2; // Next Monday
  }
  
  return `Opens Monday 9:30 AM ET`;
}

/**
 * Format time in ET timezone
 */
export function formatETTime() {
  const now = new Date();
  return now.toLocaleString('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short'
  });
}
