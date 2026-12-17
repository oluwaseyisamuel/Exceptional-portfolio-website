import { useCallback, useEffect, useRef, useState } from 'react';
import { scrollToSection } from './Navbar.jsx';

const AUTOPLAY_MS = 6500;
const PAUSE_AFTER_INTERACT_MS = 12000;

export default function Hero({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lastInteract = useRef(0);
  const touchX = useRef(null);
  const count = slides.length;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const goTo = useCallback(
    (i) => {
      lastInteract.current = Date.now();
      setIndex(((i % count) + count) % count);
    },
    [count]
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Autoplay — pauses on hover/focus and briefly after manual interaction.
  useEffect(() => {
    if (paused || reducedMotion || count < 2) return;
    const id = setInterval(() => {
      if (Date.now() - lastInteract.current < PAUSE_AFTER_INTERACT_MS) return;
      setIndex((i) => (i + 1) % count);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, reducedMotion, count]);

  // Keyboard navigation when the hero has focus.
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  };

  // Touch / swipe.
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 48) (dx < 0 ? next() : prev());
    touchX.current = null;
  };

  const handleCta = (e, link) => {
    if (link && link.startsWith('#')) {
      e.preventDefault();
      scrollToSection(link.slice(1));
    }
  };

  if (!count) return null;

  return (
    <section
      className="hero"
      id="top"
      role="region"
      aria-roledescription="carousel"
      aria-label="Introduction"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((s, i) => (
        <article
          key={s.id ?? i}
          className={`hero-slide ${i === index ? 'hero-slide-active' : ''} hero-layout-${s.layout || 'full'}`}
          aria-hidden={i !== index}
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}`}
        >
          <div className="hero-media">
            <img
              src={s.image_url}
              alt={i === 0 ? 'Portrait of the creative mind behind EXCEPTIONAL AI VIDEOS' : `Cinematic production imagery — ${s.kicker || 'slide ' + (i + 1)}`}
              className="hero-img"
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'auto'}
            />
            <div className="hero-shade" />
          </div>

          <div className="hero-content">
            {i === index && (
              <div key={index} className="hero-text">
                {s.kicker && <p className="hero-kicker">{s.kicker}</p>}
                <h1 className="hero-headline">{s.headline}</h1>
                {s.description && <p className="hero-desc">{s.description}</p>}
                <div className="hero-ctas">
                  {s.cta1_label && (
                    <a
                      href={s.cta1_link || '#work'}
                      className="btn btn-primary"
                      onClick={(e) => handleCta(e, s.cta1_link)}
                      tabIndex={i === index ? 0 : -1}
                    >
                      {s.cta1_label}
                    </a>
                  )}
                  {s.cta2_label && (
                    <a
                      href={s.cta2_link || '#contact'}
                      className="btn btn-ghost"
                      onClick={(e) => handleCta(e, s.cta2_link)}
                      tabIndex={i === index ? 0 : -1}
                    >
                      {s.cta2_label}
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </article>
      ))}

      {/* Arrows */}
      <div className="hero-controls">
        <button className="hero-arrow" onClick={prev} aria-label="Previous slide">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button className="hero-arrow" onClick={next} aria-label="Next slide">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      {/* Indicators */}
      <div className="hero-indicators" role="tablist" aria-label="Choose slide">
        {slides.map((s, i) => (
          <button
            key={s.id ?? i}
            role="tab"
            aria-selected={i === index}
            aria-label={`Slide ${i + 1}: ${s.kicker || s.headline}`}
            className={`hero-dot ${i === index ? 'active' : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>

      <div className="hero-counter" aria-hidden="true">
        {String(index + 1).padStart(2, '0')} <span>/</span> {String(count).padStart(2, '0')}
      </div>
    </section>
  );
}
