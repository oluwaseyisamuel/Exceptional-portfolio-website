import Reveal from './Reveal.jsx';

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.1 1.8 3.6 4 3.9v3c-1.6 0-3-.5-4-1.3v6.1c0 3.4-2.4 5.8-5.6 5.8-3.1 0-5.5-2.3-5.5-5.4 0-3.2 2.6-5.6 6-5.3v3.1c-1.6-.3-3 .8-3 2.2 0 1.3 1 2.3 2.4 2.3 1.5 0 2.6-1.1 2.6-2.8V3h3.1z" /></svg>
  );
}

export default function Work({ projects, settings }) {
  const tiktokUrl = settings?.tiktok_url || 'https://www.tiktok.com/@exceptional.ai.vi';
  const tiktokUser = settings?.tiktok_username || '@exceptional.ai.vi';

  return (
    <section className="section work" id="work">
      <div className="container">
        <Reveal>
          <p className="eyebrow">SELECTED WORK</p>
          <h2 className="section-title">SOME THINGS I'VE BROUGHT TO LIFE.</h2>
          <p className="section-sub">A collection of videos, stories and creative projects I've brought to life.</p>
        </Reveal>

        {projects.length === 0 ? (
          <Reveal>
            <div className="empty-state">
              <p className="empty-title">New work is on its way.</p>
              <p className="empty-text">
                My latest videos are published on TikTok first. Follow along there to see what I'm creating —
                and check back here as new projects are added.
              </p>
              <a className="btn btn-primary" href={tiktokUrl} target="_blank" rel="noopener noreferrer">
                <TikTokIcon /> FOLLOW MY WORK ON TIKTOK
              </a>
            </div>
          </Reveal>
        ) : (
          <>
            <div className="work-grid">
              {projects.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 100}>
                  <a
                    className="work-card"
                    href={p.tiktok_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch "${p.title}" on TikTok`}
                  >
                    <div className="work-thumb">
                      {p.thumbnail_url ? (
                        <img src={p.thumbnail_url} alt={`Thumbnail for ${p.title}`} loading="lazy" />
                      ) : (
                        <div className="work-thumb-placeholder" aria-hidden="true">
                          <span>{p.title?.charAt(0) || 'E'}</span>
                        </div>
                      )}
                      <span className="work-play"><PlayIcon /></span>
                      <span className="work-category">{p.category}</span>
                    </div>
                    <div className="work-body">
                      <h3 className="work-title">{p.title}</h3>
                      {p.description && <p className="work-desc">{p.description}</p>}
                      <span className="work-watch">
                        <TikTokIcon /> WATCH ON TIKTOK
                      </span>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="work-more">
                <a className="btn btn-ghost" href={tiktokUrl} target="_blank" rel="noopener noreferrer">
                  <TikTokIcon /> VIEW MORE ON TIKTOK
                </a>
                <p className="work-handle">{tiktokUser}</p>
              </div>
            </Reveal>
          </>
        )}
      </div>
    </section>
  );
}
