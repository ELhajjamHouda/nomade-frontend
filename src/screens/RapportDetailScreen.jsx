import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import '../components/Rapports.css';

const RapportDetailScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rapport, setRapport] = useState(null);

  // Simuler la récupération des données du rapport
  useEffect(() => {
    // En production, on ferait un appel API ici
    const rapports = [
      {
        id: 1,
        type: 'Hebdomadaire',
        date: '2024-01-15',
        periode: 'Semaine du 08/01 au 14/01',
        taille: '2.4 MB',
        description: 'Rapport hebdomadaire détaillé de la semaine du 08 au 14 janvier 2024',
        nombreEmployes: 45,
        heuresTotales: 320,
        chantiers: ['Chantier A', 'Chantier B', 'Chantier C']
      },
      {
        id: 2,
        type: 'Mensuel',
        date: '2024-01-01',
        periode: 'Décembre 2023',
        taille: '8.7 MB',
        description: 'Rapport mensuel complet du mois de décembre 2023',
        nombreEmployes: 52,
        heuresTotales: 1450,
        chantiers: ['Tous les chantiers']
      },
      {
        id: 3,
        type: 'Hebdomadaire',
        date: '2024-01-08',
        periode: 'Semaine du 01/01 au 07/01',
        taille: '2.1 MB',
        description: 'Rapport hebdomadaire détaillé de la semaine du 01 au 07 janvier 2024',
        nombreEmployes: 42,
        heuresTotales: 295,
        chantiers: ['Chantier A', 'Chantier D']
      },
      {
        id: 4,
        type: 'Mensuel',
        date: '2023-12-01',
        periode: 'Novembre 2023',
        taille: '7.9 MB',
        description: 'Rapport mensuel complet du mois de novembre 2023',
        nombreEmployes: 48,
        heuresTotales: 1320,
        chantiers: ['Tous les chantiers']
      }
    ];

    const foundRapport = rapports.find(r => r.id === parseInt(id));
    setRapport(foundRapport);
  }, [id]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const handleDownload = () => {
    alert(`Téléchargement du rapport ${rapport.type} - ${rapport.periode}`);
  };

  const handleSendEmail = () => {
    alert(`Envoi du rapport ${rapport.type} - ${rapport.periode} par email`);
  };

  if (!rapport) {
    return (
      <div className="rapports-container">
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <p>Rapport introuvable</p>
          <button className="action-btn download" onClick={() => navigate('/rapports')}>
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rapports-container">
      <div className="rapports-header">
        <button className="back-btn" onClick={() => navigate('/rapports')} title="Retour">
          ←
        </button>
        <h1>Détails du Rapport</h1>
        <p className="subtitle">{rapport.type} - {rapport.periode}</p>
      </div>

      <div className="rapport-detail-card">
        <div className="rapport-detail-header">
          <div className="pdf-icon">📄</div>
          <div className="detail-info">
            <div className="rapport-type">{rapport.type}</div>
            <div className="rapport-periode">{rapport.periode}</div>
            <div className="rapport-date">{formatDate(rapport.date)}</div>
          </div>
        </div>

        <div className="rapport-detail-content">
          <div className="detail-section">
            <h3>Description</h3>
            <p>{rapport.description}</p>
          </div>

          <div className="detail-stats">
            <div className="stat-item">
              <div className="stat-label">Taille</div>
              <div className="stat-value">{rapport.taille}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Nombre d'employés</div>
              <div className="stat-value">{rapport.nombreEmployes}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Heures totales</div>
              <div className="stat-value">{rapport.heuresTotales}h</div>
            </div>
          </div>

          <div className="detail-section">
            <h3>Chantiers concernés</h3>
            <ul className="chantiers-list">
              {rapport.chantiers.map((chantier, index) => (
                <li key={index}>{chantier}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rapport-actions">
          <button
            className="action-btn download"
            onClick={handleDownload}
          >
            <span>⬇️</span>
            Télécharger
          </button>
          <button
            className="action-btn email"
            onClick={handleSendEmail}
          >
            <span>✉️</span>
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
};

export default RapportDetailScreen;
