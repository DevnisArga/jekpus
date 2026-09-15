import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import DestinasiDetail from './pages/DestinasiDetail';
import Preferensi from './pages/Preferensi';
import Rekomendasi from './pages/Rekomendasi';
import Riwayat from './pages/Riwayat';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Home />} />
        <Route path="/destinasi/:id" element={<DestinasiDetail />} />
        {user && (
          <>
            <Route path="/preferensi" element={<Preferensi />} />
            <Route path="/rekomendasi" element={<Rekomendasi />} />
            <Route path="/riwayat" element={<Riwayat />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
