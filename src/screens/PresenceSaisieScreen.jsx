import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import '../components/PresenceSaisie.css';

const PresenceSaisieScreen = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { employes, savePresence, isOnline, syncOfflineData, deactivateEmploye } = useData();
  const navigate = useNavigate();

  const chantierEmployes = employes.filter(e => 
    e.chantierId === parseInt(id) && (e.active !== false)
  );
  const [presenceFlags, setPresenceFlags] = useState({});
  const [heures, setHeures] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Initialiser les présences
    const initialPresences = {};
    const initialHeures = {};
    chantierEmployes.forEach(emp => {
      initialPresences[emp.id] = true;
      initialHeures[`hours_${emp.id}`] = '8';
    });
    setPresenceFlags(initialPresences);
    setHeures(initialHeures);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (isOnline) {
      syncOfflineData();
    }
  }, [isOnline]);

  const filteredEmployes = chantierEmployes.filter(emp => {
    const fullName = `${emp.nom} ${emp.prenom || ''}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });

  const togglePresence = (employeId) => {
    setPresenceFlags(prev => ({
      ...prev,
      [employeId]: !prev[employeId]
    }));
    // Clear hours if marking as absent, set default if marking as present
    if (presenceFlags[employeId]) {
      setHeures(prev => ({
        ...prev,
        [`hours_${employeId}`]: '0'
      }));
    } else {
      setHeures(prev => ({
        ...prev,
        [`hours_${employeId}`]: '8'
      }));
    }
  };

  const handleHeuresChange = (employeId, value) => {
    setHeures(prev => ({
      ...prev,
      [`hours_${employeId}`]: value
    }));
  };

  const handleDeactivate = (employeId, employeName) => {
    if (window.confirm(`Êtes-vous sûr de vouloir désactiver ${employeName} ?`)) {
      deactivateEmploye(employeId);
    }
  };

  const validateForm = () => {
    for (const emp of chantierEmployes) {
      if (presenceFlags[emp.id] && (!heures[`hours_${emp.id}`] || heures[`hours_${emp.id}`] <= 0)) {
        return { valid: false, message: `Veuillez saisir les heures pour ${emp.nom}` };
      }
    }
    return { valid: true };
  };

  const handleSubmit = async () => {
    const validation = validateForm();
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    setSaving(true);
    setSaved(false);

    const presenceData = {
      chantierId: parseInt(id),
      date: new Date().toISOString().split('T')[0],
      presences: chantierEmployes.map(emp => ({
        employeId: emp.id,
        present: presenceFlags[emp.id],
        heures: presenceFlags[emp.id] ? parseFloat(heures[`hours_${emp.id}`]) : 0
      }))
    };

    const result = savePresence(presenceData);

    if (result.success) {
      setSaved(true);
      setTimeout(() => {
        if (isOnline) {
          navigate('/dashboard');
        } else {
          alert('Données sauvegardées en local. Elles seront synchronisées à la prochaine connexion.');
        }
      }, 2000);
    }

    setSaving(false);
  };

  return (
    <div className="presence-container">
      <div className="presence-header">
        <button className="back-btn" onClick={() => navigate('/dashboard')} title="Retour">
          ←
        </button>
        <h1>Saisie de présence</h1>
        <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
          {isOnline ? '🟢 En ligne' : '🔴 Hors ligne'}
        </div>
      </div>

      {!isOnline && (
        <div className="offline-warning">
          ⚠️ Mode hors ligne - Les données seront sauvegardées localement
        </div>
      )}

      <div className="search-bar">
        <input
          type="text"
          placeholder="Rechercher un employé..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-wrapper">
        <table className="presence-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Présent</th>
              <th>Heures travaillées</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployes.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty">
                  Aucun employé trouvé
                </td>
              </tr>
            ) : (
              filteredEmployes.map(employe => (
                <tr key={employe.id}>
                  <td className="employee-name">
                    {employe.nom} {employe.prenom || ''}
                  </td>
                  <td className="presence-cell">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={presenceFlags[employe.id] || false}
                        onChange={() => togglePresence(employe.id)}
                      />
                      <span className="checkbox-custom"></span>
                    </label>
                  </td>
                  <td className="hours-cell">
                    <input
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      value={heures[`hours_${employe.id}`] || ''}
                      onChange={(e) => handleHeuresChange(employe.id, e.target.value)}
                      disabled={!presenceFlags[employe.id]}
                      className="hours-input"
                    />
                  </td>
                  <td className="action-cell">
                    <button
                      className="deactivate-btn"
                      onClick={() => handleDeactivate(employe.id, `${employe.nom} ${employe.prenom || ''}`)}
                      title="Désactiver l'employé"
                    >
                      Désactiver
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {saved && (
        <div className="success-message">
          ✓ Données enregistrées avec succès!
        </div>
      )}

      <div className="submit-section">
        <button
          className="submit-button"
          onClick={handleSubmit}
          disabled={saving}
        >
          {saving ? (
            <>
              <span className="spinner"></span>
              Enregistrement...
            </>
          ) : (
            'Envoyer au DG'
          )}
        </button>
      </div>
    </div>
  );
};

export default PresenceSaisieScreen;
