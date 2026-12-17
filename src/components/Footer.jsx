import { scrollToSection } from './Navbar.jsx';

const LINKS = [
  { label: 'Home', hash: 'top' },
  { label: 'About', hash: 'about' },
  { label: 'My Work', hash: 'work' },
  { label: 'Services', hash: 'services' },
  { label: 'Contact', hash: 'contact' },
];

export default function Footer({ settings }) {
  const tiktokUrl = settings?.tiktok_url || 'https://www.tiktok.com/@exceptional.ai.vi';
  const tiktokUser = settings?.tiktok_username || '@exceptional.ai.vi';
  const whatsappNumber = settings?.whatsapp_number || '08110463719';
  const whatsappLink = settings?.whatsapp_link || 'https://wa.me/2348110463719';

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <p className="footer-name">EXCEPTIONAL <em>AI</em> VIDEOS</p>
          <p className="footer-desc">Creative production, visual storytelling and exceptional video content.</p>
        </div>

        <nav className="footer-nav" aria-label="Footer">
          <p className="footer-heading">Navigate</p>
          {LINKS.map((l) => (
            <button key={l.hash} className="footer-link" onClick={() => scrollToSection(l.hash)}>
              {l.label}
            </button>
          ))}
        </nav>

        <div className="footer-social">
          <p className="footer-heading">Connect</p>
          <a className="footer-link" href={tiktokUrl} target="_blank" rel="noopener noreferrer">
            TikTok — {tiktokUser}
          </a>
          <a className="footer-link" href={whatsappLink} target="_blank" rel="noopener noreferrer">
            WhatsApp — {whatsappNumber}
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 EXCEPTIONAL AI VIDEOS. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
