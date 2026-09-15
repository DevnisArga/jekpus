import { useState, useEffect } from 'react';
import { rekomendasiService } from '../services/api';
import './Riwayat.css';

export default function Riwayat() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await rekomendasiService.history();
      setHistory(res.data);
    } catch (err) {
      console.error('Error loading history:', err);
    }
    setLoading(false);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="riwayat-container">
      <h1>Riwayat Rekomendasi Anda</h1>

      {history.length === 0 ? (
        <p>Belum ada riwayat rekomendasi.</p>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <div key={item.id} className="history-item">
              <div className="history-date">
                {new Date(item.created_at).toLocaleDateString('id-ID')}
              </div>
              <div className="history-content">
                <h3>Rekomendasi pada {new Date(item.created_at).toLocaleString('id-ID')}</h3>
                <div className="top-results">
                  {JSON.parse(item.hasil_ranking).slice(0, 3).map((rec, idx) => (
                    <div key={idx} className="result-item">
                      <strong>#{idx + 1}</strong> {rec.destinasi.nama} - Skor: {rec.score.toFixed(1)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
