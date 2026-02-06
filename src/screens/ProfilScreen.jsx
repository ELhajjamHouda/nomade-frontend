import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../components/Profil.css';

const ProfilScreen = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = () => {
    if (passwords.new !== passwords.confirm) {
      setMessage('Les mots de passe ne correspondent pas');
      return;
    }
    if (passwords.new.length < 6) {
      setMessage('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    // Simuler le changement de mot de passe
    setMessage('Mot de passe modifié avec succès!');
    setPasswords({ current: '', new: '', confirm: '' });
    setTimeout(() => {
      setShowChangePassword(false);
      setMessage('');
    }, 2000);
  };

  const toggle2FA = () => {
    setTwoFAEnabled(!twoFAEnabled);
    setMessage(twoFAEnabled ? '2FA désactivé' : '2FA activé');
    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div className="profil-container">
      <div className="profil-header">
        <h1>Profil</h1>
      </div>

      <div className="profil-card">
        <div className="avatar-section">
          <div className="avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-info">
            <h2>{user?.name || 'Utilisateur'}</h2>
            <p className="user-role">
              {user?.role === 'chef' ? '👷 Chef de chantier' : '👔 Directeur Général'}
            </p>
            <p className="user-username">@{user?.username}</p>
          </div>
        </div>
      </div>

      <div className="section-title">Sécurité</div>

      <div className="security-card">
        <div className="security-item">
          <div className="security-info">
            <h3>Authentification à deux facteurs</h3>
            <p>Protégez votre compte avec un code supplémentaire</p>
          </div>
          <div
            className={`toggle-switch-large ${twoFAEnabled ? 'active' : ''}`}
            onClick={toggle2FA}
          >
            <div className="toggle-slider-large"></div>
          </div>
        </div>
      </div>

      <div className="security-card">
        <div className="security-item">
          <div className="security-info">
            <h3>Changer le mot de passe</h3>
            <p>Mettez à jour votre mot de passe régulièrement</p>
          </div>
          <button
            className="action-button"
            onClick={() => setShowChangePassword(!showChangePassword)}
          >
            Modifier
          </button>
        </div>

        {showChangePassword && (
          <div className="password-form">
            <div className="input-group">
              <label>Mot de passe actuel</label>
              <input
                type="password"
                value={passwords.current}
                onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                placeholder="Entrez votre mot de passe actuel"
              />
            </div>
            <div className="input-group">
              <label>Nouveau mot de passe</label>
              <input
                type="password"
                value={passwords.new}
                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                placeholder="Entrez votre nouveau mot de passe"
              />
            </div>
            <div className="input-group">
              <label>Confirmer le mot de passe</label>
              <input
                type="password"
                value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                placeholder="Confirmez votre nouveau mot de passe"
              />
            </div>
            <button className="save-button" onClick={handleChangePassword}>
              Enregistrer
            </button>
          </div>
        )}
      </div>

      {message && (
        <div className={`message ${message.includes('succès') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="logout-section">
        <button className="logout-button" onClick={handleLogout}>
          Se déconnecter
        </button>
      </div>
    </div>
  );
};

export default ProfilScreen;
