import React, { useState, useEffect } from 'react';
import { initialStudents, initialCertificates } from '../services/mockData';
import { api } from '../services/api';
import { Student, Certificate, Achievement } from '../types';
import { Save, Check, X, Download, RefreshCw, FileText, Medal, Trophy } from 'lucide-react';

const StaffDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'marks' | 'certificates' | 'achievements'>('marks');
  const [students, setStudents] = useState<Student[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [pendingAchievements, setPendingAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const studentData = await api.getStudents();
      setStudents(studentData.length > 0 ? studentData : initialStudents);

      const certData = await api.getCertificates();
      setCertificates(certData.length > 0 ? certData : initialCertificates);

      const achData = await api.getAllPendingAchievements();
      setPendingAchievements(achData);
    } catch (e) {
      console.error('Error loading data', e);
      setStudents(initialStudents);
      setCertificates(initialCertificates);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkChange = (id: number, field: keyof Student, value: string) => {
    const numValue = parseInt(value) || 0;
    const clampedValue = Math.min(100, Math.max(0, numValue));
    setStudents(students.map(s => s.id === id ? { ...s, [field]: clampedValue } : s));
  };

  const saveMarks = async () => {
    setSaving(true);
    try {
      const updatePromises = students.map(s => api.updateStudent(s.id, {
        internal1: s.internal1,
        internal2: s.internal2,
        attendance: s.attendance
      }));
      
      await Promise.all(updatePromises);
      alert('Marks saved successfully!');
    } catch (e) {
      alert('Error saving marks.');
    } finally {
      setSaving(false);
    }
  };

  const updateCertStatus = async (id: number, status: 'Approved' | 'Rejected') => {
    setCertificates(certificates.map(c => c.id === id ? { ...c, status } : c));
    await api.updateCertificateStatus(id, status);
  };

  const verifyAchievement = async (id: number, status: 'approved' | 'rejected', points: number) => {
      await api.verifyAchievement(id, status, points);
      setPendingAchievements(pendingAchievements.filter(a => a.id !== id));
      alert(`Achievement ${status}!`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold">Staff Dashboard</h1>
        <p className="mt-2 text-blue-100">Academic record management and verification portal</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b overflow-x-auto">
          <button 
            onClick={() => setActiveTab('marks')} 
            className={`flex-1 min-w-[150px] py-4 font-semibold text-center transition-colors ${activeTab === 'marks' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Student Marks
          </button>
          <button 
            onClick={() => setActiveTab('certificates')} 
            className={`flex-1 min-w-[150px] py-4 font-semibold text-center transition-colors ${activeTab === 'certificates' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Internships/Certs
          </button>
          <button 
            onClick={() => setActiveTab('achievements')} 
            className={`flex-1 min-w-[150px] py-4 font-semibold text-center transition-colors flex items-center justify-center gap-2 ${activeTab === 'achievements' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Trophy className="w-4 h-4" /> Achievements <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full">{pendingAchievements.length}</span>
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'marks' && (
            <div className="animate-in fade-in duration-300">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-bold text-gray-800">Grades & Attendance</h2>
                  <button onClick={loadData} className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
                <button 
                  onClick={saveMarks}
                  disabled={saving}
                  className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 shadow-md transition-all active:scale-95 disabled:opacity-70"
                >
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} 
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Roll No</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Internal 1</th>
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Internal 2</th>
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Attendance %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {students.map(student => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{student.rollNo}</td>
                        <td className="px-6 py-4 text-sm text-gray-700">{student.name}</td>
                        <td className="px-6 py-4 text-center">
                          <input type="number" value={student.internal1} onChange={(e) => handleMarkChange(student.id, 'internal1', e.target.value)} className="w-20 text-center px-2 py-1 border rounded" />
                        </td>
                        <td className="px-6 py-4 text-center">
                          <input type="number" value={student.internal2} onChange={(e) => handleMarkChange(student.id, 'internal2', e.target.value)} className="w-20 text-center px-2 py-1 border rounded" />
                        </td>
                        <td className="px-6 py-4 text-center">
                          <input type="number" value={student.attendance} onChange={(e) => handleMarkChange(student.id, 'attendance', e.target.value)} className="w-20 text-center px-2 py-1 border rounded" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'certificates' && (
            <div className="space-y-4 animate-in fade-in duration-300">
               <h2 className="text-xl font-bold text-gray-800 mb-6">Pending Internships/Placements</h2>
              {certificates.map(cert => (
                <div key={cert.id} className="bg-white border rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-lg text-gray-900">{cert.studentName}</h3>
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">{cert.type}</span>
                    </div>
                    <p className="text-gray-600">{cert.company}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
                      <span>Uploaded: {cert.uploadDate}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    {cert.status === 'Pending' ? (
                      <>
                        <button onClick={() => updateCertStatus(cert.id, 'Approved')} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">Approve</button>
                        <button onClick={() => updateCertStatus(cert.id, 'Rejected')} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50">Reject</button>
                      </>
                    ) : (
                      <span className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${cert.status === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {cert.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'achievements' && (
              <div className="space-y-4 animate-in fade-in duration-300">
                  <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                      <Medal className="w-6 h-6 text-[#fdb913]" /> Achievement Verifications
                  </h2>
                  {pendingAchievements.length === 0 ? (
                      <p className="text-gray-500 italic text-center py-8">No pending achievements to verify.</p>
                  ) : (
                      pendingAchievements.map(ach => (
                          <div key={ach.id} className="bg-gray-50 border border-gray-200 rounded-xl p-6 shadow-sm">
                              <div className="flex flex-col md:flex-row justify-between gap-4">
                                  <div className="flex-1">
                                      <div className="flex items-center gap-3 mb-2">
                                          <span className="px-2.5 py-1 bg-[#002147] text-white text-xs font-bold rounded uppercase tracking-wider">
                                              {ach.category_name || 'Category'}
                                          </span>
                                          <span className="text-gray-400 text-xs">{ach.achievement_date}</span>
                                      </div>
                                      <h3 className="text-lg font-bold text-gray-900 mb-1">{ach.title}</h3>
                                      <p className="text-sm font-semibold text-gray-700 mb-2">Student: {ach.student_name} ({ach.roll_no})</p>
                                      <p className="text-gray-600 text-sm bg-white p-3 rounded-lg border border-gray-200 mb-3">{ach.description}</p>
                                      <a href="#" className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                                          <Download className="w-3 h-3" /> View Proof ({ach.proof_file})
                                      </a>
                                  </div>
                                  <div className="w-full md:w-64 bg-white p-4 rounded-xl border border-gray-100 flex flex-col gap-3">
                                      <div className="text-center mb-1">
                                          <span className="text-xs text-gray-500 uppercase tracking-wide">Points to Award</span>
                                          {/* In real app, we'd lookup category points default */}
                                          <div className="text-2xl font-bold text-[#002147]">20</div>
                                      </div>
                                      <button 
                                          onClick={() => verifyAchievement(ach.id, 'approved', 20)}
                                          className="w-full bg-green-600 text-white font-bold py-2 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                                      >
                                          Approve & Award
                                      </button>
                                      <button 
                                          onClick={() => verifyAchievement(ach.id, 'rejected', 0)}
                                          className="w-full bg-white border border-red-200 text-red-600 font-bold py-2 rounded-lg hover:bg-red-50 transition-colors"
                                      >
                                          Reject
                                      </button>
                                  </div>
                              </div>
                          </div>
                      ))
                  )}
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;