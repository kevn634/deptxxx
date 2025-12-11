import React, { useState } from 'react';
import Login from './components/Login';
import Layout from './components/Layout';
import HODDashboard from './components/HODDashboard';
import AdminDashboard from './components/AdminDashboard';
import StaffDashboard from './components/StaffDashboard';
import StudentDashboard from './components/StudentDashboard';
import { Role } from './types';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<Role | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');

  const handleLogin = (role: Role, email: string) => {
    setUserRole(role);
    setUserEmail(email);
  };

  const handleLogout = () => {
    setUserRole(null);
    setUserEmail('');
  };

  if (!userRole) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout userRole={userRole} email={userEmail} onLogout={handleLogout}>
      <div className="animate-in fade-in duration-500">
        {userRole === 'HOD' && <HODDashboard />}
        {userRole === 'Admin' && <AdminDashboard />}
        {userRole === 'Staff' && <StaffDashboard />}
        {userRole === 'Student' && <StudentDashboard currentUserEmail={userEmail} />}
      </div>
    </Layout>
  );
};

export default App;