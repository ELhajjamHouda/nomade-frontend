import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import '../components/EmployesListDG.css';

const EmployesListDGScreen = () => {
  const { user } = useAuth();
  const { employes, chantiers, fetchEmployes, loadingEmployes, toggleEmployeActif, deleteEmploye } = useData();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [selectedChantier, setSelectedChantier] = useState('');

  // Charger les employés au montage du composant
  useEffect(() => {
    fetchEmployes();
  }, [fetchEmployes]);

  // 🔐 Sécurité
  if (!user || user.role !== 'dg') {
    return (
      <div className="employes-list-dg-container">
        <h2>Accès refusé</h2>
        <p>Seul le DG peut accéder à cette page.</p>
      </div>
    );
  }

  // 🔍 Filtrage
  let filteredEmployes = employes.filter(emp => {
    const matchesSearch = `${emp.nom || ''} ${emp.prenom || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchesChantier = !selectedChantier || emp.chantierId === parseInt(selectedChantier);
    return matchesSearch && matchesChantier;
  });

  const getChantierName = (chantierId) => {
    if (!chantierId) return '—';
    const chantier = chantiers.find(c => c.id === chantierId);
    return chantier ? (chantier.nom.split(' - ')[1] || chantier.nom) : '—';
  };

  const getStatusInfo = (employe) => {
    // Si le compte est inactif
    if (employe.actif === false) {
      return { emoji: '🔴', text: 'Inactif', color: '#ef4444' };
    }
    
    // Ici tu peux ajouter d'autres logiques selon tes besoins
    // Par exemple, vérifier si l'employé est en congé ou en arrêt maladie
    // Pour l'instant, on utilise juste actif/inactif
    // Tu peux étendre avec des champs comme employe.enCongé, employe.arretMaladie, etc.
    
    return { emoji: '🟢', text: 'Actif', color: '#22c55e' };
  };

  const handleToggleActif = async (e, employeId, currentActif) => {
    e.stopPropagation(); // Empêcher la navigation
    try {
      await toggleEmployeActif(employeId, !currentActif);
    } catch (error) {
      console.error("Erreur lors du changement de statut :", error);
    }
  };

  const handleEdit = (e, employeId) => {
    e.stopPropagation(); // Empêcher la navigation
    // Trouver l'employé à modifier
    const employe = employes.find(emp => emp.id === employeId);
    if (employe) {
      // Passer les données de l'employé via le state de navigation
      navigate('/admin/employes', { state: { editEmploye: employe } });
    }
  };

  const handleDelete = async (e, employeId, employeNom) => {
    e.stopPropagation(); // Empêcher la navigation
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${employeNom} ?`)) {
      try {
        await deleteEmploye(employeId);
      } catch (error) {
        console.error("Erreur lors de la suppression :", error);
      }
    }
  };

  return (
    <div className="employes-list-dg-container">
      {/* En-tête avec bouton retour + titre */}
      <div className="employes-list-header">
        <button className="back-btn" onClick={() => navigate(-1)} title="Retour">
          ←
        </button>
        <h1 className="page-title">👥 Employés</h1>
      </div>

      {/* Barre de recherche + Filtre */}
      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Rechercher un nom..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        <select
          value={selectedChantier}
          onChange={(e) => setSelectedChantier(e.target.value)}
          className="filter-select"
        >
          <option value="">Tous les chantiers</option>
          {chantiers.map(chantier => (
            <option key={chantier.id} value={chantier.id}>
              {chantier.nom.split(' - ')[1] || chantier.nom}
            </option>
          ))}
        </select>
      </div>

      {/* Compteur */}
      <div className="total-counter">
        TOTAL : {filteredEmployes.length} Employé{filteredEmployes.length > 1 ? 's' : ''}
      </div>

      {/* Liste des employés */}
      <div className="employes-cards-container">
        {filteredEmployes.length === 0 ? (
          <div className="empty-state">
            Aucun employé trouvé
          </div>
        ) : (
          filteredEmployes.map(emp => {
            const statusInfo = getStatusInfo(emp);
            return (
              <div
                key={emp.id}
                className="employe-card"
              >
                <div className="card-content">
                  {/* Photo */}
                  <div className="employe-photo">
                    {emp.nom?.[0]?.toUpperCase() || '?'}
                  </div>

                  {/* Infos */}
                  <div className="employe-info">
                    <div className="employe-name">
                      {emp.prenom || ''} {emp.nom || ''}
                    </div>
                    <div className="employe-details">
                      {emp.fonction || '—'} • {getChantierName(emp.chantierId)}
                    </div>
                    <div className="employe-status" style={{ color: statusInfo.color }}>
                      <span>{statusInfo.emoji}</span> {statusInfo.text}
                    </div>
                  </div>

                  {/* Boutons d'actions alignés à droite */}
                  <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                    {/* Bouton Modifier */}
                    <button
                      className="action-btn edit-btn"
                      onClick={(e) => handleEdit(e, emp.id)}
                      title="Modifier"
                    >
                      ✏️
                    </button>

                    {/* Bouton Supprimer */}
                    <button
                      className="action-btn delete-btn"
                      onClick={(e) => handleDelete(e, emp.id, `${emp.prenom} ${emp.nom}`)}
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bouton flottant Ajouter */}
      <button
        className="floating-add-btn"
        onClick={() => navigate('/admin/employes')}
        title="Ajouter un employé"
      >
        ➕
      </button>
    </div>
  );
};

export default EmployesListDGScreen;
