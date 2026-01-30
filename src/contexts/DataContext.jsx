import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [chantiers, setChantiers] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [presences, setPresences] = useState([]);
  const [offlineData, setOfflineData] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [loadingEmployes, setLoadingEmployes] = useState(false);

  // =========================================================
  // Fonction pour récupérer tous les employés depuis l'API
  // =========================================================
  const fetchEmployes = useCallback(async () => {
    try {
      setLoadingEmployes(true);
      console.log("Récupération des employés depuis l'API...");
      
      const response = await fetch('http://localhost:8081/api/utilisateurs', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const employesData = await response.json();
        console.log("✅ Employés récupérés avec succès :", employesData);
        setEmployes(employesData);
        return employesData;
      } else {
        const errorText = await response.text();
        console.error("❌ Erreur lors de la récupération des employés :", errorText);
        throw new Error(errorText);
      }
    } catch (error) {
      console.error("❌ Erreur de connexion lors de la récupération des employés :", error);
      // En cas d'erreur, on garde les employés existants (si présents)
      return [];
    } finally {
      setLoadingEmployes(false);
    }
  }, []);

  useEffect(() => {
    // Charger les chantiers (Local ou API - pour l'instant on garde ton code existant)
    const savedChantiers = localStorage.getItem('nomade_chantiers');
    if (savedChantiers) {
      setChantiers(JSON.parse(savedChantiers));
    } else {
      const defaultChantiers = [
        { id: 1, nom: 'Chantier A - Casablanca ', statut: 'actif', chefId: 1 },
        { id: 2, nom: 'Chantier B - Kassita', statut: 'actif', chefId: 1 },
        { id: 3, nom: 'Chantier C - Mirlaft', statut: 'actif', chefId: 3 }
      ];
      setChantiers(defaultChantiers);
      localStorage.setItem('nomade_chantiers', JSON.stringify(defaultChantiers));
    }

    // Charger les données offline sauvegardées
    const saved = localStorage.getItem('nomade_offline_data');
    if (saved) {
      setOfflineData(JSON.parse(saved));
    }

    // Écouter les changements de connexion
    window.addEventListener('online', () => {
      setIsOnline(true);
      // Recharger les employés quand on revient en ligne
      fetchEmployes();
    });
    window.addEventListener('offline', () => setIsOnline(false));
    
    // Charger les employés depuis l'API au démarrage
    fetchEmployes();
  }, []);

  const savePresence = (presenceData) => {
    if (isOnline) {
      setPresences(prev => [...prev, presenceData]);
      return { success: true };
    } else {
      const newOfflineData = [...offlineData, { ...presenceData, timestamp: Date.now() }];
      setOfflineData(newOfflineData);
      localStorage.setItem('nomade_offline_data', JSON.stringify(newOfflineData));
      return { success: true, offline: true };
    }
  };

  const syncOfflineData = async () => {
    if (isOnline && offlineData.length > 0) {
      offlineData.forEach(data => {
        setPresences(prev => [...prev, data]);
      });
      setOfflineData([]);
      localStorage.removeItem('nomade_offline_data');
    }
  };

  // =========================================================
  // MODIFICATION ICI : On utilise fetch pour parler au Backend
  // =========================================================
  const addEmploye = async (employeData) => {
    try {
        console.log("Envoi des données au backend...", employeData);
        
        const response = await fetch('http://localhost:8081/api/utilisateurs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(employeData),
        });

        if (response.ok) {
            const savedEmploye = await response.json();
            console.log("✅ Employé ajouté en BDD avec succès :", savedEmploye);

            // On recharge la liste complète depuis l'API pour avoir les données à jour
            await fetchEmployes();
            alert("Employé ajouté avec succès !");
            return savedEmploye;
        } else {
            const errorText = await response.text();
            console.error("❌ Erreur Backend :", errorText);
            alert("Erreur lors de l'enregistrement : " + errorText);
        }
    } catch (error) {
        console.error("❌ Erreur de connexion :", error);
        alert("Impossible de contacter le serveur (Vérifiez si Spring Boot est lancé sur le port 8081).");
    }
  };

  // =========================================================
  // Fonction pour mettre à jour un employé
  // =========================================================
  const updateEmploye = async (employeId, employeData) => {
    try {
      console.log(`Mise à jour de l'employé ${employeId}...`, employeData);
      
      const response = await fetch(`http://localhost:8081/api/utilisateurs/${employeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(employeData),
      });

      if (response.ok) {
        const updatedEmploye = await response.json();
        console.log("✅ Employé mis à jour avec succès :", updatedEmploye);
        
        // Recharger la liste complète
        await fetchEmployes();
        alert("Employé mis à jour avec succès !");
        return updatedEmploye;
      } else {
        const errorText = await response.text();
        console.error("❌ Erreur lors de la mise à jour :", errorText);
        alert("Erreur lors de la mise à jour : " + errorText);
        throw new Error(errorText);
      }
    } catch (error) {
      console.error("❌ Erreur de connexion :", error);
      alert("Impossible de contacter le serveur.");
      throw error;
    }
  };

  // =========================================================
  // Fonction pour activer/désactiver un employé
  // =========================================================
  const toggleEmployeActif = async (employeId, newActifValue) => {
    try {
      console.log(`Changement de statut pour l'employé ${employeId} : ${newActifValue}`);
      
      // Récupérer l'employé actuel
      const employe = employes.find(e => e.id === employeId);
      if (!employe) {
        throw new Error("Employé non trouvé");
      }

      const response = await fetch(`http://localhost:8081/api/utilisateurs/${employeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...employe,
          actif: newActifValue
        }),
      });

      if (response.ok) {
        const updatedEmploye = await response.json();
        console.log("✅ Statut de l'employé mis à jour :", updatedEmploye);
        
        // Recharger la liste complète
        await fetchEmployes();
        return updatedEmploye;
      } else {
        const errorText = await response.text();
        console.error("❌ Erreur lors de la mise à jour :", errorText);
        alert("Erreur lors de la mise à jour : " + errorText);
        throw new Error(errorText);
      }
    } catch (error) {
      console.error("❌ Erreur de connexion :", error);
      alert("Impossible de contacter le serveur.");
      throw error;
    }
  };

  // =========================================================
  // Fonction pour supprimer un employé
  // =========================================================
  const deleteEmploye = async (employeId) => {
    try {
      console.log(`Suppression de l'employé ${employeId}`);
      
      const response = await fetch(`http://localhost:8081/api/utilisateurs/${employeId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        console.log("✅ Employé supprimé avec succès");
        
        // Recharger la liste complète
        await fetchEmployes();
        alert("Employé supprimé avec succès !");
      } else {
        const errorText = await response.text();
        console.error("❌ Erreur lors de la suppression :", errorText);
        alert("Erreur lors de la suppression : " + errorText);
        throw new Error(errorText);
      }
    } catch (error) {
      console.error("❌ Erreur de connexion :", error);
      alert("Impossible de contacter le serveur.");
      throw error;
    }
  };

  const addChantier = (chantierData) => {
    const newChantier = {
      id: Date.now(),
      statut: 'actif',
      ...chantierData,
    };
    setChantiers(prev => {
      const next = [...prev, newChantier];
      localStorage.setItem('nomade_chantiers', JSON.stringify(next));
      return next;
    });
    return newChantier;
  };

  const assignEmployeToChantier = (employeId, chantierId) => {
    setEmployes(prev => {
      const next = prev.map(emp => 
        emp.id === employeId ? { ...emp, chantierId: chantierId } : emp
      );
      localStorage.setItem('nomade_employes', JSON.stringify(next));
      return next;
    });
  };

  const value = {
    chantiers,
    employes,
    presences,
    offlineData,
    isOnline,
    loadingEmployes,
    savePresence,
    syncOfflineData,
    addEmploye, // C'est la nouvelle version connectée
    updateEmploye, // Fonction pour mettre à jour un employé
    fetchEmployes, // Fonction pour récupérer les employés depuis l'API
    toggleEmployeActif, // Fonction pour activer/désactiver un employé
    deleteEmploye, // Fonction pour supprimer un employé
    addChantier,
    assignEmployeToChantier
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};