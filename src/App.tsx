import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from '@/layouts/AuthLayout';
import HomeLayout from '@/layouts/HomeLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Dashboard from '@/pages/Dashboard';
import Debtors from '@/pages/Debtors';
import Transactions from '@/pages/Transactions';
import Profile from '@/pages/Profile';
import Login from '@/pages/Login';
import styles from './styles/App.module.css';

function App() {
  return (
    <div className={styles.root}>
      <HashRouter>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<HomeLayout />}>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<Dashboard />} />
              <Route path="/debtors" element={<Debtors />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;
