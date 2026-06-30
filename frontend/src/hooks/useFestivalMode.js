import { useState, useEffect } from 'react';
import axios from 'axios';

const getFestival = () => {
  const date = new Date();
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();

  // New Year (Dec 30 - Jan 2)
  if ((month === 12 && day >= 30) || (month === 1 && day <= 2)) return 'newyear';
  // Pongal (Jan 13 - Jan 16)
  if (month === 1 && day >= 13 && day <= 16) return 'pongal';
  // Valentine's Day (Feb 10 - Feb 15)
  if (month === 2 && day >= 10 && day <= 15) return 'valentine';
  // Halloween (Oct 28 - Oct 31)
  if (month === 10 && day >= 28 && day <= 31) return 'halloween';
  // Diwali (Mocked for Oct 20 - Nov 5)
  if ((month === 10 && day >= 20) || (month === 11 && day <= 5)) return 'diwali';
  // Christmas (Dec 20 - Dec 29)
  if (month === 12 && day >= 20 && day <= 29) return 'christmas';

  // Seasons (Fallbacks)
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  if (month === 12 || month <= 2) return 'winter';

  return 'default';
};

const useFestivalMode = () => {
  const [festival, setFestival] = useState(getFestival());

  useEffect(() => {
    const fetchOverride = async () => {
      try {
        const { data } = await axios.get('/settings/festival');
        if (data.override) {
          setFestival(data.override);
        } else {
          setFestival(getFestival());
        }
      } catch (err) {
        console.error('Failed to fetch festival override', err);
        setFestival(getFestival());
      }
    };
    fetchOverride();
  }, []);

  return festival;
};

export default useFestivalMode;
