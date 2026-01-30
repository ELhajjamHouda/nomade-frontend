import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté (localStorage)
    const savedUser = localStorage.getItem('nomade_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password, twoFactorCode = null) => {
    setLoading(true);
    try {
      // Simulation d'API - À remplacer par un vrai appel API
      // Pour la démo, on accepte: chef1/chef1 ou dg/dg
      let userData = null;
      
      if (username === 'chef1' && password === 'chef1') {
        userData = {
          id: 1,
          username: 'chef1',
          role: 'chef',
          name: 'Jean Dupont',
          chantiers: [1, 2]
        };
      } else if (username === 'dg' && password === 'dg') {
        userData = {
          id: 2,
          username: 'dg',
          role: 'dg',
          name: 'Marie Martin'
        };
      } else {
        throw new Error('Identifiants incorrects');
      }

      // Simuler 2FA si activé
      if (twoFactorCode && twoFactorCode !== '123456') {
        throw new Error('Code 2FA incorrect');
      }

      setUser(userData);
      localStorage.setItem('nomade_user', JSON.stringify(userData));
      setLoading(false);
      return { success: true };
    } catch (error) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('nomade_user');
    localStorage.removeItem('nomade_offline_data');
  };

  const value = {
    user,
    login,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

