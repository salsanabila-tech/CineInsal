// src/pages/Search.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Search() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const navigate = useNavigate();

  // fetch movie data once
  useEffect(() => {
    let mounted = true;
    fetch('/data/movie.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load movies');
        return res.json();
      })
      .then((data) => {
        if (mounted) setMovies(data);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // debounce query to avoid filtering on every keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 300);
    return () => clearTimeout(t);
  }, [query]);

  // filtered results memoized
  const results = useMemo(() => {
    if (!debouncedQuery) return movies;
    return movies.filter((m) => {
      const title = (m.title || '').toLowerCase();
      const genre = (m.genre || []).join(' ').toLowerCase();
      const desc = (m.description || '').toLowerCase();
      return title.includes(debouncedQuery) || genre.includes(debouncedQuery) || desc.includes(debouncedQuery);
    });
  }, [movies, debouncedQuery]);

  function openDetail(id) {
    navigate(`/detail/${id}`);
  }

  return (
    <div style={{ marginTop: 80, padding: 24, color: '#fff' }}>
      <h2 style={{ marginBottom: 16 }}>Search Movies</h2>

      <div style={{ marginBottom: 20 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a movie title, genre, or keyword..."
          style={{
            width: '100%',
            maxWidth: 720,
            padding: '12px 14px',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.02)',
            color: '#fff',
            outline: 'none',
            fontSize: 16,
          }}
        />
      </div>

      {loading ? (
        <div style={{ opacity: 0.85 }}>Loading...</div>
      ) : (
        <>
          {results.length === 0 ? (
            <div style={{ opacity: 0.8 }}>No results for “{query}”. Try another keyword.</div>
          ) : (
            <div
              className="movie-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                gap: 18,
              }}
            >
              {results.map((m) => {
                const thumb = m.thumbnail && (m.thumbnail.startsWith('/') ? m.thumbnail : `/${m.thumbnail}`);
                return (
                  <div key={m.id} style={{ position: 'relative' }}>
                    <div
                      className="movie-card-grid"
                      onClick={() => openDetail(m.id)}
                      style={{
                        width: '100%',
                        height: 240,
                        borderRadius: 10,
                        backgroundImage: `url("${thumb}")`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                        transition: 'transform .18s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.04)')}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    />
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 600 }}>{m.title}</div>
                      <div style={{ fontSize: 13, opacity: 0.75 }}>{m.genre?.join(', ')}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
