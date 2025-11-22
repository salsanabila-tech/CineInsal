import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/*
  MovieRow with Netflix-like hover preview.

  Behavior:
  - On desktop: when user hovers a card, a preview panel appears above the card showing:
    * larger thumbnail/banner, title, short description, genre, rating
    * small Play button that opens trailer (in embed if possible)
    * Add/Remove button that toggles localStorage "myList" ids
    * If movie.trailer is a YouTube link, we attempt to convert it to an embed with autoplay & mute
  - On mobile: preview is disabled (keeps original click behavior)
*/

function toEmbedUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    // YouTube pages -> convert to embed
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v)
        return `https://www.youtube.com/embed/${v}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0
`;
    }
    if (u.hostname === 'youtu.be') {
      const v = u.pathname.slice(1);
      if (v) return `https://www.youtube.com/embed/${v}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0
`;
    }
    // if the url already looks like an embed, return as-is with autoplay params appended
    if (url.includes('embed')) {
      if (url.includes('?')) return url + '&autoplay=1&mute=1';
      return url + '?autoplay=1&mute=1';
    }
    // else return original (may work if it is a full embed url)
    return url;
  } catch (e) {
    return url;
  }
}

export default function MovieRow({ title, movies = [], variant = 'card', showBadge = false }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null); // movie id that is hovered
  const [previewPos, setPreviewPos] = useState({ left: 0, top: 0, width: 320 });
  const containerRef = useRef(null);

  // detect if mobile (disable complex hover preview there)
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    function onResize() {
      setIsMobile(window.innerWidth <= 800);
    }
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!Array.isArray(movies) || movies.length === 0) {
    return (
      <section className="movies-section">
        <h2 className="section-title">{title}</h2>
        <div style={{ padding: '12px 0', color: 'rgba(255,255,255,0.65)' }}>No items</div>
      </section>
    );
  }

  function toggleList(m) {
    const list = JSON.parse(localStorage.getItem('myList') || '[]');
    if (list.includes(m.id)) {
      const f = list.filter((i) => i !== m.id);
      localStorage.setItem('myList', JSON.stringify(f));
    } else {
      list.push(m.id);
      localStorage.setItem('myList', JSON.stringify(list));
    }
    window.dispatchEvent(new Event('cineinsal:list:updated'));
  }

  function openTrailer(m) {
    const embed = toEmbedUrl(m.trailer);
    if (embed && embed.startsWith('https://www.youtube.com/embed/')) {
      // open in a new tab as embed url (or could show inline)
      window.open(embed, '_blank', 'noopener');
    } else if (m.trailer) {
      window.open(m.trailer, '_blank', 'noopener');
    } else {
      alert('Trailer not available');
    }
  }

  return (
    <section className="movies-section" ref={containerRef}>
      <h2 className="section-title">{title}</h2>

      <div className={`row-grid ${variant === 'landscape' ? 'landscape' : ''}`}>
        {movies.map((m) => {
          const thumb = m.thumbnail && (m.thumbnail.startsWith('/') ? m.thumbnail : `/${m.thumbnail}`);
          return (
            <div
              key={m.id}
              className="land-card"
              role="button"
              tabIndex={0}
              aria-label={`Open ${m.title}`}
              onClick={() => navigate(`/detail/${m.id}`)}
              onMouseEnter={(e) => {
                if (isMobile) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const containerRect = containerRef.current?.getBoundingClientRect() || { left: 0, top: 0, width: window.innerWidth };
                // position preview so it stays inside viewport (basic clamping)
                const previewWidth = Math.min(420, Math.max(320, rect.width * 1.4));
                let left = rect.left - containerRect.left - (previewWidth - rect.width) / 2;
                if (left < 8) left = 8;
                if (left + previewWidth > (containerRect.width || window.innerWidth) - 8) {
                  left = (containerRect.width || window.innerWidth) - previewWidth - 8;
                }
                setPreviewPos({ left, top: rect.top - containerRect.top - 12, width: previewWidth });
                setHovered(m.id);
              }}
              onMouseLeave={() => {
                if (isMobile) return;
                // small delay could be used, but keep simple
                setHovered((id) => (id === m.id ? null : id));
              }}
            >
              <div
                className="land-thumb"
                style={{
                  backgroundImage: `url("${thumb}")`,
                }}
              />

              <div className="land-overlay" onClick={(e) => e.stopPropagation()}>
                <div className="overlay-actions">
                  <button className="play-small" onClick={() => openTrailer(m)} aria-label={`Play ${m.title} trailer`}>
                    ▶
                  </button>
                  <button className="add-small" onClick={() => toggleList(m)} aria-label={`Add ${m.title} to my list`}>
                    +
                  </button>
                </div>
                <div className="overlay-meta">
                  <div className="land-title">{m.title}</div>
                  <div className="land-sub">{(m.genre || []).slice(0, 2).join(', ')}</div>
                </div>
              </div>

              {showBadge && m.badge ? <span className={`badge ${m.badgeClass || ''}`}>{m.badge}</span> : null}

              {/* Inline hover preview element (rendered when hovered) */}
              {hovered === m.id && !isMobile ? (
                <div className="hover-preview" style={{ left: previewPos.left, width: previewPos.width }} onMouseEnter={() => setHovered(m.id)} onMouseLeave={() => setHovered(null)}>
                  <div className="hover-inner">
                    <div className="hover-media">
                      {/* If trailer is present and embedable, show iframe autoplay muted */}
                      {toEmbedUrl(m.trailer) && toEmbedUrl(m.trailer).includes('youtube.com/embed') ? (
                        <iframe className="hover-video" title={`${m.title} preview`} src={toEmbedUrl(m.trailer)} frameBorder="0" allow="autoplay; encrypted-media; picture-in-picture" />
                      ) : (
                        <div className="hover-thumb" style={{ backgroundImage: `url("${thumb}")` }} role="img" aria-label={m.title} />
                      )}
                    </div>
                    <div className="hover-body">
                      <div className="hover-title">{m.title}</div>
                      <div className="hover-sub">
                        {(m.genre || []).join(' • ')} • {m.rating} / 10
                      </div>
                      <p className="hover-desc">{m.description?.slice(0, 200) || 'No description available.'}</p>
                      <div className="hover-actions">
                        <button
                          className="btn-play"
                          onClick={(e) => {
                            e.stopPropagation();
                            openTrailer(m);
                          }}
                        >
                          ▶ Play
                        </button>
                        <button
                          className="btn-add"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleList(m);
                          }}
                        >
                          {JSON.parse(localStorage.getItem('myList') || '[]').includes(m.id) ? 'Remove' : '+ My List'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
