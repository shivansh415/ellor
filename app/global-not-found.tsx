import type { Metadata } from 'next';
import Shell from '@/components/Shell';
import './globals.css';

export const metadata: Metadata = { title: 'Page not found | ELLOR', robots: { index: false } };

/** One page for both languages: a wrong address does not say which one the visitor reads. */
export default function NotFound() {
  return (
    <Shell lang="en">
      <section data-light style={{ background: 'var(--paper)', color: 'var(--ink)', minHeight: '100dvh', display: 'grid', alignContent: 'center', gap: 56, padding: '120px var(--gutter)' }}>
        <div style={{ display: 'grid', justifyItems: 'start', gap: 28 }}>
          <h1 style={{ font: '400 clamp(36px, 5vw, 88px)/1.06 var(--head)' }}>This page is not here yet.</h1>
          <a className="btn btn-dark" href="/">Back to the home page</a>
        </div>
        <div lang="ar" dir="rtl" style={{ display: 'grid', justifyItems: 'start', gap: 28, fontFamily: 'var(--arabic)' }}>
          <p style={{ font: '600 clamp(28px, 3.4vw, 60px)/1.4 var(--arabic)' }}>هذه الصفحة غير متوفرة بعد.</p>
          <a className="btn btn-dark" href="/ar">العودة إلى الصفحة الرئيسية</a>
        </div>
      </section>
    </Shell>
  );
}
