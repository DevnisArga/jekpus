import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { destinasiService } from '../services/api';
import './Home.css';

export default function Home() {
  const [destinasi, setDestinasi] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDestinasi();
  }, [page]);

  const loadDestinasi = async () => {
    setLoading(true);
    try {
      const res = await destinasiService.list(page);
      setDestinasi(res.data.data);
    } catch (err) {
      console.error('Error loading destinasi:', err);
    }
    setLoading(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    try {
      const res = await destinasiService.search(search);
      setDestinasi(res.data);
    } catch (err) {
      console.error('Search error:', err);
    }
  };

  return (
    <div className="home-container">
      <div className="hero">
        <h1>Jelajahi Keindahan Lampung</h1>
        <p>Temukan destinasi wisata terbaik sesuai dengan preferensi Anda</p>
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Cari destinasi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Cari</button>
      </form>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="destinasi-grid">
          {destinasi.map((d) => (
            <Link key={d.id} to={`/destinasi/${d.id}`} className="destinasi-card">
              <div className="card-header">
                <h3>{d.nama}</h3>
                <span className="rating">⭐ {d.rating || '-'}</span>
              </div>
              <p>{d.lokasi}</p>
              <p className="kabupaten">{d.kabupaten}</p>
              <p className="harga">Rp {d.harga_min?.toLocaleString()} - {d.harga_max?.toLocaleString()}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="pagination">
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
        <span>Halaman {page}</span>
        <button onClick={() => setPage(p => p + 1)}>Next →</button>
      </div>
    </div>
  );
}
