'use client';

import { useEffect, useRef, useState } from 'react';
import { TOPICS } from '@/lib/content';
import { useLang } from './Lang';
import Pic from './Pic';
import styles from './ConsultationForm.module.css';

/** the picture beside the form, by subject */
const ROOMS = ['story-keys@52', 'chandelier', 'story-courtyard@52', 'living', 'marblebath', 'story-lobby@36'];
const CALLS = ['a video call', 'a phone call', 'a meeting in person'];
const TIMES = ['in the morning', 'in the afternoon', 'in the evening'];

export default function ConsultationForm() {
  const { t } = useLang();
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const done = useRef<HTMLDivElement>(null);

  // a link such as ?topic=a renovation arrives with the subject already chosen
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('topic');
    if (asked && (TOPICS as readonly string[]).includes(asked)) setTopic(asked);
  }, []);
  useEffect(() => { if (state === 'sent') done.current?.focus(); }, [state]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState('sending');
    try {
      const response = await fetch('/api/consultation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      setState(response.ok ? 'sent' : 'failed');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent') {
    return (
      <div ref={done} className={styles.done} tabIndex={-1}>
        <h2>{t('Thank you. Your request is with us.')}</h2>
        <p>{t('A member of the ELLOR team will review it and arrange the right next conversation.')}</p>
      </div>
    );
  }
  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.room} aria-hidden="true">
        {TOPICS.map((name, i) => <span key={name} data-on={name === topic || undefined}><Pic name={ROOMS[i]} sizes="34vw" /></span>)}
      </div>
      <div>
      <p className={styles.sentence}>
        {t('I would like to talk about')}{' '}
        <select name="topic" aria-label={t('Subject')} value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((name) => <option key={name} value={name}>{t(name)}</option>)}</select>
        {t(', over')}{' '}
        <select name="call" aria-label={t('Kind of conversation')}>{CALLS.map((name) => <option key={name} value={name}>{t(name)}</option>)}</select>
        {t('. The best time to reach me is')}{' '}
        <select name="time" aria-label={t('Best time')}>{TIMES.map((name) => <option key={name} value={name}>{t(name)}</option>)}</select>.
      </p>
      <div className={styles.fields}>
        <label>{t('Full name')}<input name="name" autoComplete="name" required /></label>
        <label>{t('Email')}<input name="email" type="email" autoComplete="email" inputMode="email" required /></label>
        <label>{t('Phone or WhatsApp')}<input name="phone" type="tel" autoComplete="tel" inputMode="tel" required /></label>
      </div>
      <div className={styles.send}>
        <button className="btn btn-dark" type="submit" disabled={state === 'sending'}>{t(state === 'sending' ? 'Sending your request' : 'Request my consultation')}</button>
        <p role="status">{t(state === 'failed' ? 'The request could not be sent. Please check your connection and try again.' : 'We only use these details to arrange your consultation.')}</p>
      </div>
      </div>
    </form>
  );
}
