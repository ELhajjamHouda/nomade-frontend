import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import BottomNav from '../components/BottomNav';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import PresenceSaisieScreen from '../screens/PresenceSaisieScreen';
import RapportsScreen from '../screens/RapportsScreen';
import RapportDetailScreen from '../screens/RapportDetailScreen';
import ProfilScreen from '../screens/ProfilScreen';
import AdminEmployesScreen from '../screens/AdminEmployesScreen';
import AdminChantiersScreen from '../screens/AdminChantiersScreen';
import EmployesListDGScreen from '../screens/EmployesListDGScreen';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const LoginRoute = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return <LoadingSpinner />;
  }
  return user ? <Navigate to="/dashboard" replace /> : <LoginScreen />;
};

const AppNavigator = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardScreen />
            <BottomNav />
          </ProtectedRoute>
        }
      />
      <Route
        path="/presence/:id"
        element={
          <ProtectedRoute>
            <PresenceSaisieScreen />
            <BottomNav />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rapports"
        element={
          <ProtectedRoute>
            <RapportsScreen />
            <BottomNav />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rapports/:id"
        element={
          <ProtectedRoute>
            <RapportDetailScreen />
            <BottomNav />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profil"
        element={
          <ProtectedRoute>
            <ProfilScreen />
            <BottomNav />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/employes"
        element={
          <ProtectedRoute>
            <AdminEmployesScreen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/chantiers"
        element={
          <ProtectedRoute>
            <AdminChantiersScreen />
            <BottomNav />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employes"
        element={
          <ProtectedRoute>
            <EmployesListDGScreen />
            <BottomNav />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppNavigator;
