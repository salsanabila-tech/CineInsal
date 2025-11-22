// src/pages/Home.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MovieRow from '../components/MovieRow.jsx';
import MovieCard from '../components/MovieCard.jsx';

/*
  Enhancements:
  - Autoplay banner: if featured.trailer is a YouTube link, embed autoplay muted iframe in hero
  - Genre filtering: drop-down to filter the rows by genre (affects Recommended section)
  - Recommendations: "Recommended for you" generated from genres present in user's myList (localStorage). Fallback to Top Picks.
*/

function toEmbedUrl(url) {
  if (!url) return null;

  // If it's already an embed link
  if (url.includes('/embed/')) {
    return url + (url.includes('?') ? '&' : '?') + 'autoplay=1&mute=1&controls=0&rel=0&modestbranding=1';
  }

  try {
    const u = new URL(url);

    // Standard youtube.com/watch?v=...
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      const id = u.searchParams.get('v');
      return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&rel=0&modestbranding=1`;
    }

    // Short youtu.be/xxxx
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '');
      return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&rel=0&modestbranding=1`;
    }
  } catch (e) {
    return null;
  }

  return null;
}

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [loading, setLoading] = useState(true);
  const [genreFilter, setGenreFilter] = useState('All');
  const [genres, setGenres] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    fetch('/data/movie.json')
      .then((r) => {
        if (!r.ok) throw new Error('failed');
        return r.json();
      })
      .then((data) => {
        if (!mounted) return;
        const arr = Array.isArray(data) ? data : [];
        setMovies(arr);
        if (arr.length > 0) setFeatured(arr[0]);
        // collect genre list
        const g = new Set();
        arr.forEach((m) => {
          if (Array.isArray(m.genre)) m.genre.forEach((gg) => g.add(gg));
        });
        setGenres(['All', ...Array.from(g)]);
      })
      .catch((e) => {
        console.error(e);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => (mounted = false);
  }, []);

  const ensurePublic = (p) => (p && p.startsWith('/') ? p : `/${p}`);

  if (loading) return <div style={{ padding: 40, color: '#fff' }}>Loading...</div>;

  // prepare categories
  let trending = movies.slice(0, 12);
  let topPicks = movies.filter((m) => m.rating >= 8).slice(0, 12);
  let recent = movies.slice(8, 24);
  let action = movies.filter((m) => m.genre && m.genre.includes('Action')).slice(0, 12);

  // apply genre filter to recommendation logic and specific rows if desired
  const genreSelected = genreFilter !== 'All' ? genreFilter : null;

  if (genreSelected) {
    trending = trending.filter((m) => m.genre && m.genre.includes(genreSelected));
    topPicks = topPicks.filter((m) => m.genre && m.genre.includes(genreSelected));
    recent = recent.filter((m) => m.genre && m.genre.includes(genreSelected));
    action = action.filter((m) => m.genre && m.genre.includes(genreSelected));
  }

  // Recommendations: based on genres in user's myList
  const userSaved = JSON.parse(localStorage.getItem('myList') || '[]');
  let recommended = [];

  if (Array.isArray(userSaved) && userSaved.length > 0) {
    // collect genres from saved movies
    const savedMovies = movies.filter((m) => userSaved.includes(m.id));
    const savedGenres = new Set();
    savedMovies.forEach((s) => (s.genre || []).forEach((gg) => savedGenres.add(gg)));
    // recommend movies that share genres but are not already saved
    recommended = movies
      .filter((m) => {
        if (userSaved.includes(m.id)) return false;
        if (!m.genre) return false;
        return m.genre.some((gg) => savedGenres.has(gg));
      })
      .slice(0, 12);
  }

  // fallback if empty
  if (recommended.length === 0) {
    recommended = topPicks.slice(0, 12);
  }

  const featuredEmbed = featured ? toEmbedUrl(featured.trailer) : null;

  return (
    <main className="page-root" style={{ color: '#fff' }}>
      {/* HERO */}
      <section
        className="hero"
        style={{
          backgroundImage: featuredEmbed ? undefined : featured ? `url("${ensurePublic(featured.banner)}")` : undefined,
        }}
      >
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>{featured?.title || 'Watch Amazing Movies'}</h1>
          <p style={{ maxWidth: 640, opacity: 0.95 }}>{featured?.description || 'Discover curated films and trending picks.'}</p>
          <div style={{ marginTop: 18 }}>
            <button className="btn" onClick={() => featured && navigate(`/detail/${featured.id}`)}>
              ▶ Watch Now
            </button>
            <button className="btn" onClick={() => document.querySelector('.movies-section')?.scrollIntoView({ behavior: 'smooth' })} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: '#fff' }}>
              Browse
            </button>
          </div>
        </div>

        {/* if featured has an embedable trailer, show autoplay muted iframe behind content */}
        {featuredEmbed ? (
          <div className="hero-trailer" aria-hidden>
            <iframe title="featured-video" src={featuredEmbed} frameBorder="0" allow="autoplay; fullscreen" className="hero-trailer-iframe" />
          </div>
        ) : null}
      </section>

      {/* Filters */}
      <div className="filter-bar" style={{ padding: '16px 32px', display: 'flex', gap: 12, alignItems: 'center' }}>
        <label style={{ opacity: 0.85 }}>Filter by genre:</label>
        <select value={genreFilter} onChange={(e) => setGenreFilter(e.target.value)} style={{ padding: '8px 10px', borderRadius: 6 }}>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <div style={{ marginLeft: 'auto', opacity: 0.85 }}>{userSaved.length} items in My List</div>
      </div>

      {/* Recommended */}
      <MovieRow title="Recommended for you" movies={recommended} variant="landscape" showBadge />

      {/* Rows (Netflix-like) */}
      <MovieRow title="Trending Now" movies={trending} variant="landscape" showBadge />
      <MovieRow title="Top Picks" movies={topPicks} variant="landscape" showBadge />
      <MovieRow title="Recently Added" movies={recent} variant="landscape" showBadge />
      <MovieRow title="Action & Adventure" movies={action} variant="landscape" showBadge />

      {/* All posters slider */}
      <section className="movies-section">
        <h2 className="section-title">All Posters</h2>
        <div className="movie-slider" style={{ paddingBottom: 12 }}>
          {movies.map((m) => (
            <MovieCard key={m.id} movie={{ ...m, thumbnail: ensurePublic(m.thumbnail) }} onClick={() => navigate(`/detail/${m.id}`)} />
          ))}
        </div>
      </section>
    </main>
  );
}
