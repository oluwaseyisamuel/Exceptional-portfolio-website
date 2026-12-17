import Reveal from './Reveal.jsx';

const STAGES = [
  { num: '01', title: 'THE IDEA', text: 'Understanding the concept, message and intended audience.' },
  { num: '02', title: 'CREATIVE DIRECTION', text: 'Developing the visual approach and production plan.' },
  { num: '03', title: 'PRODUCTION', text: 'Bringing the idea to life through creative production and editing.' },
  { num: '04', title: 'DELIVERY', text: 'Refining and delivering the finished project.' },
];

export default function Process() {
  return (
    <section className="section process" id="process">
      <div className="container">
        <Reveal>
          <p className="eyebrow">THE PROCESS</p>
          <h2 className="section-title">FROM IDEA TO FINAL FRAME.</h2>
        </Reveal>

        <div className="process-grid">
          {STAGES.map((s, i) => (
            <Reveal key={s.num} delay={i * 100}>
              <article className="process-step">
                <span className="process-num">{s.num}</span>
                <h3 className="process-title">{s.title}</h3>
                <p className="process-text">{s.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
