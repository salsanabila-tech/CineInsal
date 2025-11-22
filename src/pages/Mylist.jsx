// src/pages/MyList.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MyList() {
  const [movies, setMovies] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/data/movie.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load movies');
        return res.json();
      })
      .then((all) => {
        setMovies(all);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem('myList') || '[]');
    setSavedIds(list);
  }, []);

  function openDetail(id) {
    navigate(`/detail/${id}`);
  }

  function removeFromList(id) {
    const list = JSON.parse(localStorage.getItem('myList') || '[]');
    const filtered = list.filter((i) => i !== id);
    localStorage.setItem('myList', JSON.stringify(filtered));
    setSavedIds(filtered);
  }

  if (loading) return <div style={{ padding: 40, color: '#fff' }}>Loading...</div>;

  const selected = movies.filter((m) => savedIds.includes(m.id));

  return (
    <div style={{ marginTop: 80, padding: 24, color: '#fff' }}>
      <h2 style={{ marginBottom: 20 }}>My List</h2>

      {selected.length === 0 ? (
        <div style={{ opacity: 0.8 }}>Your list is empty.</div>
      ) : (
        <div
          className="movie-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 20,
          }}
        >
          {selected.map((m) => {
            const thumb = m.thumbnail.startsWith('/') ? m.thumbnail : `/${m.thumbnail}`;
            return (
              <div key={m.id} style={{ position: 'relative' }}>
                <div
                  className="movie-card-grid"
                  style={{
                    width: '100%',
                    height: 260,
                    borderRadius: 10,
                    backgroundImage: `url("${thumb}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
                  }}
                  onClick={() => openDetail(m.id)}
                />
                <button
                  onClick={() => removeFromList(m.id)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: 8,
                    background: 'rgba(0,0,0,0.6)',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 8px',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
