import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const movieId = parseInt(id, 10);

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inList, setInList] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // fetch JSON from public/data/movie.json
    fetch('/data/movie.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load movie data');
        return res.json();
      })
      .then((movies) => {
        const found = movies.find((m) => m.id === movieId);
        if (!found) {
          setError('Movie not found');
        } else {
          setMovie(found);
          const saved = JSON.parse(localStorage.getItem('myList') || '[]');
          setInList(saved.includes(found.id));
        }
      })
      .catch((err) => {
        console.error(err);
        setError('Failed to load data');
      })
      .finally(() => setLoading(false));
  }, [movieId]);

  function toggleList() {
    const saved = JSON.parse(localStorage.getItem('myList') || '[]');
    if (!movie) return;
    if (saved.includes(movie.id)) {
      const updated = saved.filter((i) => i !== movie.id);
      localStorage.setItem('myList', JSON.stringify(updated));
      setInList(false);
    } else {
      saved.push(movie.id);
      localStorage.setItem('myList', JSON.stringify(saved));
      setInList(true);
    }
  }

  function openTrailer() {
    if (!movie) return;
    // open trailer in new tab
    window.open(movie.trailer, '_blank', 'noopener');
  }

  if (loading) {
    return (
      <div style={{ padding: 40, color: '#fff' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 40, color: '#fff' }}>
        <p>{error}</p>
        <button onClick={() => navigate('/')}>Back to Home</button>
      </div>
    );
  }

  // safe guard
  if (!movie) return null;

  // ensure correct public path for images (movie.banner like "img/x.jpg")
  const bannerUrl = movie.banner.startsWith('/') ? movie.banner : `/${movie.banner}`;
  const thumbUrl = movie.thumbnail.startsWith('/') ? movie.thumbnail : `/${movie.thumbnail}`;

  return (
    <div style={{ marginTop: 80, padding: '20px 24px', color: '#fff' }}>
      {/* Banner */}
      <div
        className="detail-banner"
        style={{
          backgroundImage: `url("${bannerUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          height: '60vh',
          borderRadius: 8,
          boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
        }}
      />

      <div className="detail-page" style={{ display: 'flex', gap: 32, marginTop: 24, flexWrap: 'wrap' }}>
        {/* Poster */}
        <div style={{ minWidth: 260 }}>
          <img
            src={thumbUrl}
            alt={movie.title}
            style={{
              width: 260,
              height: 'auto',
              borderRadius: 8,
              boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
            }}
          />
        </div>

        {/* Info */}
        <div className="detail-info" style={{ flex: 1, minWidth: 320 }}>
          <h1 style={{ fontSize: 36, marginBottom: 8 }}>{movie.title}</h1>

          <div style={{ marginBottom: 12 }}>
            {movie.genre &&
              movie.genre.map((g) => (
                <span
                  key={g}
                  className="tag"
                  style={{
                    display: 'inline-block',
                    marginRight: 8,
                    marginBottom: 8,
                  }}
                >
                  {g}
                </span>
              ))}
          </div>

          <p style={{ opacity: 0.85, marginBottom: 12 }}>
            <strong>Rating:</strong> {movie.rating} / 10
          </p>

          <p style={{ opacity: 0.9, lineHeight: 1.6 }}>{movie.description}</p>

          <div className="detail-buttons" style={{ marginTop: 18 }}>
            <button
              className="btn-play"
              onClick={openTrailer}
              style={{
                padding: '10px 18px',
                marginRight: 8,
                background: '#e50914',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                cursor: 'pointer',
              }}
            >
              ▶ Watch Trailer
            </button>

            <button
              className="btn-add"
              onClick={toggleList}
              style={{
                padding: '10px 16px',
                background: inList ? '#444' : '#222',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 6,
                cursor: 'pointer',
              }}
            >
              {inList ? 'Remove from My List' : '+ Add to My List'}
            </button>
          </div>

          {/* Embedded trailer (optional) */}
          <div style={{ marginTop: 26 }}>
            <iframe
              title={`${movie.title} trailer`}
              src={movie.trailer}
              className="trailer-frame"
              style={{
                width: '100%',
                height: 380,
                border: 'none',
                borderRadius: 8,
                marginTop: 12,
              }}
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </div>
  );
}
