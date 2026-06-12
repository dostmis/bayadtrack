import { useState, useEffect } from 'react';

export function useLiveClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    // Sync to next second boundary
    const msToNextSecond = 1000 - now.getMilliseconds();
    const timer = setTimeout(() => {
      setNow(new Date());
    }, msToNextSecond);

    return () => clearTimeout(timer);
  }, [now]);

  const dateStr = now.toLocaleDateString('en-PH', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const timeStr = now.toLocaleTimeString('en-PH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return { dateStr, timeStr, now };
}
