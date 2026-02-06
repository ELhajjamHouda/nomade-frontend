import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../components/Login.css';

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Rediriger si déjà connecté
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(username, password, show2FA ? twoFactorCode : null);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Erreur de connexion');
      setLoading(false);
    }
  };

  const handleUsernamePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Vérifier les identifiants d'abord
    if ((username === 'chef1' && password === 'chef1') || (username === 'dg' && password === 'dg')) {
      // Identifiants corrects, afficher le 2FA
      setTimeout(() => {
        setShow2FA(true);
        setLoading(false);
      }, 1000);
    } else {
      // Identifiants incorrects
      setError('Identifiants incorrects');
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Nomade</h1>
          <p>Gestion de présence</p>
        </div>

        {!show2FA ? (
          <form onSubmit={handleUsernamePasswordSubmit} className="login-form">
            <div className="input-group">
              <label>Nom d'utilisateur</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Entrez votre nom d'utilisateur"
                required
                disabled={loading}
              />
            </div>

            <div className="input-group">
              <label>Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
                required
                disabled={loading}
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Vérification...
                </>
              ) : (
                'Continuer'
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label>Code 2FA</label>
              <input
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="Entrez le code à 6 chiffres"
                maxLength="6"
                required
                disabled={loading}
              />
              <small>Code de démo: 123456</small>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Connexion...
                </>
              ) : (
                'Se connecter'
              )}
            </button>

            <button
              type="button"
              className="back-button"
              onClick={() => {
                setShow2FA(false);
                setError('');
              }}
            >
              Retour
            </button>
          </form>
        )}

        <div className="login-footer">
          <p>Comptes de démo:</p>
          <p><strong>Chef:</strong> chef1 / chef1</p>
          <p><strong>DG:</strong> dg / dg</p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
