import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { rekomendasiService } from '../services/api';
import './Rekomendasi.css';

export default function Rekomendasi() {
  const [rekomendasi, setRekomendasi] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generateRekomendasi();
  }, []);

  const generateRekomendasi = async () => {
    setLoading(true);
    try {
      const res = await rekomendasiService.generate();
      setRekomendasi(res.data);
    } catch (err) {
      alert('Gagal mendapatkan rekomendasi: ' + err.response?.data?.error);
    }
    setLoading(false);
  };

  if (loading) return <div className="loading">Memproses rekomendasi...</div>;

  return (
    <div className="rekomendasi-container">
      <div className="rekomendasi-header">
        <h1>Rekomendasi Destinasi Untuk Anda</h1>
        <button onClick={generateRekomendasi} className="btn-refresh">🔄 Refresh</button>
      </div>

      {rekomendasi.length === 0 ? (
        <div className="no-results">
          <p>Tidak ada rekomendasi. Silakan lengkapi preferensi Anda terlebih dahulu.</p>
          <Link to="/preferensi" className="btn-primary">Atur Preferensi</Link>
        </div>
      ) : (
        <div className="rekomendasi-list">
          {rekomendasi.map((rec, idx) => (
            <div key={idx} className="rekomendasi-item">
              <div className="ranking">#{idx + 1}</div>
              <div className="item-content">
                <Link to={`/destinasi/${rec.destinasi.id}`} className="item-title">
                  <h3>{rec.destinasi.nama}</h3>
                </Link>
                <p className="lokasi">{rec.destinasi.lokasi}</p>
                <p className="alasan">💡 {rec.alasan}</p>
                <div className="score-breakdown">
                  <span className="score-main">Skor: {rec.score.toFixed(1)}/100</span>
                  <div className="breakdown">
                    <small>Kategori: {rec.breakdown.kategori.toFixed(0)}%</small>
                    <small>Aktivitas: {rec.breakdown.aktivitas.toFixed(0)}%</small>
                    <small>Fasilitas: {rec.breakdown.fasilitas.toFixed(0)}%</small>
                    <small>Wilayah: {rec.breakdown.wilayah.toFixed(0)}%</small>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
