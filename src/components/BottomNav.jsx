import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './BottomNav.css';

const BottomNav = () => {
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="bottom-nav">
      <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
        <span className="nav-icon">📊</span>
        <span className="nav-label">Dashboard</span>
      </Link>
      {user?.role === 'dg' && (
        <Link to="/employes" className={`nav-item ${isActive('/employes') ? 'active' : ''}`}>
          <span className="nav-icon">👥</span>
          <span className="nav-label">Employés</span>
        </Link>
      )}
      <Link to="/rapports" className={`nav-item ${isActive('/rapports') ? 'active' : ''}`}>
        <span className="nav-icon">📄</span>
        <span className="nav-label">Rapports</span>
      </Link>
      <Link to="/profil" className={`nav-item ${isActive('/profil') ? 'active' : ''}`}>
        <span className="nav-icon">👤</span>
        <span className="nav-label">Profil</span>
      </Link>
    </nav>
  );
};

export default BottomNav;

