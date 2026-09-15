import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { destinasiService, ulasanService } from '../services/api';
import './DestinasiDetail.css';

export default function DestinasiDetail() {
  const { id } = useParams();
  const [destinasi, setDestinasi] = useState(null);
  const [rating, setRating] = useState(5);
  const [isi_ulasan, setIsiUlasan] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
    loadDestinasi();
  }, [id]);

  const loadDestinasi = async () => {
    try {
      const res = await destinasiService.detail(id);
      setDestinasi(res.data);
    } catch (err) {
      console.error('Error loading destinasi:', err);
    }
    setLoading(false);
  };

  const handleSubmitUlasan = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Silakan login terlebih dahulu');
      return;
    }
    try {
      await ulasanService.create(id, rating, isi_ulasan);
      setRating(5);
      setIsiUlasan('');
      loadDestinasi();
    } catch (err) {
      alert('Gagal menambah ulasan: ' + err.response?.data?.error);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!destinasi) return <div>Destinasi tidak ditemukan</div>;

  return (
    <div className="detail-container">
      <div className="detail-header">
        <h1>{destinasi.nama}</h1>
        <p className="rating">⭐ {destinasi.rating || 'Belum ada rating'}</p>
      </div>

      <div className="detail-info">
        <div className="info-section">
          <h3>Informasi</h3>
          <p><strong>Lokasi:</strong> {destinasi.lokasi}</p>
          <p><strong>Kabupaten:</strong> {destinasi.kabupaten}</p>
          <p><strong>Harga:</strong> Rp {destinasi.harga_min?.toLocaleString()} - {destinasi.harga_max?.toLocaleString()}</p>
          <p><strong>Jam Operasional:</strong> {destinasi.jam_buka} - {destinasi.jam_tutup}</p>
          <p><strong>Deskripsi:</strong> {destinasi.deskripsi}</p>
        </div>

        {destinasi.kategori && destinasi.kategori.length > 0 && (
          <div className="info-section">
            <h3>Kategori</h3>
            <div className="tags">
              {destinasi.kategori.map(k => <span key={k.id}>{k.nama}</span>)}
            </div>
          </div>
        )}

        {destinasi.aktivitas && destinasi.aktivitas.length > 0 && (
          <div className="info-section">
            <h3>Aktivitas</h3>
            <div className="tags">
              {destinasi.aktivitas.map(a => <span key={a.id}>{a.nama}</span>)}
            </div>
          </div>
        )}

        {destinasi.fasilitas && destinasi.fasilitas.length > 0 && (
          <div className="info-section">
            <h3>Fasilitas</h3>
            <div className="tags">
              {destinasi.fasilitas.map(f => <span key={f.id}>{f.nama}</span>)}
            </div>
          </div>
        )}
      </div>

      <div className="review-section">
        <h3>Ulasan ({destinasi.ulasan?.length || 0})</h3>

        {user && (
          <form onSubmit={handleSubmitUlasan} className="review-form">
            <select value={rating} onChange={(e) => setRating(parseInt(e.target.value))}>
              <option value="5">⭐⭐⭐⭐⭐ Sangat Bagus</option>
              <option value="4">⭐⭐⭐⭐ Bagus</option>
              <option value="3">⭐⭐⭐ Cukup</option>
              <option value="2">⭐⭐ Kurang</option>
              <option value="1">⭐ Buruk</option>
            </select>
            <textarea
              placeholder="Tulis ulasan Anda..."
              value={isi_ulasan}
              onChange={(e) => setIsiUlasan(e.target.value)}
              required
            ></textarea>
            <button type="submit">Kirim Ulasan</button>
          </form>
        )}

        <div className="reviews-list">
          {destinasi.ulasan?.map(u => (
            <div key={u.id} className="review-item">
              <div className="review-header">
                <strong>{u.pengguna_nama}</strong>
                <span>{'⭐'.repeat(u.rating)}</span>
              </div>
              <p>{u.isi_ulasan}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
