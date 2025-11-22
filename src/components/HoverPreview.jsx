import React from 'react';

export default function HoverPreview({ movie, onPlay, onToggle }) {
  if (!movie) return null;

  const thumb = movie.thumbnail && (movie.thumbnail.startsWith('/') ? movie.thumbnail : `/${movie.thumbnail}`);

  return (
    <div className="hover-inner">
      <div className="hover-media">
        {/* 🔥 JIKA ADA TRAILER — autoplay via iframe */}
        {movie.embed ? (
          <iframe className="hover-video" src={movie.embed} allow="autoplay; encrypted-media" frameBorder="0" muted />
        ) : (
          /* fallback ke thumbnail */
          <div className="hover-thumb" style={{ backgroundImage: `url("${thumb}")` }} />
        )}
      </div>

      <div className="hover-body">
        <div className="hover-title">{movie.title}</div>

        <div className="hover-sub">
          {(movie.genre || []).join(' • ')} • {movie.rating} / 10
        </div>

        <p className="hover-desc">{movie.description?.slice(0, 200)}...</p>

        <div className="hover-actions">
          <button className="btn-play" onClick={() => onPlay(movie)}>
            ▶ Play
          </button>

          <button className="btn-add" onClick={() => onToggle(movie)}>
            {movie._inList ? 'Remove' : '+ My List'}
          </button>
        </div>
      </div>
    </div>
  );
}
