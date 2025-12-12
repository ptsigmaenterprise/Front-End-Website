import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getSessionValue } from '../../utils/session';
import PageTransition from '../ui/PageTransition';

const ROLE_HOME_MAP = {
  'admin_kota': '/admin-kota',
  'admin_diskominfo': '/admin-kota',
  'admin_opd': '/admin-opd',
  'opd': '/opd',
  'pegawai_opd': '/opd',
  'user_opd': '/opd',
  'seksi': '/seksi',
  'kasi': '/seksi',
  'bidang': '/bidang',
  'kabid': '/bidang',
  'teknisi': '/teknisi',
  'teknisi_pusat': '/teknisi',
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation();
  const token = getSessionValue('jwt_token');
  const userRole = getSessionValue('user_role');

  // 1. Check if user is authenticated
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Check if role restriction applies
  if (allowedRoles && allowedRoles.length > 0) {
    // Normalize roles for comparison
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    const hasPermission = roles.some(role => 
      role.toLowerCase() === userRole?.toLowerCase()
    );

    if (!hasPermission) {
      // User is logged in but unauthorized for this specific route.
      // Redirect them to their specific home page based on their role.
      const normalizedRole = userRole?.toLowerCase();
      const redirectPath = ROLE_HOME_MAP[normalizedRole] || '/';
      
      return <Navigate to={redirectPath} replace />;
    }
  }

  // 3. Render children if access granted
  return (
    <PageTransition>
      {children}
    </PageTransition>
  );
};

export default ProtectedRoute;
