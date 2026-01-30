import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import './EmployesList.css';

const EmployesList = () => {
  const { user } = useAuth();
  const { employes, chantiers, chefs } = useData();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');

  // 🔐 Sécurité
  if (!user || (user.role !== 'dg' && user.role !== 'chef')) {
    return (
      <div className="employes-container">
        <h2>Accès refusé</h2>
        <p>Vous n’avez pas l’autorisation.</p>
      </div>
    );
  }

  // 🔍 Filtrage
  const filteredEmployes = employes.filter(emp =>
    `${emp.nom} ${emp.prenom}`.toLowerCase().includes(search.toLowerCase())
  );

  const getChantierName = (id) => {
    const chantier = chantiers.find(c => c.id === id);
    return chantier ? chantier.nom : '—';
  };

  const getChefName = (id) => {
    const chef = chefs.find(c => c.id === id);
    return chef ? chef.nom : '—';
  };

  return (
    <div className="employes-container">
      <div className="employes-header">
        <h1>👥 Liste des employés</h1>

        {user.role === 'chef' && (
          <button
            className="add-btn"
            onClick={() => navigate('/admin-employes')}
          >
            + Ajouter
          </button>
        )}
      </div>

      {/* 🔍 Recherche */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Rechercher un employé..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* 📋 Tableau */}
      <div className="table-wrapper">
        <table className="employes-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Fonction</th>
              <th>Chef</th>
              <th>Chantier</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployes.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty">
                  Aucun employé trouvé
                </td>
              </tr>
            ) : (
              filteredEmployes.map(emp => (
                <tr key={emp.id}>
                  <td>{emp.nom} {emp.prenom}</td>
                  <td>{emp.fonction || '—'}</td>
                  <td>{getChefName(emp.chefId)}</td>
                  <td>{getChantierName(emp.chantierId)}</td>
                  <td>
                    <button
                      className="view-btn"
                      onClick={() => navigate(`/employes/${emp.id}`)}
                    >
                      👁️ Voir
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployesList;
