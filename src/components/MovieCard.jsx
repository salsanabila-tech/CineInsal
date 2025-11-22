// src/components/MovieCard.jsx
import React from 'react';

export default function MovieCard({ movie, onClick }) {
  const thumb = movie.thumbnail && (movie.thumbnail.startsWith('/') ? movie.thumbnail : `/${movie.thumbnail}`);
  return (
    <div
      className="movie-card"
      role="button"
      aria-label={movie.title}
      onClick={onClick}
      style={{
        backgroundImage: `url("${thumb}")`,
      }}
    />
  );
}
