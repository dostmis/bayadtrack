import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DebtorsList from './pages/DebtorsList';
import AddEditDebtor from './pages/AddEditDebtor';
import DebtorProfile from './pages/DebtorProfile';
import RecordPaymentPage from './pages/RecordPaymentPage';
import PaymentHistory from './pages/PaymentHistory';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/debtors" element={<DebtorsList />} />
        <Route path="/debtors/new" element={<AddEditDebtor />} />
        <Route path="/debtors/:id" element={<DebtorProfile />} />
        <Route path="/debtors/:id/edit" element={<AddEditDebtor />} />
        <Route path="/record" element={<RecordPaymentPage />} />
        <Route path="/history" element={<PaymentHistory />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
