import React, { useState, useEffect } from 'react';
import { Upload, FileText, TrendingUp, Calendar, Award, CloudUpload, Trophy, Medal, Star, Plus } from 'lucide-react';
import { api } from '../services/api';
import { Achievement, AchievementCategory, LeaderboardEntry } from '../types';

interface StudentDashboardProps {
  currentUserEmail: string;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ currentUserEmail }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements'>('overview');
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Achievement States
  const [categories, setCategories] = useState<AchievementCategory[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [uploadForm, setUploadForm] = useState({
    category_id: '',
    title: '',
    description: '',
    date: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const data = await api.getStudentProfile(currentUserEmail);
        
        if (data) {
          setStudentData({ ...data, cgpa: data.cgpa || 8.5 });
        } else {
            const nameFromEmail = currentUserEmail.split('@')[0].replace(/[0-9]/g, '');
            const displayName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
            setStudentData({
                name: displayName || 'Arun Kumar',
                rollNo: 'CS101',
                year: '1',
                internal1: 85,
                internal2: 90,
                attendance: 92,
                cgpa: 8.5
            });
        }
      } catch (e) {
         setStudentData({
            name: 'Arun Kumar',
            rollNo: 'CS101',
            year: '1',
            internal1: 85,
            internal2: 90,
            attendance: 92,
            cgpa: 8.5
        });
      } finally {
        setLoading(false);
      }
    };
    
    if (currentUserEmail) {
        fetchProfile();
    }
  }, [currentUserEmail]);

  useEffect(() => {
      if (activeTab === 'achievements') {
          const loadAchievementData = async () => {
              const cats = await api.getAchievementCategories();
              setCategories(cats);
              const achs = await api.getStudentAchievements(currentUserEmail);
              setAchievements(achs);
              const lb = await api.getLeaderboard(studentData?.year || '1');
              setLeaderboard(lb);
          };
          loadAchievementData();
      }
  }, [activeTab, currentUserEmail, studentData]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file.name);
    }
  };

  const handleAchievementSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!uploadedFile) {
          alert("Please upload a proof file");
          return;
      }
      
      const success = await api.uploadAchievement({
          title: uploadForm.title,
          description: uploadForm.description,
          achievement_date: uploadForm.date,
          category_id: parseInt(uploadForm.category_id),
          proof_file: uploadedFile,
          status: 'pending'
      });

      if (success) {
          alert("Achievement uploaded successfully!");
          setUploadForm({ category_id: '', title: '', description: '', date: '' });
          setUploadedFile(null);
          // Refresh list (mock)
          const newAch: Achievement = {
              id: Math.random(),
              student_id: 1, // Mock
              category_id: parseInt(uploadForm.category_id),
              category_name: categories.find(c => c.id === parseInt(uploadForm.category_id))?.category_name,
              title: uploadForm.title,
              description: uploadForm.description,
              achievement_date: uploadForm.date,
              proof_file: uploadedFile,
              points_awarded: 0,
              status: 'pending',
              uploaded_at: new Date().toISOString()
          };
          setAchievements([newAch, ...achievements]);
      }
  };

  const MetricCard = ({ label, value, max, icon: Icon, color }: any) => (
    <div className={`bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden group`}>
        <div className={`absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity`}>
            <Icon className={`w-20 h-20 text-${color}-600`} />
        </div>
        <div className="relative z-10">
            <p className="text-gray-500 font-medium text-sm uppercase tracking-wide">{label}</p>
            <div className="mt-2 flex items-baseline gap-1">
                <span className={`text-3xl font-bold text-${color}-600`}>{value}</span>
                {max && <span className="text-gray-400 text-sm font-medium">/{max}</span>}
            </div>
        </div>
    </div>
  );

  if (loading) return <div className="p-8 text-center text-gray-500">Loading student profile...</div>;
  if (!studentData) return <div className="p-8 text-center text-red-500">Unable to load profile data.</div>;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 className="text-3xl font-bold">Welcome back, {studentData.name}</h1>
                <p className="mt-2 text-green-100">Roll No: {studentData.rollNo} • Year {studentData.year} • Computer Science</p>
            </div>
            <div className="flex gap-3">
                 <button 
                    onClick={() => setActiveTab('overview')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-white text-green-700 shadow-md' : 'bg-green-700/50 text-white hover:bg-green-700'}`}
                 >
                    Academic Overview
                 </button>
                 <button 
                    onClick={() => setActiveTab('achievements')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'achievements' ? 'bg-white text-green-700 shadow-md' : 'bg-green-700/50 text-white hover:bg-green-700'}`}
                 >
                    <Trophy className="w-4 h-4" /> Achievements
                 </button>
            </div>
        </div>
      </div>

      {activeTab === 'overview' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
            {/* Personal Statistics */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-800">Academic Performance</h2>
              <div className="grid grid-cols-2 gap-4">
                 <MetricCard label="Internal 1" value={studentData.internal1} max="100" icon={FileText} color="blue" />
                 <MetricCard label="Internal 2" value={studentData.internal2} max="100" icon={FileText} color="purple" />
                 <MetricCard label="Attendance" value={`${studentData.attendance}%`} icon={Calendar} color="orange" />
                 <MetricCard label="CGPA" value={studentData.cgpa} max="10" icon={TrendingUp} color="green" />
              </div>
            </div>

            {/* Document Submission */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-800">Document Submission</h2>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-green-500 hover:bg-green-50/30 transition-all duration-200">
                  <Upload className="w-16 h-16 mx-auto text-green-500 mb-4 opacity-80" />
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Upload Certificate</h3>
                  <p className="text-gray-500 mb-6 text-sm">Drag and drop your Internship or Placement certificate here, or click to browse.</p>
                  
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="fileUpload"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <label 
                    htmlFor="fileUpload" 
                    className="bg-green-600 text-white px-8 py-3 rounded-lg cursor-pointer hover:bg-green-700 shadow-md transition-all active:scale-95 inline-block font-medium"
                  >
                    Choose File
                  </label>
                </div>

                {uploadedFile && (
                    <div className="mt-6 p-4 bg-green-50 border border-green-100 rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                        <div className="bg-green-100 p-2 rounded-full">
                            <FileText className="w-5 h-5 text-green-700" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-green-800">{uploadedFile}</p>
                            <p className="text-xs text-green-600">Uploaded successfully</p>
                        </div>
                    </div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-bold text-gray-800 mb-4">Submission History</h3>
                <div className="space-y-3">
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-yellow-100 p-2 rounded-full">
                            <Award className="w-5 h-5 text-yellow-700" />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800">Internship Certificate</p>
                            <p className="text-xs text-gray-500">TCS - Summer 2024</p>
                        </div>
                    </div>
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wide">
                      Pending
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
      ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in">
              {/* Left Column: Stats & Leaderboard */}
              <div className="space-y-8">
                  <div className="bg-[#002147] rounded-xl p-6 text-white shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                         <h3 className="text-lg font-bold">Your Ranking</h3>
                         <Trophy className="w-6 h-6 text-[#fdb913]" />
                      </div>
                      <div className="flex items-end gap-2">
                          <span className="text-4xl font-bold text-[#fdb913]">#12</span>
                          <span className="text-blue-200 text-sm mb-1">in 3rd Year</span>
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between">
                          <div>
                              <p className="text-xs text-blue-200 uppercase">Total Points</p>
                              <p className="text-xl font-bold">85 pts</p>
                          </div>
                          <div className="text-right">
                              <p className="text-xs text-blue-200 uppercase">Achievements</p>
                              <p className="text-xl font-bold">3</p>
                          </div>
                      </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="p-4 bg-gray-50 border-b border-gray-100">
                          <h3 className="font-bold text-gray-800 flex items-center gap-2">
                              <Star className="w-4 h-4 text-[#fdb913]" /> Top Performers (Year {studentData.year})
                          </h3>
                      </div>
                      <div className="divide-y divide-gray-100">
                          {leaderboard.map((student, idx) => (
                              <div key={idx} className="p-4 flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                      idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                                      idx === 1 ? 'bg-gray-100 text-gray-700' :
                                      idx === 2 ? 'bg-orange-100 text-orange-700' :
                                      'text-gray-500'
                                  }`}>
                                      {student.rank}
                                  </div>
                                  <div className="flex-1">
                                      <p className="text-sm font-bold text-gray-800">{student.student_name}</p>
                                      <p className="text-xs text-gray-500">{student.roll_no}</p>
                                  </div>
                                  <div className="text-right">
                                      <span className="text-sm font-bold text-[#002147]">{student.total_points}</span>
                                      <span className="text-[10px] text-gray-400 block">pts</span>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>

              {/* Right Column: Upload & History */}
              <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                      <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                          <Plus className="w-5 h-5 text-blue-600" /> Upload New Achievement
                      </h3>
                      <form onSubmit={handleAchievementSubmit} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
                                  <select 
                                      required
                                      value={uploadForm.category_id}
                                      onChange={(e) => setUploadForm({...uploadForm, category_id: e.target.value})}
                                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                                  >
                                      <option value="">Select Category</option>
                                      {categories.map(cat => (
                                          <option key={cat.id} value={cat.id}>{cat.category_name} ({cat.points} pts)</option>
                                      ))}
                                  </select>
                              </div>
                              <div>
                                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Achievement Date</label>
                                  <input 
                                      type="date" 
                                      required
                                      value={uploadForm.date}
                                      onChange={(e) => setUploadForm({...uploadForm, date: e.target.value})}
                                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                                  />
                              </div>
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label>
                              <input 
                                  type="text" 
                                  placeholder="e.g. 1st Place in National Hackathon"
                                  required
                                  value={uploadForm.title}
                                  onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})}
                                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                              <textarea 
                                  rows={3}
                                  placeholder="Describe your achievement..."
                                  value={uploadForm.description}
                                  onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})}
                                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                              ></textarea>
                          </div>
                          
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center bg-gray-50 hover:bg-blue-50 transition-colors relative cursor-pointer">
                              <input type="file" required onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" accept=".pdf,.jpg,.png" />
                              <CloudUpload className="w-8 h-8 text-gray-400 mb-2" />
                              <p className="text-sm font-medium text-gray-600">
                                  {uploadedFile ? uploadedFile : "Click to upload proof (PDF/JPG)"}
                              </p>
                          </div>

                          <button type="submit" className="w-full bg-[#002147] text-white py-3 rounded-lg font-bold hover:bg-blue-900 transition-colors shadow-lg">
                              Submit Achievement
                          </button>
                      </form>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                      <h3 className="font-bold text-gray-800 mb-4">Recent Uploads</h3>
                      <div className="space-y-4">
                          {achievements.length === 0 ? (
                              <p className="text-gray-500 italic text-center py-4">No achievements uploaded yet.</p>
                          ) : (
                              achievements.map((ach) => (
                                  <div key={ach.id} className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:shadow-md transition-shadow bg-gray-50/50">
                                      <div className={`p-3 rounded-lg ${
                                          ach.status === 'approved' ? 'bg-green-100 text-green-600' :
                                          ach.status === 'rejected' ? 'bg-red-100 text-red-600' :
                                          'bg-yellow-100 text-yellow-600'
                                      }`}>
                                          <Medal className="w-6 h-6" />
                                      </div>
                                      <div className="flex-1">
                                          <div className="flex justify-between items-start">
                                              <div>
                                                  <h4 className="font-bold text-gray-800">{ach.title}</h4>
                                                  <p className="text-xs text-gray-500">{ach.category_name} • {ach.achievement_date}</p>
                                              </div>
                                              <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                                  ach.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                  ach.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                  'bg-yellow-100 text-yellow-700'
                                              }`}>
                                                  {ach.status}
                                              </span>
                                          </div>
                                          <p className="text-sm text-gray-600 mt-2">{ach.description}</p>
                                          {ach.status === 'approved' && (
                                              <p className="text-xs font-bold text-green-600 mt-2 flex items-center gap-1">
                                                  <Plus className="w-3 h-3" /> {ach.points_awarded} Points Awarded
                                              </p>
                                          )}
                                      </div>
                                  </div>
                              ))
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default StudentDashboard;