import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Users, BookOpen, CheckCircle, Briefcase, ChevronLeft, Download, Star, Filter, ChevronDown, ArrowRight, GraduationCap } from 'lucide-react';
import { api } from '../services/api';
import { generateMockData } from '../services/mockData';
import { YearlyStats, LeaderboardEntry } from '../types';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-lg shadow-xl border border-gray-100 text-sm">
        {label && <p className="font-bold text-gray-800 mb-1">{label}</p>}
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }}></div>
            <span className="text-gray-600 font-medium">{entry.name}:</span>
            <span className="font-bold text-gray-900">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const HODDashboard: React.FC = () => {
  // Navigation State (Acts as Router)
  // null = Landing Page (Year Selection)
  // 1, 2, 3, 4 = Detailed Year Dashboard
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  
  const [data, setData] = useState<YearlyStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [leaderboardTab, setLeaderboardTab] = useState<string>('All Years');

  // Load Leaderboard Data
  useEffect(() => {
    const fetchLeaderboard = async () => {
        let queryYear = leaderboardTab;
        if (leaderboardTab === 'All Years') queryYear = 'All';
        else queryYear = leaderboardTab.replace('Year ', '');
        
        const lbData = await api.getLeaderboard(queryYear);
        setLeaderboard(lbData);
    };
    fetchLeaderboard();
  }, [leaderboardTab]);

  // Load Specific Year Stats
  useEffect(() => {
    const loadStats = async () => {
      if (selectedYear) {
        setLoading(true);
        try {
          const stats = await api.getYearlyStats(selectedYear);
          setData(stats || generateMockData(selectedYear));
        } catch (e) {
          setData(generateMockData(selectedYear));
        } finally {
          setLoading(false);
        }
      } else {
        setData(null);
      }
    };
    loadStats();
  }, [selectedYear]);

  // Export Function
  const handleExport = () => {
    if (leaderboard.length === 0) return;
    const headers = ['Rank', 'Student Name', 'Roll No', 'Year', 'Total Points'];
    const rows = leaderboard.map(l => [l.rank, l.student_name, l.roll_no, l.year_level, l.total_points]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `leaderboard_${leaderboardTab.replace(' ', '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const COLORS = {
    pass: ['#10b981', '#34d399'], // Gradient start/end for pass
    fail: ['#ef4444', '#f87171'], // Gradient start/end for fail
    grades: ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#f97316', '#ef4444']
  };

  const StatCard = ({ title, value, icon: Icon, colorClass, borderColor }: any) => (
    <div className={`bg-white rounded-xl p-6 shadow-sm border-l-4 ${borderColor}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold mt-2 text-gray-800">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${colorClass} bg-opacity-10`}>
           <Icon className={`w-8 h-8 ${colorClass.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </div>
  );

  // --- Main View (Department Analytics Landing Page) ---
  if (!selectedYear) {
    return (
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in zoom-in duration-300">
        <div className="flex flex-col gap-2 mb-4">
            <h2 className="text-3xl font-bold text-[#002147]">Department Analytics</h2>
            <p className="text-gray-500">Select an academic year to view detailed performance metrics</p>
        </div>

        {/* Navigation Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(year => (
                <div 
                    key={year}
                    onClick={() => setSelectedYear(year)}
                    className="bg-white p-6 rounded-xl border border-gray-200 hover:border-blue-400 cursor-pointer transition-all shadow-sm hover:shadow-lg group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                         <span className="text-9xl font-bold text-blue-900">{year}</span>
                    </div>
                    
                    <div className="relative z-10 flex flex-col h-full justify-between min-h-[180px]">
                        <div>
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-600 w-fit group-hover:bg-blue-600 group-hover:text-white transition-colors mb-4">
                                <GraduationCap className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-1">
                                {['First', 'Second', 'Third', 'Fourth'][year-1]} Year
                            </h3>
                            <p className="text-gray-500 text-sm">View academic report</p>
                        </div>
                        
                        <div className="flex items-center text-blue-600 font-bold text-sm group-hover:gap-2 transition-all mt-6">
                            View Dashboard <ArrowRight className="w-4 h-4 ml-1" />
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {/* Global Leaderboard Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-8">
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Department Leaderboard</h3>
                    <p className="text-sm text-gray-500">Top performers across all years</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative">
                        <select
                            value={leaderboardTab}
                            onChange={(e) => setLeaderboardTab(e.target.value)}
                            className="bg-white border border-gray-200 text-gray-700 text-sm font-bold py-2 pl-3 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer hover:border-blue-300 transition-colors shadow-sm appearance-none"
                        >
                            <option value="All Years">All Years</option>
                            <option value="Year 1">Year 1</option>
                            <option value="Year 2">Year 2</option>
                            <option value="Year 3">Year 3</option>
                            <option value="Year 4">Year 4</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                            <Filter className="w-4 h-4" />
                        </div>
                    </div>
                    <button onClick={handleExport} className="flex items-center gap-2 bg-[#002147] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors">
                        <Download className="w-4 h-4" /> Export
                    </button>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50/50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Rank</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Student Name</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Year</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Academic Score</th>
                            <th className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">Total Points</th>
                            <th className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">Badge</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {leaderboard.length > 0 ? (
                            leaderboard.map((student, index) => (
                                <tr key={index} className="hover:bg-blue-50/10 transition-colors group">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                            index === 0 ? 'bg-[#fef9c3] text-[#ca8a04]' : 
                                            'bg-gray-100 text-gray-600'
                                        }`}>
                                            {index + 1}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600">
                                                {student.student_name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-800">{student.student_name}</div>
                                                <div className="text-xs text-gray-400">{student.roll_no}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        Year {student.year_level}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap w-48">
                                        <div className="w-full bg-gray-100 rounded-full h-2">
                                            <div 
                                                className="bg-blue-500 h-2 rounded-full" 
                                                style={{ width: `${Math.min(100, (student.total_points / 150) * 100)}%` }}
                                            ></div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className="font-bold text-blue-600 text-lg">{student.total_points}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                                            index === 0 ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'
                                        }`}>
                                            {index === 0 && <Star className="w-3 h-3 fill-current" />}
                                            {index === 0 ? 'Elite' : 'Member'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-gray-500 italic">
                                    No achievement data available for this selection.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    );
  }

  // --- Detailed Year View ---
  const internal1Data = data ? [
    { name: 'Pass', value: data.internal1.pass, color: COLORS.pass[0] },
    { name: 'Fail', value: data.internal1.fail, color: COLORS.fail[0] }
  ] : [];

  const internal2Data = data ? [
    { name: 'Pass', value: data.internal2.pass, color: COLORS.pass[0] },
    { name: 'Fail', value: data.internal2.fail, color: COLORS.fail[0] }
  ] : [];

  const cgpaData = data ? [
    { name: 'A+', value: data.cgpa.aPlus }, { name: 'A', value: data.cgpa.a },
    { name: 'B+', value: data.cgpa.bPlus }, { name: 'B', value: data.cgpa.b },
    { name: 'C', value: data.cgpa.c }, { name: 'F', value: data.cgpa.f }
  ] : [];

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex items-center justify-between">
         <button 
           onClick={() => setSelectedYear(null)} 
           className="flex items-center gap-2 text-gray-500 hover:text-[#002147] font-medium transition-colors bg-white px-4 py-2 rounded-lg border border-gray-200 hover:border-blue-200"
         >
           <ChevronLeft className="w-4 h-4" /> Back to Analytics
         </button>
         <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 text-sm font-bold text-[#002147] shadow-sm">
            Year {selectedYear} Analysis
         </div>
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold">{['First', 'Second', 'Third', 'Fourth'][(selectedYear || 1) - 1]} Year Statistics</h1>
        <p className="mt-2 text-blue-100">Detailed academic performance report</p>
      </div>

      {/* Stats Cards */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Students" value={data.totalStudents} icon={Users} colorClass="bg-blue-600" borderColor="border-blue-500" />
            <StatCard title="Avg Attendance" value={`${Math.round((data.attendance.above75 / data.totalStudents) * 100)}%`} icon={CheckCircle} colorClass="bg-green-600" borderColor="border-green-500" />
            <StatCard title="Pass Rate" value={`${Math.round((data.internal2.pass / data.totalStudents) * 100)}%`} icon={BookOpen} colorClass="bg-purple-600" borderColor="border-purple-500" />
            {data.internship && (
                <StatCard title="Internships" value={data.internship.completed} icon={Briefcase} colorClass="bg-orange-600" borderColor="border-orange-500" />
            )}
        </div>
      )}

      {/* Exam Performance Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 border-b pb-4">Internal Exam 1</h3>
          <div className="h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                    <linearGradient id="passGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.pass[0]} stopOpacity={1}/>
                        <stop offset="100%" stopColor={COLORS.pass[1]} stopOpacity={0.8}/>
                    </linearGradient>
                    <linearGradient id="failGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.fail[0]} stopOpacity={1}/>
                        <stop offset="100%" stopColor={COLORS.fail[1]} stopOpacity={0.8}/>
                    </linearGradient>
                </defs>
                <Pie 
                    data={internal1Data} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={70} 
                    outerRadius={100} 
                    paddingAngle={5} 
                    dataKey="value"
                    stroke="none"
                    cornerRadius={6}
                >
                  {internal1Data.map((entry, index) => (
                      <Cell key={index} fill={entry.name === 'Pass' ? 'url(#passGradient)' : 'url(#failGradient)'} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
             {/* Center Text Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-gray-800">
                    {data && Math.round((data.internal1.pass / data.totalStudents) * 100)}%
                </span>
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Pass Rate</span>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {internal1Data.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <span className="text-sm font-medium text-gray-600">{entry.name}: {entry.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 border-b pb-4">Internal Exam 2</h3>
          <div className="h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                    <linearGradient id="passGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.pass[0]} stopOpacity={1}/>
                        <stop offset="100%" stopColor={COLORS.pass[1]} stopOpacity={0.8}/>
                    </linearGradient>
                    <linearGradient id="failGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.fail[0]} stopOpacity={1}/>
                        <stop offset="100%" stopColor={COLORS.fail[1]} stopOpacity={0.8}/>
                    </linearGradient>
                </defs>
                <Pie 
                    data={internal2Data} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={70} 
                    outerRadius={100} 
                    paddingAngle={5} 
                    dataKey="value"
                    stroke="none"
                    cornerRadius={6}
                >
                  {internal2Data.map((entry, index) => (
                      <Cell key={index} fill={entry.name === 'Pass' ? 'url(#passGradient)' : 'url(#failGradient)'} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
             {/* Center Text Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-gray-800">
                    {data && Math.round((data.internal2.pass / data.totalStudents) * 100)}%
                </span>
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Pass Rate</span>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {internal2Data.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <span className="text-sm font-medium text-gray-600">{entry.name}: {entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CGPA Row */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6 border-b pb-4">CGPA Distribution</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cgpaData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f2f5" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
              <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {cgpaData.map((entry, index) => <Cell key={index} fill={COLORS.grades[index]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default HODDashboard;