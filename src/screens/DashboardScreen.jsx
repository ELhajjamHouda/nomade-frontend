import { useAuth } from '../contexts/AuthContext';
import DashboardChef from './DashboardChefScreen';
import DashboardDG from './DashboardDGScreen';

const DashboardScreen = () => {
  const { user } = useAuth();
  return user?.role === 'dg' ? <DashboardDG /> : <DashboardChef />;
};

export default DashboardScreen;
