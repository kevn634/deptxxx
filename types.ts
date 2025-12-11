export type Role = 'HOD' | 'Admin' | 'Staff' | 'Student';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  year: string;
  subject: string;
}

export interface Student {
  id: number;
  name: string;
  email?: string; // Added for linking to user login
  rollNo: string;
  year?: string;
  internal1: number;
  internal2: number;
  attendance: number;
  cgpa?: number;
}

export interface Certificate {
  id: number;
  studentName: string;
  type: string;
  company: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  uploadDate: string;
}

export interface YearlyStats {
  totalStudents: number;
  internal1: { pass: number; fail: number };
  internal2: { pass: number; fail: number };
  attendance: { above75: number; below75: number };
  cgpa: { aPlus: number; a: number; bPlus: number; b: number; c: number; f: number };
  internship?: { completed: number; inProgress: number; notStarted: number };
  placement?: { placed: number; notPlaced: number; higherStudies: number };
}

// Achievement System Types

export interface AchievementCategory {
  id: number;
  category_name: string;
  points: number;
  description: string;
}

export interface Achievement {
  id: number;
  student_id: number; // Linked to Student ID
  student_name?: string; // For display
  roll_no?: string; // For display
  category_id: number;
  category_name?: string; // For display
  title: string;
  description: string;
  proof_file: string;
  achievement_date: string;
  points_awarded: number;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  uploaded_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  student_name: string;
  roll_no: string;
  total_points: number;
  year_level: string;
}