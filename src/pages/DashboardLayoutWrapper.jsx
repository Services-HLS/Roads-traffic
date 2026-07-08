import { useParams, Navigate } from 'react-router-dom';
import { isValidJunctionId } from '../services/dataLoader';
import DashboardLayout from '../layouts/DashboardLayout';

export default function DashboardLayoutWrapper() {
  const { junctionId } = useParams();
  if (!isValidJunctionId(junctionId)) {
    return <Navigate to="/" replace />;
  }
  return <DashboardLayout />;
}
