'use client';

import { useEffect, useState } from 'react';
import { useLang } from './Lang';
import styles from './Home.module.css';

const time = (zone?: string) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: zone }).format(new Date());

/** Older browsers still report some cities by their former names. */
const RENAMED: Record<string, string> = { Calcutta: 'Kolkata', Saigon: 'Ho Chi Minh City', Katmandu: 'Kathmandu', Rangoon: 'Yangon', Kiev: 'Kyiv' };

/** Dubai's time beside the visitor's own, for owners who are somewhere else. Visitors on Dubai time see one clock. */
export default function Clock() {
  const { ar, t } = useLang();
  const [now, setNow] = useState<{ dubai: string; here: string; city: string } | null>(null);

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    const last = (zone.split('/').pop() ?? '').replace(/_/g, ' ');
    // zones such as UTC or Etc/GMT+3 name no city
    const city = zone.includes('/') && !zone.startsWith('Etc/') ? RENAMED[last] ?? last : '';
    const tick = () => setNow({ dubai: time('Asia/Dubai'), here: time(), city });
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles.clocks}>
      <p><time>{now?.dubai ?? '--:--'}</time><span>{t('in Dubai, right now')}</span></p>
      {now && now.here !== now.dubai && <p><time>{now.here}</time><span>{t('where you are')}{!ar && now.city && `, ${now.city}`}</span></p>}
    </div>
  );
}
