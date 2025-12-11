import React, { useState, useEffect } from 'react';
import { User, Role } from '../types';
import { Trash2, Plus, Search, RefreshCw, BookOpen, Users } from 'lucide-react';
import { api } from '../services/api';
import { initialUsers } from '../services/mockData';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'allocation'>('users');
  
  // New User State
  const [newUser, setNewUser] = useState<Partial<User>>({
    name: '',
    email: '',
    role: 'Student',
    year: '1',
    subject: ''
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      if (data && data.length > 0) {
        setUsers(data);
      } else {
        console.log("AdminDashboard: Using mock data");
        setUsers(initialUsers);
      }
    } catch (e) {
      console.error('Error fetching users', e);
      setUsers(initialUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async () => {
    if (newUser.name && newUser.email) {
      try {
        const createdUser = await api.createUser({
          name: newUser.name,
          email: newUser.email,
          role: newUser.role as Role,
          year: newUser.year || '',
          subject: newUser.subject || ''
        });
        
        if (createdUser) {
           setUsers(prev => [...prev, createdUser]);
           setShowAddModal(false);
           setNewUser({ name: '', email: '', role: 'Student', year: '1', subject: '' });
        } else {
            const mockUser = { ...newUser, id: Math.random() } as User;
            setUsers(prev => [...prev, mockUser]);
            setShowAddModal(false);
            alert("Note: User added to local state only (Backend connection issue)");
        }
      } catch (e) {
        alert('Failed to create user. Please check database connection.');
      }
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const success = await api.deleteUser(id);
        if (success) {
          setUsers(users.filter(u => u.id !== id));
        } else {
           setUsers(users.filter(u => u.id !== id));
        }
      } catch (e) {
        setUsers(users.filter(u => u.id !== id));
      }
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="mt-2 text-purple-100">Manage system users and staff access controls</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b">
          <button 
            onClick={() => setActiveTab('users')} 
            className={`flex-1 py-4 font-semibold text-center transition-colors flex items-center justify-center gap-2 ${activeTab === 'users' ? 'border-b-2 border-purple-600 text-purple-600 bg-purple-50/50' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Users className="w-4 h-4" /> User Management
          </button>
          <button 
            onClick={() => setActiveTab('allocation')} 
            className={`flex-1 py-4 font-semibold text-center transition-colors flex items-center justify-center gap-2 ${activeTab === 'allocation' ? 'border-b-2 border-purple-600 text-purple-600 bg-purple-50/50' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <BookOpen className="w-4 h-4" /> Staff Allocation
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'users' && (
            <div className="animate-in fade-in duration-300">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="text"
                    placeholder="Search users by name or email..."
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button 
                      onClick={fetchUsers} 
                      className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                      title="Refresh List"
                  >
                      <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                  <button 
                      onClick={() => setShowAddModal(true)} 
                      className="flex items-center gap-2 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors shadow-md hover:shadow-lg w-full md:w-auto justify-center"
                  >
                      <Plus className="w-5 h-5" /> Add New User
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Year/Subject</th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            user.role === 'Staff' ? 'bg-blue-100 text-blue-800' :
                            user.role === 'Student' ? 'bg-green-100 text-green-800' :
                            user.role === 'Admin' ? 'bg-pink-100 text-pink-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.role === 'Student' ? `Year ${user.year}` : user.subject || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button 
                            onClick={() => handleDeleteUser(user.id)} 
                            className="text-red-400 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredUsers.length === 0 && !loading && (
                  <div className="p-8 text-center text-gray-500">No users found.</div>
                )}
                {loading && (
                   <div className="p-8 text-center text-gray-500">Loading users...</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'allocation' && (
             <div className="animate-in fade-in duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Staff Subject Allocation</h2>
                    <button onClick={fetchUsers} className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2, 3, 4].map(year => {
                     const staffForYear = users.filter(u => u.role === 'Staff' && u.year === year.toString());
                     return (
                        <div key={year} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                          <div className="bg-gray-50 px-5 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-bold text-gray-700 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm">{year}</span>
                                Year {year}
                            </h3>
                            <span className="text-xs font-semibold bg-white border border-gray-200 text-gray-600 px-3 py-1 rounded-full">
                              {staffForYear.length} Staff
                            </span>
                          </div>
                          <div className="p-4 space-y-3 min-h-[120px]">
                            {staffForYear.length === 0 ? (
                              <div className="h-full flex flex-col items-center justify-center text-gray-400 italic py-4">
                                  <Users className="w-8 h-8 mb-2 opacity-20" />
                                  <p>No staff assigned</p>
                              </div>
                            ) : (
                                staffForYear.map(staff => (
                                <div key={staff.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-50 hover:border-purple-100 hover:bg-purple-50/50 transition-colors group">
                                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm shadow-sm group-hover:bg-white">
                                    {staff.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-800">{staff.name}</p>
                                    <p className="text-xs text-gray-500 flex items-center gap-1">
                                      <BookOpen className="w-3 h-3 text-purple-400" /> {staff.subject}
                                    </p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                     );
                  })}
                </div>
             </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-gray-50 px-8 py-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">Add New User</h2>
            </div>
            <div className="p-8 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={newUser.name} 
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})} 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  value={newUser.email} 
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})} 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select 
                    value={newUser.role} 
                    onChange={(e) => setNewUser({...newUser, role: e.target.value as Role})} 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value="Student">Student</option>
                    <option value="Staff">Staff</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <select 
                    value={newUser.year} 
                    onChange={(e) => setNewUser({...newUser, year: e.target.value})} 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value="1">Year 1</option>
                    <option value="2">Year 2</option>
                    <option value="3">Year 3</option>
                    <option value="4">Year 4</option>
                  </select>
                </div>
              </div>
              {newUser.role === 'Staff' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input 
                    type="text" 
                    value={newUser.subject} 
                    onChange={(e) => setNewUser({...newUser, subject: e.target.value})} 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="e.g. Mathematics"
                  />
                </div>
              )}
            </div>
            <div className="px-8 py-6 bg-gray-50 flex gap-4">
              <button 
                onClick={handleAddUser} 
                className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 font-medium shadow-sm transition-colors"
              >
                Create User
              </button>
              <button 
                onClick={() => setShowAddModal(false)} 
                className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;