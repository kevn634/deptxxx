
import { supabase } from '../lib/supabase';
import { User, Student, Certificate, YearlyStats, Role, Achievement, AchievementCategory, LeaderboardEntry } from '../types';
import { mockAchievements as initialMockAchievements, achievementCategories, mockLeaderboard, initialUsers, initialStudents, initialCertificates } from './mockData';

// --- In-Memory State for Mock Session ---
// This allows the app to feel "real" even if the backend is not connected
let localUsers = [...initialUsers];
let localStudents = [...initialStudents];
let localCertificates = [...initialCertificates];
let localAchievements = [...initialMockAchievements];

export const api = {
  // Users
  async getUsers(): Promise<User[]> {
    try {
      const { data, error } = await supabase.from('users').select('*').order('id', { ascending: true });
      if (error) throw error;
      return data as User[];
    } catch (error) {
      console.warn('API: Using local mock users');
      return localUsers;
    }
  },

  async createUser(user: Omit<User, 'id'>): Promise<User | null> {
    try {
      // Try DB first
      const { data, error } = await supabase.from('users').insert([user]).select().single();
      if (!error && data) return data as User;
      throw error;
    } catch (error) {
      // Fallback to local state
      const newUser = { ...user, id: Date.now() } as User;
      localUsers.push(newUser);
      return newUser;
    }
  },

  async deleteUser(id: number): Promise<boolean> {
    try {
      const { error } = await supabase.from('users').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (error) {
      localUsers = localUsers.filter(u => u.id !== id);
      return true;
    }
  },
  
  async getUserRole(email: string): Promise<Role | null> {
    try {
      const { data, error } = await supabase.from('users').select('role').eq('email', email).maybeSingle(); 
      if (!error && data) return data.role as Role;
      
      // Local fallback
      const localUser = localUsers.find(u => u.email === email);
      return localUser ? localUser.role : null;
    } catch (error) {
      return null;
    }
  },

  // Students
  async getStudents(): Promise<Student[]> {
    try {
      const { data, error } = await supabase.from('students').select('*').order('id', { ascending: true });
      if (error) throw error;
      return data.map((s: any) => ({
        ...s,
        rollNo: s.roll_no || s.rollNo || 'N/A', 
        internal1: s.internal1 || 0,
        internal2: s.internal2 || 0,
        attendance: s.attendance || 0,
        email: s.email
      })) as Student[];
    } catch (error) {
      return localStudents;
    }
  },

  async updateStudent(id: number, updates: Partial<Student>): Promise<boolean> {
    try {
      const dbUpdates: any = { ...updates };
      if (updates.rollNo) { dbUpdates.roll_no = updates.rollNo; delete dbUpdates.rollNo; }
      
      const { error } = await supabase.from('students').update(dbUpdates).eq('id', id);
      if (error) throw error;
      return true;
    } catch (error) {
      localStudents = localStudents.map(s => s.id === id ? { ...s, ...updates } : s);
      return true;
    }
  },
  
  async getStudentProfile(email: string): Promise<any> {
     try {
       const { data, error } = await supabase.from('students').select('*').eq('email', email).maybeSingle();
       if (data) return { ...data, rollNo: data.roll_no || data.rollNo };

       // Fallback logic
       const student = localStudents.find(s => s.email === email) || localStudents.find(s => s.name.toLowerCase().includes('arun')); // Fallback for demo
       if (student) return student;

       const user = localUsers.find(u => u.email === email);
       if (user) {
          return {
             name: user.name,
             rollNo: 'N/A',
             year: user.year || '1',
             internal1: 0, internal2: 0, attendance: 0, cgpa: 0
          };
       }
       return null;
     } catch (error) {
       return null;
     }
  },

  // Certificates
  async getCertificates(): Promise<Certificate[]> {
    try {
      const { data, error } = await supabase.from('certificates').select('*').order('id', { ascending: false });
      if (error) throw error;
      return data.map((c: any) => ({
          ...c,
          studentName: c.student_name || c.studentName || 'Unknown',
          uploadDate: c.upload_date || c.uploadDate || new Date().toISOString().split('T')[0]
      })) as Certificate[];
    } catch (error) {
      return localCertificates;
    }
  },

  async updateCertificateStatus(id: number, status: 'Approved' | 'Rejected'): Promise<boolean> {
    try {
      const { error } = await supabase.from('certificates').update({ status }).eq('id', id);
      if (error) throw error;
      return true;
    } catch (error) {
      localCertificates = localCertificates.map(c => c.id === id ? { ...c, status } : c);
      return true;
    }
  },

  // Yearly Stats
  async getYearlyStats(year: number): Promise<YearlyStats | null> {
    try {
      const { data, error } = await supabase.from('yearly_stats').select('data').eq('year', year).maybeSingle();
      if (!error && data) return data.data as YearlyStats;
      throw error;
    } catch (error) {
      return null; // Mock data is handled in the component
    }
  },

  // --- Achievement System APIs ---

  async getAchievementCategories(): Promise<AchievementCategory[]> {
    return achievementCategories;
  },

  async getStudentAchievements(email: string): Promise<Achievement[]> {
    return localAchievements;
  },

  async getAllPendingAchievements(): Promise<Achievement[]> {
    return localAchievements.filter(a => a.status === 'pending');
  },

  async uploadAchievement(data: Partial<Achievement>): Promise<boolean> {
      try {
          const newId = Date.now();
          const newAchievement: Achievement = {
              id: newId,
              student_id: 1, // Defaulting for demo
              student_name: 'Current Student',
              category_id: data.category_id || 0,
              title: data.title || '',
              description: data.description || '',
              proof_file: data.proof_file || '',
              achievement_date: data.achievement_date || '',
              points_awarded: 0,
              status: 'pending',
              uploaded_at: new Date().toISOString(),
              roll_no: 'CS101',
              category_name: achievementCategories.find(c => c.id === data.category_id)?.category_name || 'General'
          };
          localAchievements = [newAchievement, ...localAchievements];
          return true;
      } catch {
          return false;
      }
  },

  async verifyAchievement(id: number, status: 'approved' | 'rejected', points?: number): Promise<boolean> {
      try {
          localAchievements = localAchievements.map(a => a.id === id ? { ...a, status, points_awarded: points || 0 } : a);
          return true;
      } catch {
          return false;
      }
  },

  async getLeaderboard(year: string): Promise<LeaderboardEntry[]> {
    // Filter mock leaderboard based on tab or year
    if (year === 'All' || year === 'All Years') {
        return [...mockLeaderboard].sort((a, b) => b.total_points - a.total_points);
    }
    return mockLeaderboard.filter(l => l.year_level === year).sort((a, b) => b.total_points - a.total_points);
  }
};
