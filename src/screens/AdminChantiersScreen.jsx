import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import '../components/AdminChantiers.css';

const AdminChantiersScreen = () => {
  const { user } = useAuth();
  const { chantiers, employes, addChantier, assignEmployeToChantier } = useData();
  const navigate = useNavigate();

  const [form, setForm] = useState({ nom: '', location: '' });
  const [message, setMessage] = useState('');
  const [selectedChantier, setSelectedChantier] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  if (user?.role !== 'dg') {
    return (
      <div className="admin-chantiers-container">
        <h2>Accès restreint</h2>
        <p>Seul le DG peut gérer les chantiers.</p>
      </div>
    );
  }

  // Get active employees only
  const activeEmployes = employes.filter(emp => emp.active !== false);

  // Filter employees for assignment
  const unassignedEmployes = selectedChantier
    ? activeEmployes.filter(emp => emp.chantierId !== selectedChantier.id)
    : [];

  const assignedEmployes = selectedChantier
    ? activeEmployes.filter(emp => emp.chantierId === selectedChantier.id)
    : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateChantier = (e) => {
    e.preventDefault();
    if (!form.nom.trim()) {
      setMessage('Veuillez saisir un nom de chantier');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    const chantierNom = form.location.trim()
      ? `${form.nom} - ${form.location}`
      : form.nom;

    addChantier({ nom: chantierNom, chefId: null });
    setMessage('Chantier créé avec succès ✔');
    setForm({ nom: '', location: '' });
    setTimeout(() => setMessage(''), 2500);
  };

  const handleAssignEmployee = (employeId) => {
    if (selectedChantier) {
      assignEmployeToChantier(employeId, selectedChantier.id);
      setMessage(`Employé assigné au chantier "${selectedChantier.nom}" ✔`);
      setTimeout(() => setMessage(''), 2500);
    }
  };

  const handleUnassignEmployee = (employeId) => {
    if (selectedChantier) {
      assignEmployeToChantier(employeId, null);
      setMessage(`Employé retiré du chantier ✔`);
      setTimeout(() => setMessage(''), 2500);
    }
  };

  const filteredUnassigned = unassignedEmployes.filter(emp => {
    const fullName = `${emp.nom} ${emp.prenom || ''}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="admin-chantiers-container">
      <div className="admin-chantiers-header">
        <button className="back-btn" onClick={() => navigate('/dashboard')} title="Retour">
          ←
        </button>
        <h1>Gestion des chantiers</h1>
      </div>

      {message && (
        <div className={`admin-message ${message.includes('succès') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="admin-chantiers-content">
        {/* Create New Chantier Section */}
        <div className="create-chantier-section">
          <h2 className="section-title">Créer un nouveau chantier</h2>
          <form className="chantier-form" onSubmit={handleCreateChantier}>
            <div className="form-row">
              <label>
                Nom du chantier *
                <input
                  type="text"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  placeholder="Ex: Chantier A"
                  required
                />
              </label>
              <label>
                Localisation
                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Ex: Casablanca"
                />
              </label>
            </div>
            <button type="submit" className="create-btn">
              Créer le chantier
            </button>
          </form>
        </div>

        {/* Chantiers List */}
        <div className="chantiers-list-section">
          <h2 className="section-title">Liste des chantiers</h2>
          <div className="chantiers-grid">
            {chantiers.map(chantier => {
              const chantierEmployes = employes.filter(emp => emp.chantierId === chantier.id);
              return (
                <div
                  key={chantier.id}
                  className={`chantier-card ${selectedChantier?.id === chantier.id ? 'selected' : ''}`}
                  onClick={() => setSelectedChantier(chantier)}
                >
                  <div className="chantier-card-header">
                    <h3>{chantier.nom}</h3>
                    <span className="chantier-status">{chantier.statut}</span>
                  </div>
                  <div className="chantier-card-body">
                    <div className="chantier-stats">
                      <span>{chantierEmployes.length} employé(s)</span>
                    </div>
                    <button
                      className="select-chantier-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedChantier(chantier);
                      }}
                    >
                      {selectedChantier?.id === chantier.id ? 'Sélectionné' : 'Sélectionner'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Employee Assignment Section */}
        {selectedChantier && (
          <div className="assignment-section">
            <h2 className="section-title">
              Assigner des employés à: {selectedChantier.nom}
            </h2>

            {/* Currently Assigned Employees */}
            {assignedEmployes.length > 0 && (
              <div className="assigned-employees">
                <h3>Employés assignés</h3>
                <div className="employees-list">
                  {assignedEmployes.map(emp => (
                    <div key={emp.id} className="employee-item assigned">
                      <span>{emp.nom} {emp.prenom || ''}</span>
                      <button
                        className="remove-btn"
                        onClick={() => handleUnassignEmployee(emp.id)}
                      >
                        Retirer
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Available Employees to Assign */}
            <div className="available-employees">
              <h3>Employés disponibles</h3>
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="Rechercher un employé..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {filteredUnassigned.length === 0 ? (
                <p className="no-employees">Aucun employé disponible</p>
              ) : (
                <div className="employees-list">
                  {filteredUnassigned.map(emp => (
                    <div key={emp.id} className="employee-item">
                      <span>{emp.nom} {emp.prenom || ''}</span>
                      <button
                        className="assign-btn"
                        onClick={() => handleAssignEmployee(emp.id)}
                      >
                        Assigner
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChantiersScreen;
