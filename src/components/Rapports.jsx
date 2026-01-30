import { useState } from 'react';
import './Rapports.css';

const Rapports = () => {
  const [rapports] = useState([
    {
      id: 1,
      type: 'Hebdomadaire',
      date: '2024-01-15',
      periode: 'Semaine du 08/01 au 14/01',
      taille: '2.4 MB'
    },
    {
      id: 2,
      type: 'Mensuel',
      date: '2024-01-01',
      periode: 'Décembre 2023',
      taille: '8.7 MB'
    },
    {
      id: 3,
      type: 'Hebdomadaire',
      date: '2024-01-08',
      periode: 'Semaine du 01/01 au 07/01',
      taille: '2.1 MB'
    },
    {
      id: 4,
      type: 'Mensuel',
      date: '2023-12-01',
      periode: 'Novembre 2023',
      taille: '7.9 MB'
    }
  ]);

  const handleDownload = (rapport) => {
    // Simuler le téléchargement
    alert(`Téléchargement du rapport ${rapport.type} - ${rapport.periode}`);
  };

  const handleSendEmail = (rapport) => {
    // Simuler l'envoi par email
    alert(`Envoi du rapport ${rapport.type} - ${rapport.periode} par email`);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="rapports-container">
      <div className="rapports-header">
        <h1>Rapports</h1>
        <p className="subtitle">Téléchargez ou envoyez vos rapports PDF</p>
      </div>

      <div className="rapports-list">
        {rapports.map(rapport => (
          <div key={rapport.id} className="rapport-card">
            <div className="rapport-preview">
              <div className="pdf-icon">📄</div>
              <div className="preview-info">
                <div className="rapport-type">{rapport.type}</div>
                <div className="rapport-periode">{rapport.periode}</div>
                <div className="rapport-date">{formatDate(rapport.date)}</div>
                <div className="rapport-taille">{rapport.taille}</div>
              </div>
            </div>

            <div className="rapport-actions">
              <button
                className="action-btn download"
                onClick={() => handleDownload(rapport)}
              >
                <span>⬇️</span>
                Télécharger
              </button>
              <button
                className="action-btn email"
                onClick={() => handleSendEmail(rapport)}
              >
                <span>✉️</span>
                Envoyer
              </button>
            </div>
          </div>
        ))}
      </div>

      {rapports.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>Aucun rapport disponible</p>
        </div>
      )}
    </div>
  );
};

export default Rapports;

