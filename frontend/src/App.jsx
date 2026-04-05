import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CustomersPage from './pages/CustomersPage';
import LoanCreatePage from './pages/LoanCreatePage';
import LoanListPage from './pages/LoanListPage';
import LoanDetailPage from './pages/LoanDetailPage';
import EMIReceiptPage from './pages/EMIReceiptPage';
import ForeclosurePage from './pages/ForeclosurePage';
import StockPage from './pages/StockPage';
import CalculatorPage from './pages/CalculatorPage';
import './index.css';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);
  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'superadmin') return '/dashboard';
    if (user.role === 'admin') return '/dashboard';
    return '/dashboard';
  };

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={getDashboardPath()} /> : <LoginPage />} />
      <Route path="/" element={<Navigate to={user ? getDashboardPath() : '/login'} />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="customers" element={<ProtectedRoute><CustomersPage /></ProtectedRoute>} />
        <Route path="loans/new" element={<ProtectedRoute><LoanCreatePage /></ProtectedRoute>} />
        <Route path="loans" element={<ProtectedRoute><LoanListPage /></ProtectedRoute>} />
        <Route path="loans/:id" element={<ProtectedRoute><LoanDetailPage /></ProtectedRoute>} />
        <Route path="emi" element={<ProtectedRoute><EMIReceiptPage /></ProtectedRoute>} />
        <Route path="foreclosure" element={<ProtectedRoute><ForeclosurePage /></ProtectedRoute>} />
        <Route path="stock" element={<ProtectedRoute><StockPage /></ProtectedRoute>} />
        <Route path="calculator" element={<ProtectedRoute><CalculatorPage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
