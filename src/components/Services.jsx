import Reveal from './Reveal.jsx';

export default function Services({ services }) {
  return (
    <section className="section services" id="services">
      <div className="container">
        <Reveal>
          <p className="eyebrow">SERVICES</p>
          <h2 className="section-title">WHAT I BRING TO THE TABLE.</h2>
          <p className="section-sub">Creative solutions for ideas that deserve to be seen.</p>
        </Reveal>

        <div className="services-list">
          {services.map((s, i) => (
            <Reveal key={s.id} delay={(i % 2) * 80}>
              <article className="service-row">
                <span className="service-num">{String(i + 1).padStart(2, '0')}</span>
                <div className="service-body">
                  <h3 className="service-title">{s.title}</h3>
                  <p className="service-desc">{s.description}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
