import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLocation, useNavigate } from 'react-router-dom';
import '../components/AdminEmployes.css';

const initialForm = {
  // --- 1. Partie AUTHENTIFICATION ---
  username: '',
  password: '',
  role: '',
  actif: true,     // Par défaut, un nouvel employé est actif
  nom: '',
  prenom: '',
  dateNaissance: '',
  lieuNaissance: '',
  nationalite: '',
  situationFamiliale: '',
  cin: '',
  cnss: '',
  adresse: '',
  codePostal: '',
  ville: '',
  telephone: '',
  email: '',
  fonction: '',
  niveauEtude: '',
  derniereSociete: '',
  typeContrat: 'CDI',
  dureeContrat: '',
  regimeTravail: 'plein-temps',
  dateEntree: '',
  dateSortie: '',
  docCv: false,
  docDiplomes: false,
  docCin: false,
  docStageFormation: false,
  docPhoto: false,
  docCertificatMedical: false,
  docDemission: false,
  docAttestationTravail: false,
  docFicheAnthropometrique: false,
  docRib: false,
};

const AdminEmployesScreen = () => {
  const { user } = useAuth();
  const { addEmploye, updateEmploye } = useData();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editEmployeId, setEditEmployeId] = useState(null);

  // Charger les données de l'employé si on est en mode édition
  useEffect(() => {
    const editEmploye = location.state?.editEmploye;
    if (editEmploye) {
      setIsEditMode(true);
      setEditEmployeId(editEmploye.id);
      // Fonction pour formater les dates
      const formatDate = (date) => {
        if (!date) return '';
        if (typeof date === 'string' && date.includes('T')) {
          return date.split('T')[0];
        }
        return date || '';
      };

      // Pré-remplir le formulaire avec les données de l'employé
      setForm({
        username: editEmploye.username || '',
        password: '', // Ne pas pré-remplir le mot de passe pour la sécurité
        role: editEmploye.role || '',
        actif: editEmploye.actif !== false,
        nom: editEmploye.nom || '',
        prenom: editEmploye.prenom || '',
        dateNaissance: formatDate(editEmploye.dateNaissance),
        lieuNaissance: editEmploye.lieuNaissance || '',
        nationalite: editEmploye.nationalite || '',
        situationFamiliale: editEmploye.situationFamiliale || '',
        cin: editEmploye.cin || '',
        cnss: editEmploye.cnss || '',
        adresse: editEmploye.adresse || '',
        codePostal: editEmploye.codePostal || '',
        ville: editEmploye.ville || '',
        telephone: editEmploye.telephone || '',
        email: editEmploye.email || '',
        fonction: editEmploye.fonction || '',
        niveauEtude: editEmploye.niveauEtude || '',
        derniereSociete: editEmploye.derniereSociete || '',
        typeContrat: editEmploye.typeContrat || 'CDI',
        dureeContrat: editEmploye.dureeContrat || '',
        regimeTravail: editEmploye.regimeTravail || 'plein-temps',
        dateEntree: formatDate(editEmploye.dateEntree),
        dateSortie: formatDate(editEmploye.dateSortie),
        docCv: editEmploye.docCv || false,
        docDiplomes: editEmploye.docDiplomes || false,
        docCin: editEmploye.docCin || false,
        docStageFormation: editEmploye.docStageFormation || false,
        docPhoto: editEmploye.docPhoto || false,
        docCertificatMedical: editEmploye.docCertificatMedical || false,
        docDemission: editEmploye.docDemission || false,
        docAttestationTravail: editEmploye.docAttestationTravail || false,
        docFicheAnthropometrique: editEmploye.docFicheAnthropometrique || false,
        docRib: editEmploye.docRib || false,
      });
    } else {
      // Réinitialiser le formulaire si on n'est pas en mode édition
      setIsEditMode(false);
      setEditEmployeId(null);
      setForm(initialForm);
    }
  }, [location.state]);

  if (user?.role !== 'dg') {
    return (
      <div className="admin-employes-container">
        <h2>Accès restreint</h2>
        <p>Seul le DG peut gérer les employés.</p>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  // ==========================================
  // MODIFICATION ICI : Nettoyage des données
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    // On prépare l'objet pour Spring Boot (vide -> null)
    const dataToSend = {
      ...form,
      dateNaissance: form.dateNaissance === '' ? null : form.dateNaissance,
      dateEntree: form.dateEntree === '' ? null : form.dateEntree,
      dateSortie: form.dateSortie === '' ? null : form.dateSortie,
      dureeContrat: form.dureeContrat === '' ? null : parseInt(form.dureeContrat),
      role: form.role || 'EMPLOYE' // Valeur par défaut si non sélectionné
    };

    // Si on est en mode édition et que le mot de passe est vide, ne pas l'envoyer
    if (isEditMode && !dataToSend.password) {
      delete dataToSend.password;
    }

    console.log("Données envoyées au contexte :", dataToSend);
    
    try {
      setMessage('Traitement en cours...');
      
      if (isEditMode && editEmployeId) {
        // Mode édition : mettre à jour l'employé
        await updateEmploye(editEmployeId, dataToSend);
        setMessage('Employé mis à jour avec succès ✔');
        // Rediriger vers la liste après succès
        setTimeout(() => {
          navigate('/employes');
        }, 1500);
      } else {
        // Mode création : ajouter un nouvel employé
        await addEmploye(dataToSend);
        setMessage('Employé ajouté avec succès ✔');
        // Vider le formulaire après succès
        setForm(initialForm);
      }
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Erreur lors de l\'enregistrement');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="admin-employes-container">
      <form className="admin-form" onSubmit={handleSubmit}>

        {/* Bouton retour */}
        <div className="admin-employes-topbar">
          <button className="back-btn" onClick={() => navigate(-1)} type="button" title="Retour">
            ←
          </button>
        </div>

        {/* ===== HEADER ===== */}
        <div className="form-header">
          <img src="/LOGO SEMD.png" alt="Logo" className="company-logo" />
          <div className="company-info">
            <h2 className="company-name-arabic">الشركة المغربية للماء والتنمية المستدامة</h2>
            <p className="company-name-french">SOCIETE MAROCAINE D'EAU ET DE DEVELOPPEMENT DURABLE (SME2D)</p>
          </div>
        </div>
        <div className="form-title-bar">
          <h1 className="form-title">FICHE DE RENSEIGNEMENT PERSONNEL</h1>
        </div>

        {message && <div className="admin-success">{message}</div>}

        {/* ===== NOUVELLE SECTION : AUTHENTIFICATION ===== */}
        <h2 className="section-title">COMPTE UTILISATEUR & RÔLE</h2>
        <div className="form-grid bordered">
          
          <label>Nom d'utilisateur (Login) *
            <input 
              name="username" 
              value={form.username} 
              onChange={handleChange} 
              required 
              placeholder="ex: a.bennani"
            />
          </label>

          <label>Mot de passe *
            <input 
              type="password" 
              name="password" 
              value={form.password} 
              onChange={handleChange} 
              required 
              placeholder="******"
            />
          </label>

          <label>Rôle
            <select name="role" value={form.role} onChange={handleChange}> 
              <option value="">Sélectionner un rôle</option>
              <option value="EMPLOYE">Employé</option>
              <option value="CHEF_CHANTIER">Chef de Chantier</option>
              <option value="DIRECTEUR_GENERAL">Directeur Général</option>
            </select>
          </label>

          <div className="checkbox-container">
            <label className="checkbox-label">
              <span className="label-text">Compte Actif ?</span>
              <input 
                type="checkbox" 
                name="actif" 
                checked={form.actif} 
                onChange={handleChange} 
                className="status-checkbox"
              />
            </label>
          </div>
          
        </div>

        {/* IDENTITÉ */}
        <h2 className="section-title">IDENTITÉ</h2>
        <div className="form-grid bordered">
          <label>Nom
            <input name="nom" value={form.nom} onChange={handleChange} />
          </label>
          <label>Prénom
            <input name="prenom" value={form.prenom} onChange={handleChange} />
          </label>
          <label>Date de naissance
            <input type="date" name="dateNaissance" value={form.dateNaissance} onChange={handleChange} />
          </label>
          <label>Lieu de naissance
            <input name="lieuNaissance" value={form.lieuNaissance} onChange={handleChange} />
          </label>
          <label>Nationalité
            <input name="nationalite" value={form.nationalite} onChange={handleChange} />
          </label>
          <label>Situation familiale
            <input name="situationFamiliale" value={form.situationFamiliale} onChange={handleChange} />
          </label>
        </div>

        {/* COORDONNÉES */}
        <h2 className="section-title">COORDONNÉES</h2>
        <div className="form-grid bordered">
          <label>CIN
            <input name="cin" value={form.cin} onChange={handleChange} />
          </label>
          <label>CNSS
            <input name="cnss" value={form.cnss} onChange={handleChange} />
          </label>
          <label className="full-width">Adresse
            <input name="adresse" value={form.adresse} onChange={handleChange} />
          </label>
          <label>Code postal
            <input name="codePostal" value={form.codePostal} onChange={handleChange} />
          </label>
          <label>Ville
            <input name="ville" value={form.ville} onChange={handleChange} />
          </label>
          <label>Téléphone
            <input name="telephone" value={form.telephone} onChange={handleChange} />
          </label>
          <label>Email
            <input type="email" name="email" value={form.email} onChange={handleChange} />
          </label>
        </div>

        {/* PROFESSIONNEL */}
        <h2 className="section-title">INFORMATIONS PROFESSIONNELLES</h2>
        <div className="form-grid bordered">
          <label>Fonction
            <input name="fonction" value={form.fonction} onChange={handleChange} />
          </label>
          <label>Niveau d'étude
            <input name="niveauEtude" value={form.niveauEtude} onChange={handleChange} />
          </label>
          <label>Dernière société
            <input name="derniereSociete" value={form.derniereSociete} onChange={handleChange} />
          </label>
          <label>Type de contrat
            <select name="typeContrat" value={form.typeContrat} onChange={handleChange}>
              <option value="CDI">CDI</option>
              <option value="CDD">CDD</option>
              <option value="ANAPEC">ANAPEC</option>
              <option value="Stage">Stage</option>
            </select>
          </label>
          <label>Durée contrat (mois)
            <input type="number" name="dureeContrat" value={form.dureeContrat} onChange={handleChange} />
          </label>
          <label>Régime de travail
            <select name="regimeTravail" value={form.regimeTravail} onChange={handleChange}>
              <option value="plein-temps">Plein temps</option>
              <option value="temps-partiel">Temps partiel</option>
              <option value="mi-temps">Mi-temps</option>
            </select>
          </label>
          <label>Date d'entrée
            <input type="date" name="dateEntree" value={form.dateEntree} onChange={handleChange} />
          </label>
          <label>Date de sortie
            <input type="date" name="dateSortie" value={form.dateSortie} onChange={handleChange} />
          </label>
        </div>

        {/* DOCUMENTS À FOURNIR */}
        <div className="documents-section">
          <div className="documents-header">
            <h3 className="documents-title">Documents à fournir:</h3>
          </div>
          <div className="documents-list">
            <div className="document-item">
              <span className="document-text">Curriculum vitae (CV)</span>
              <input
                type="checkbox"
                name="docCv"
                checked={form.docCv}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Photocopie(s) légalisée(s) de(s) diplôme(s)</span>
              <input
                type="checkbox"
                name="docDiplomes"
                checked={form.docDiplomes}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Photocopie légalisée de la CIN</span>
              <input
                type="checkbox"
                name="docCin"
                checked={form.docCin}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Attestation de stage et formation</span>
              <input
                type="checkbox"
                name="docStageFormation"
                checked={form.docStageFormation}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Photo d'identité</span>
              <input
                type="checkbox"
                name="docPhoto"
                checked={form.docPhoto}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Certificat médicale</span>
              <input
                type="checkbox"
                name="docCertificatMedical"
                checked={form.docCertificatMedical}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">La démission de l'ancien travail (si nécessaire)</span>
              <input
                type="checkbox"
                name="docDemission"
                checked={form.docDemission}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Attestation d'ancien travail (si nécessaire)</span>
              <input
                type="checkbox"
                name="docAttestationTravail"
                checked={form.docAttestationTravail}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Fiche Anthropométrique (si nécessaire)</span>
              <input
                type="checkbox"
                name="docFicheAnthropometrique"
                checked={form.docFicheAnthropometrique}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
            <div className="document-item">
              <span className="document-text">Attestation de RIB</span>
              <input
                type="checkbox"
                name="docRib"
                checked={form.docRib}
                onChange={handleChange}
                className="document-checkbox"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          {isEditMode ? (
            <>
              <button 
                type="button" 
                onClick={() => {
                  setForm(initialForm);
                  setIsEditMode(false);
                  setEditEmployeId(null);
                  navigate('/admin/employes', { replace: true });
                }} 
                className="cancel-btn"
              >
                Annuler
              </button>
              <button type="submit" className="validate-btn">
                Valider la modification
              </button>
            </>
          ) : (
            <button type="submit">ENREGISTRER</button>
          )}
        </div>

      </form>
    </div>
  );
};

export default AdminEmployesScreen;
