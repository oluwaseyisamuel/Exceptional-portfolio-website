import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const LINKS = [
  { label: 'HOME', hash: 'top' },
  { label: 'ABOUT', hash: 'about' },
  { label: 'MY WORK', hash: 'work' },
  { label: 'SERVICES', hash: 'services' },
  { label: 'CONTACT', hash: 'contact' },
];

export function scrollToSection(hash) {
  const el = document.getElementById(hash);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else if (hash === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (hash) => {
    setOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollToSection(hash), 120);
    } else {
      scrollToSection(hash);
    }
  };

  return (
    <header className={`nav ${scrolled || open ? 'nav-solid' : ''}`}>
      <div className="nav-inner">
        <button className="brand" onClick={() => go('top')} aria-label="EXCEPTIONAL AI VIDEOS — home">
          <span className="brand-name">EXCEPTIONAL <em>AI</em> VIDEOS</span>
          <span className="brand-sub">Creative Production</span>
        </button>

        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((l) => (
            <button key={l.hash} className="nav-link" onClick={() => go(l.hash)}>
              {l.label}
            </button>
          ))}
          <button className="btn btn-accent nav-cta" onClick={() => go('contact')}>
            LET'S WORK TOGETHER
          </button>
        </nav>

        <button
          className={`hamburger ${open ? 'open' : ''}`}
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {open && (
        <nav className="mobile-menu" aria-label="Mobile">
          {LINKS.map((l) => (
            <button key={l.hash} className="mobile-link" onClick={() => go(l.hash)}>
              {l.label}
            </button>
          ))}
          <button className="btn btn-accent mobile-cta" onClick={() => go('contact')}>
            LET'S WORK TOGETHER
          </button>
        </nav>
      )}
    </header>
  );
}
