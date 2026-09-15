import { Link } from 'react-router-dom';
import './Navbar.css';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">🌍 Travel Lampung</Link>
      </div>
      <ul className="navbar-menu">
        <li><Link to="/">Home</Link></li>
        {user && (
          <>
            <li><Link to="/preferensi">Preferensi</Link></li>
            <li><Link to="/rekomendasi">Rekomendasi</Link></li>
            <li><Link to="/riwayat">Riwayat</Link></li>
            <li>{user.nama}</li>
            <li><button onClick={onLogout} className="btn-logout">Logout</button></li>
          </>
        )}
        {!user && (
          <>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
}
