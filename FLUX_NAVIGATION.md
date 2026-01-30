# 📱 Flux de Navigation - Application Nomade

## 🔄 Étapes de Navigation avec Code

### 1️⃣ **ÉTAPE 1 : Page de Login** (`/login`)

**Fichier :** `src/components/Login.jsx`

**Flux :**
1. L'utilisateur entre son username et password
2. Clic sur "Continuer" → Vérification des identifiants
3. Si corrects → Affichage du formulaire 2FA
4. Saisie du code 2FA (123456 pour la démo)
5. Clic sur "Se connecter" → Redirection vers `/dashboard`

**Code clé :**
```jsx
// Vérification des identifiants
const handleUsernamePasswordSubmit = async (e) => {
  // Vérifie si username/password sont corrects
  if ((username === 'chef1' && password === 'chef1') || 
      (username === 'dg' && password === 'dg')) {
    setShow2FA(true); // Affiche le formulaire 2FA
  } else {
    setError('Identifiants incorrects');
  }
};

// Connexion finale avec 2FA
const handleSubmit = async (e) => {
  const result = await login(username, password, twoFactorCode);
  if (result.success) {
    navigate('/dashboard'); // ✅ Redirection vers dashboard
  }
};
```

**Comptes de démo :**
- Chef : `chef1` / `chef1` / Code 2FA: `123456`
- DG : `dg` / `dg` / Code 2FA: `123456`

---

### 2️⃣ **ÉTAPE 2 : Dashboard** (`/dashboard`)

**Fichiers :** 
- `src/components/DashboardChef.jsx` (pour les chefs)
- `src/components/DashboardDG.jsx` (pour le DG)

**Flux :**
- Après connexion → Redirection automatique vers `/dashboard`
- Le composant `Dashboard` détecte le rôle et affiche la bonne vue

**Code clé dans `App.jsx` :**
```jsx
const Dashboard = () => {
  const { user } = useAuth();
  // Affiche DashboardDG si rôle = 'dg', sinon DashboardChef
  return user?.role === 'dg' ? <DashboardDG /> : <DashboardChef />;
};
```

**Navigation depuis Dashboard :**
- **Chef de chantier :**
  - Clic sur "Saisir présence" → `/presence/:id` (id du chantier)
  - Navigation bottom bar → `/rapports` ou `/profil`
  
- **Directeur Général :**
  - Navigation bottom bar → `/rapports` ou `/profil`
  - Visualisation des graphiques et statistiques

---

### 3️⃣ **ÉTAPE 3 : Saisie de Présence** (`/presence/:id`)

**Fichier :** `src/components/PresenceSaisie.jsx`

**Flux :**
1. Depuis Dashboard → Clic sur "Saisir présence" d'un chantier
2. Affichage de la liste des employés du chantier
3. Toggle Présent/Absent pour chaque employé
4. Saisie des heures travaillées (si présent)
5. Clic sur "Envoyer au DG" → Sauvegarde (en ligne ou offline)
6. Retour automatique vers `/dashboard`

**Code clé :**
```jsx
// Navigation vers la page de présence
// Dans DashboardChef.jsx :
<button onClick={() => navigate(`/presence/${chantier.id}`)}>
  Saisir présence
</button>

// Sauvegarde avec mode offline
const handleSubmit = async () => {
  const result = savePresence(presenceData);
  if (result.success) {
    if (isOnline) {
      navigate('/dashboard'); // ✅ Retour au dashboard
    } else {
      alert('Données sauvegardées en local');
    }
  }
};
```

---

### 4️⃣ **ÉTAPE 4 : Rapports** (`/rapports`)

**Fichier :** `src/components/Rapports.jsx`

**Flux :**
- Accessible depuis la navigation bottom bar
- Liste des rapports PDF disponibles
- Actions : Télécharger ou Envoyer par email

**Navigation :**
```jsx
// Depuis BottomNav.jsx
<Link to="/rapports">📄 Rapports</Link>
```

---

### 5️⃣ **ÉTAPE 5 : Profil** (`/profil`)

**Fichier :** `src/components/Profil.jsx`

**Flux :**
- Accessible depuis la navigation bottom bar
- Gestion du profil, changement de mot de passe, activation 2FA
- Déconnexion → Retour vers `/login`

**Code de déconnexion :**
```jsx
const handleLogout = () => {
  logout(); // Nettoie le localStorage
  navigate('/login'); // ✅ Retour à la page de login
};
```

---

## 🛡️ Protection des Routes

**Fichier :** `src/components/ProtectedRoute.jsx`

**Fonctionnement :**
- Toutes les pages sauf `/login` sont protégées
- Si non connecté → Redirection automatique vers `/login`
- Si connecté et accès à `/login` → Redirection vers `/dashboard`

**Code :**
```jsx
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />; // 🔒 Protection
  
  return children;
};
```

---

## 📍 Routes Complètes

| Route | Page | Protection | Navigation |
|-------|------|------------|------------|
| `/login` | Login | ❌ Non | Accès direct |
| `/dashboard` | Dashboard | ✅ Oui | Après login ou bottom nav |
| `/presence/:id` | Saisie présence | ✅ Oui | Depuis Dashboard (chef) |
| `/rapports` | Rapports PDF | ✅ Oui | Bottom nav |
| `/profil` | Profil & Sécurité | ✅ Oui | Bottom nav |
| `/` | Redirection | - | → `/dashboard` |

---

## 🔗 Navigation Bottom Bar

**Fichier :** `src/components/BottomNav.jsx`

**3 onglets :**
1. **Dashboard** → `/dashboard`
2. **Rapports** → `/rapports`
3. **Profil** → `/profil`

**Visible sur :** Dashboard, Rapports, Profil, Saisie de présence

---

## 🚨 Problèmes Résolus

### ✅ Problème 1 : Vérification des identifiants
**Avant :** Le formulaire passait directement au 2FA sans vérifier
**Maintenant :** Vérification des identifiants avant d'afficher le 2FA

### ✅ Problème 2 : Accès à /login quand connecté
**Avant :** Un utilisateur connecté pouvait accéder à /login
**Maintenant :** Redirection automatique vers /dashboard

### ✅ Problème 3 : Navigation entre pages
**Maintenant :** Toutes les routes sont correctement configurées avec protection

---

## 🧪 Test du Flux Complet

1. **Démarrage :** Ouvrir l'app → Redirection vers `/login`
2. **Login :** Entrer `chef1` / `chef1` → Code `123456` → ✅ `/dashboard`
3. **Navigation :** Utiliser bottom nav pour aller à `/rapports` ou `/profil`
4. **Saisie présence :** Depuis dashboard → Clic "Saisir présence" → `/presence/1`
5. **Retour :** Après sauvegarde → Retour automatique à `/dashboard`
6. **Déconnexion :** Profil → "Se déconnecter" → Retour à `/login`

---

## 📝 Notes Importantes

- **Mode Offline :** Les données sont sauvegardées dans `localStorage` si pas de connexion
- **Synchronisation :** Les données offline sont synchronisées automatiquement à la reconnexion
- **Rôles :** Le dashboard change selon le rôle (chef vs DG)
- **Protection :** Toutes les pages sauf login nécessitent une authentification

