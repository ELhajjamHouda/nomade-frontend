import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import AppNavigator from './navigation/AppNavigator';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <AppNavigator />
        </Router>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
