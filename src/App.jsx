import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import ProtectedRoute from './components/ProtectedRoute';
import BottomNav from './components/BottomNav';
import Login from './components/Login';
import DashboardChef from './components/DashboardChef';
import DashboardDG from './components/DashboardDG';
import PresenceSaisie from './components/PresenceSaisie';
import Rapports from './components/Rapports';
import Profil from './components/Profil';
import AdminEmployes from './components/AdminEmployes';
import AdminChantiers from './components/AdminChantiers';
import EmployesListDG from './components/EmployesListDG';
import './App.css';

const Dashboard = () => {
  const { user } = useAuth();
  return user?.role === 'dg' ? <DashboardDG /> : <DashboardChef />;
};

const LoginRoute = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#f5f7fa'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #e0e0e0',
          borderTopColor: '#667eea',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}></div>
      </div>
    );
  }
  return user ? <Navigate to="/dashboard" replace /> : <Login />;
};

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<LoginRoute />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                  <BottomNav />
                </ProtectedRoute>
              }
            />
            <Route
              path="/presence/:id"
              element={
                <ProtectedRoute>
                  <PresenceSaisie />
                  <BottomNav />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rapports"
              element={
                <ProtectedRoute>
                  <Rapports />
                  <BottomNav />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profil"
              element={
                <ProtectedRoute>
                  <Profil />
                  <BottomNav />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/employes"
              element={
                <ProtectedRoute>
                  <AdminEmployes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/chantiers"
              element={
                <ProtectedRoute>
                  <AdminChantiers />
                  <BottomNav />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employes"
              element={
                <ProtectedRoute>
                  <EmployesListDG />
                  <BottomNav />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
