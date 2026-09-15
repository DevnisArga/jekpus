import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { preferensiService } from '../services/api';
import './Preferensi.css';

export default function Preferensi() {
  const [kategori_ids, setKategoriIds] = useState([]);
  const [aktivitas_ids, setAktivitasIds] = useState([]);
  const [kabupaten_kota_ids, setKabupatenKotaIds] = useState([]);
  const [durasi_min, setDurasiMin] = useState('');
  const [durasi_max, setDurasiMax] = useState('');
  const [anggaran_min, setAnggaranMin] = useState('');
  const [anggaran_max, setAnggaranMax] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const kategoriOptions = [
    { id: 1, nama: 'Pantai' },
    { id: 2, nama: 'Gunung' },
    { id: 3, nama: 'Air Terjun' },
    { id: 4, nama: 'Budaya' },
    { id: 5, nama: 'Kuliner' }
  ];

  const aktivitasOptions = [
    { id: 1, nama: 'Hiking' },
    { id: 2, nama: 'Berenang' },
    { id: 3, nama: 'Fotografi' },
    { id: 4, nama: 'Piknik' },
    { id: 5, nama: 'Kuliner' }
  ];

  const kabupatenOptions = [
    { id: 1, nama: 'Bandar Lampung' },
    { id: 2, nama: 'Lampung Utara' },
    { id: 3, nama: 'Lampung Tengah' },
    { id: 4, nama: 'Lampung Barat' }
  ];

  useEffect(() => {
    loadPreferensi();
  }, []);

  const loadPreferensi = async () => {
    try {
      const res = await preferensiService.get();
      if (res.data.kategori_ids) setKategoriIds(res.data.kategori_ids);
      if (res.data.aktivitas_ids) setAktivitasIds(res.data.aktivitas_ids);
      if (res.data.kabupaten_kota_ids) setKabupatenKotaIds(res.data.kabupaten_kota_ids);
      setDurasiMin(res.data.durasi_min || '');
      setDurasiMax(res.data.durasi_max || '');
      setAnggaranMin(res.data.anggaran_min || '');
      setAnggaranMax(res.data.anggaran_max || '');
    } catch (err) {
      console.log('Preferensi belum ada, membuat baru');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await preferensiService.save({
        kategori_ids,
        aktivitas_ids,
        kabupaten_kota_ids,
        durasi_min: durasi_min ? parseInt(durasi_min) : null,
        durasi_max: durasi_max ? parseInt(durasi_max) : null,
        anggaran_min: anggaran_min ? parseInt(anggaran_min) : null,
        anggaran_max: anggaran_max ? parseInt(anggaran_max) : null
      });
      alert('Preferensi disimpan! Sekarang dapatkan rekomendasi.');
      navigate('/rekomendasi');
    } catch (err) {
      alert('Gagal menyimpan preferensi');
    }
  };

  const toggleCheckbox = (id, state, setState) => {
    if (state.includes(id)) {
      setState(state.filter(x => x !== id));
    } else {
      setState([...state, id]);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="preferensi-container">
      <h1>Atur Preferensi Wisata Anda</h1>
      <form onSubmit={handleSubmit} className="preferensi-form">

        <div className="form-section">
          <h3>Jenis Wisata</h3>
          {kategoriOptions.map(k => (
            <label key={k.id}>
              <input
                type="checkbox"
                checked={kategori_ids.includes(k.id)}
                onChange={() => toggleCheckbox(k.id, kategori_ids, setKategoriIds)}
              />
              {k.nama}
            </label>
          ))}
        </div>

        <div className="form-section">
          <h3>Aktivitas Favorit</h3>
          {aktivitasOptions.map(a => (
            <label key={a.id}>
              <input
                type="checkbox"
                checked={aktivitas_ids.includes(a.id)}
                onChange={() => toggleCheckbox(a.id, aktivitas_ids, setAktivitasIds)}
              />
              {a.nama}
            </label>
          ))}
        </div>

        <div className="form-section">
          <h3>Wilayah Pilihan</h3>
          {kabupatenOptions.map(k => (
            <label key={k.id}>
              <input
                type="checkbox"
                checked={kabupaten_kota_ids.includes(k.id)}
                onChange={() => toggleCheckbox(k.id, kabupaten_kota_ids, setKabupatenKotaIds)}
              />
              {k.nama}
            </label>
          ))}
        </div>

        <div className="form-section">
          <h3>Durasi Kunjungan (hari)</h3>
          <input
            type="number"
            placeholder="Min"
            value={durasi_min}
            onChange={(e) => setDurasiMin(e.target.value)}
          />
          <input
            type="number"
            placeholder="Max"
            value={durasi_max}
            onChange={(e) => setDurasiMax(e.target.value)}
          />
        </div>

        <div className="form-section">
          <h3>Anggaran (Rp)</h3>
          <input
            type="number"
            placeholder="Min"
            value={anggaran_min}
            onChange={(e) => setAnggaranMin(e.target.value)}
          />
          <input
            type="number"
            placeholder="Max"
            value={anggaran_max}
            onChange={(e) => setAnggaranMax(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-submit">Simpan & Dapatkan Rekomendasi</button>
      </form>
    </div>
  );
}
