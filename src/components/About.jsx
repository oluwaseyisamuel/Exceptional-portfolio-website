import Reveal from './Reveal.jsx';

export default function About({ settings }) {
  const aboutText = settings?.about_text || '';
  const paragraphs = aboutText.split(/\n\s*\n/).filter(Boolean);

  return (
    <section className="section about" id="about">
      <div className="container about-grid">
        <Reveal className="about-media">
          <div className="about-img-main">
            <img src="/images/portrait-1.jpg" alt="Black and white portrait of the founder of EXCEPTIONAL AI VIDEOS" loading="lazy" />
          </div>
          <div className="about-img-secondary">
            <img src="/images/portrait-3.jpg" alt="Portrait in a suit with a turtleneck, EXCEPTIONAL AI VIDEOS" loading="lazy" />
          </div>
          <p className="about-caption">The person behind the creation.</p>
        </Reveal>

        <div className="about-text">
          <Reveal>
            <p className="eyebrow">ABOUT ME</p>
            <h2 className="section-title">THE PERSON BEHIND THE CREATION.</h2>
          </Reveal>
          <Reveal delay={120}>
            {paragraphs.map((p, i) => (
              <p key={i} className="about-para">{p}</p>
            ))}
          </Reveal>
          <Reveal delay={220}>
            <div className="about-signoff">
              <span className="about-rule" />
              <p className="about-name">EXCEPTIONAL AI VIDEOS</p>
              <p className="about-role">Founder &amp; Creative Mind</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
