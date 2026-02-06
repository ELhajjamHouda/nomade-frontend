import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import '../components/Dashboard.css';

const DashboardChefScreen = () => {
  const { user } = useAuth();
  const { chantiers, employes, presences, isOnline } = useData();
  const navigate = useNavigate();

  const userChantiers = chantiers.filter(c => user?.chantiers?.includes(c.id));

  const getChantierStats = (chantierId) => {
    const chantierEmployes = employes.filter(e => e.chantierId === chantierId);
    const todayPresences = presences.filter(
      p => p.chantierId === chantierId && 
      new Date(p.date).toDateString() === new Date().toDateString()
    );
    const presents = todayPresences.filter(p => p.present).length;
    const absents = chantierEmployes.length - presents;
    
    return { total: chantierEmployes.length, presents, absents };
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Bonjour {user?.name}</h1>
        <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
          {isOnline ? '🟢 En ligne' : '🔴 Hors ligne'}
        </div>
      </div>

      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-value">{userChantiers.length}</div>
          <div className="stat-label">Chantiers</div>
        </div>
        <div className="stat-card primary">
          <div className="stat-value">
            {userChantiers.reduce((acc, c) => acc + getChantierStats(c.id).presents, 0)}
          </div>
          <div className="stat-label">Présents</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-value">
            {userChantiers.reduce((acc, c) => acc + getChantierStats(c.id).absents, 0)}
          </div>
          <div className="stat-label">Absents</div>
        </div>
      </div>

      <div className="section-title">Mes chantiers</div>

      <div className="chantiers-list">
        {userChantiers.map(chantier => {
          const stats = getChantierStats(chantier.id);
          return (
            <div key={chantier.id} className="chantier-card">
              <div className="chantier-header">
                <h3>{chantier.nom}</h3>
                <span className={`status-dot ${stats.absents === 0 ? 'success' : 'warning'}`}></span>
              </div>
              <div className="chantier-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.presents}</span>
                  <span className="stat-text">Présents</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">{stats.absents}</span>
                  <span className="stat-text">Absents</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">{stats.total}</span>
                  <span className="stat-text">Total</span>
                </div>
              </div>
              <button
                className="action-button"
                onClick={() => navigate(`/presence/${chantier.id}`)}
              >
                Saisir présence
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardChefScreen;
