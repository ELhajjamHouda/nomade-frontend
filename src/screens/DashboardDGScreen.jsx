import { useData } from '../contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import '../components/Dashboard.css';

const DashboardDGScreen = () => {
  const { chantiers, employes, presences, isOnline } = useData();
  const navigate = useNavigate();

  const todayPresences = presences.filter(
    p => new Date(p.date).toDateString() === new Date().toDateString()
  );

  const tauxPresence = employes.length > 0 
    ? Math.round((todayPresences.filter(p => p.present).length / employes.length) * 100)
    : 0;

  const chantierData = chantiers.map(chantier => {
    const chantierEmployes = employes.filter(e => e.chantierId === chantier.id);
    const presents = todayPresences.filter(
      p => p.chantierId === chantier.id && p.present
    ).length;
    return {
      name: chantier.nom.split(' - ')[1] || chantier.nom,
      presents,
      absents: chantierEmployes.length - presents
    };
  });

  const topEmployes = employes.map(emp => {
    const presencesCount = presences.filter(
      p => p.employeId === emp.id && p.present
    ).length;
    return { ...emp, presences: presencesCount };
  })
  .sort((a, b) => b.presences - a.presences)
  .slice(0, 5);

  const presenceData = [
    { name: 'Présents', value: todayPresences.filter(p => p.present).length, color: '#4ade80' },
    { name: 'Absents', value: employes.length - todayPresences.filter(p => p.present).length, color: '#f87171' }
  ];

  const COLORS = ['#4ade80', '#f87171'];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Tableau de bord</h1>
        <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
          {isOnline ? '🟢 En ligne' : '🔴 Hors ligne'}
        </div>
      </div>

      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-value">{chantiers.length}</div>
          <div className="stat-label">Chantiers</div>
        </div>
        <div className="stat-card primary">
          <div className="stat-value">{tauxPresence}%</div>
          <div className="stat-label">Taux présence</div>
        </div>
        <div className="stat-card success">
          <div className="stat-value">{employes.length}</div>
          <div className="stat-label">Employés</div>
        </div>
      </div>

      <div className="admin-actions">
        <button 
          className="admin-action-btn"
          onClick={() => navigate('/admin/chantiers')}
        >
          🏗️ Gérer les chantiers
        </button>
        <button 
          className="admin-action-btn"
          onClick={() => navigate('/employes')}
        >
          👥 Gérer les employés
        </button>
      </div>

      <div className="section-title">Présence par chantier</div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chantierData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="presents" fill="#4ade80" name="Présents" />
            <Bar dataKey="absents" fill="#f87171" name="Absents" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="section-title">Répartition présence</div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={presenceData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {presenceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="section-title">Top 5 employés</div>
      <div className="top-employes">
        {topEmployes.map((emp, index) => (
          <div key={emp.id} className="top-employe-item">
            <div className="rank">{index + 1}</div>
            <div className="employe-info">
              <div className="employe-name">{emp.nom}</div>
              <div className="employe-stats">{emp.presences} jours présents</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardDGScreen;
