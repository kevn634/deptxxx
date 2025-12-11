import React, { useState } from 'react';
import { Role } from '../types';
import { api } from '../services/api';

interface LoginProps {
  onLogin: (role: Role, email: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // 1. Try to get role from Supabase
      const role = await api.getUserRole(email);
      
      if (role) {
        onLogin(role, email);
      } else {
        // Fallback for demo if DB is empty or user not found
        // This preserves the original demo experience if the backend isn't fully populated yet
        let demoRole: Role | null = null;
        if (email.includes('hod')) demoRole = 'HOD';
        else if (email.includes('admin')) demoRole = 'Admin';
        else if (email.includes('staff') || email.includes('prof') || email.includes('dr.')) demoRole = 'Staff';
        else if (email.includes('student')) demoRole = 'Student';

        if (demoRole) {
          onLogin(demoRole, email);
        } else {
          setError('User not found. For demo, try email containing "student", "staff", "admin", or "hod".');
        }
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50 h-24">
        <div className="container mx-auto px-4 lg:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
             {/* CSS Logo Replacement */}
            <div className="w-16 h-16 rounded-full bg-[#002147] border-[3px] border-[#fdb913] flex items-center justify-center shadow-md">
                <span className="text-white font-black text-2xl tracking-tighter">NGP</span>
            </div>
            <div className="flex flex-col justify-center">
               <h1 className="text-[#002147] font-extrabold text-lg md:text-xl tracking-wide leading-tight">Dr. N.G.P. INSTITUTE OF TECHNOLOGY</h1>
               <p className="text-[#002147] text-[10px] md:text-xs font-semibold tracking-widest uppercase mt-1">Coimbatore | Approved by AICTE | Affiliated to Anna University</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="flex-1 relative bg-[#002147] overflow-hidden flex items-center">
        {/* Background Image Overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80" 
            alt="Students" 
            className="w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#002147]/95 via-[#002147]/80 to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 lg:px-8 relative z-10 w-full py-12 lg:py-0">
          {/* Changed justify-between to justify-center and adjusted gaps/widths for better centering */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-32">
            {/* Hero Text */}
            <div className="flex-1 max-w-2xl text-white">
              <div className="flex items-center gap-2 mb-6">
                <div className="h-1 w-12 bg-[#fdb913]"></div>
                <span className="text-[#fdb913] font-bold tracking-widest uppercase text-sm">Official Portal</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
                Department <br/>
                <span className="text-[#0088cc]">Management System</span>
              </h1>
              <p className="text-gray-300 text-lg leading-relaxed max-w-xl">
                A comprehensive platform for students, staff, and administration to manage academic records, attendance, and resources efficiently.
              </p>
            </div>

            {/* Login Card */}
            <div className="lg:w-[420px] w-full bg-white rounded-3xl shadow-2xl overflow-hidden relative border border-white/20">
              <div className="h-2 bg-[#fdb913] w-full absolute top-0"></div>
              <div className="p-8 pt-10">
                <h3 className="text-2xl font-bold text-[#002147] mb-2">Sign In</h3>
                <p className="text-gray-500 text-sm mb-8">Welcome back! Please enter your details.</p>
                
                {error && (
                  <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-4 border border-red-100">
                    {error}
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-[#002147] uppercase mb-2 ml-1">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#0088cc] focus:ring-2 focus:ring-[#0088cc]/20 outline-none transition-all text-gray-700"
                      placeholder="e.g., student@college.edu"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#002147] uppercase mb-2 ml-1">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#0088cc] focus:ring-2 focus:ring-[#0088cc]/20 outline-none transition-all text-gray-700"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#002147] text-white py-4 font-bold uppercase hover:bg-[#003366] transition-all shadow-lg hover:shadow-xl mt-4 tracking-wide text-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center rounded-xl transform active:scale-[0.98]"
                  >
                    {isLoading ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      'Login'
                    )}
                  </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 bg-gray-50 -mx-8 -mb-8 px-8 pb-8">
                  <p className="text-xs text-gray-500 font-semibold mb-3 text-center uppercase tracking-wide">Available Demo Accounts</p>
                  <div className="flex flex-wrap justify-center gap-2 text-xs text-[#0088cc] font-mono">
                    <span className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm">hod@...</span>
                    <span className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm">staff@...</span>
                    <span className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm">student@...</span>
                    <span className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm">admin@...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;