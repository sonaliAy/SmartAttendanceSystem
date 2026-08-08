import React, { createContext, useState, useContext, useEffect } from "react";

export type AttendanceRecord = {
  id: string;
  candidateId: string;
  date: string;
  inTime: string;
  outTime: string | null;
  status: string;
  location: string;
  createdAt?: string;
  updatedAt?: string;
};

export type LeaveRecord = {
  id: number;
  employeeId: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  totalDays: number;
  reason: string;
  attachment: string | null;
  status: string;
  hrRemarks: string | null;
  appliedAt: string;
  approvedAt: string | null;
  approverName: string | null;
};

interface AttendanceContextType {
  records: AttendanceRecord[];
  markAttendance: (candidateId: string) => Promise<{ action: 'IN' | 'OUT', time: string }>;
  totalPresents: number;
  refreshData: () => Promise<void>;
  candidateId: string | null;
  login: (email: string) => void;
  logout: () => void;

  // Leave Management
  myLeaves: LeaveRecord[];
  allLeaves: LeaveRecord[];
  fetchMyLeaves: () => Promise<void>;
  fetchAllLeaves: () => Promise<void>;
  applyLeave: (data: Partial<LeaveRecord>) => Promise<void>;
  updateLeaveStatus: (id: number, status: string, hrRemarks?: string) => Promise<void>;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:3000';

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [candidateId, setCandidateId] = useState<string | null>(null);
  
  // Leave States
  const [myLeaves, setMyLeaves] = useState<LeaveRecord[]>([]);
  const [allLeaves, setAllLeaves] = useState<LeaveRecord[]>([]);

  const login = (email: string) => {
    // Generate a simple dummy ID or use email prefix
    const generatedId = email.split('@')[0] || '101';
    setCandidateId(generatedId);
  };

  const logout = () => {
    setCandidateId(null);
  };

  const refreshData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/attendance`);
      if (response.ok) {
        const data = await response.json();
        setRecords(data);
      }
    } catch (error) {
      console.error("Failed to fetch attendance data", error);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const markAttendance = async (candidateId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/attendance/punch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ candidateId }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      await refreshData(); // Refresh the list
      
      const action = data.action as 'IN' | 'OUT';
      const time = action === 'IN' ? data.record.inTime : data.record.outTime;
      
      return { action, time };
    } catch (error) {
      console.error("Failed to punch attendance", error);
      throw error;
    }
  };

  // Return the actual records length instead of mocked data
  const totalPresents = records.length; 

  // Leave Management API Calls
  const fetchMyLeaves = async () => {
    if (!candidateId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/leave/my-leaves/${candidateId}`);
      if (response.ok) {
        const data = await response.json();
        setMyLeaves(data);
      }
    } catch (error) {
      console.error("Failed to fetch my leaves", error);
    }
  };

  const fetchAllLeaves = async () => {
    try {
      let url = `${API_BASE_URL}/api/admin/leaves`;
      
      let approverName = "";
      if (candidateId === 'praveen') approverName = 'Praveen Sir';
      else if (candidateId === 'vanshit') approverName = 'Vanshit Yadav';
      else if (candidateId === 'ceo') approverName = 'CEO';
      else if (candidateId === 'hr') approverName = 'HR';

      if (approverName) {
        url += `?approverName=${encodeURIComponent(approverName)}`;
      }

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setAllLeaves(data);
      }
    } catch (error) {
      console.error("Failed to fetch all leaves", error);
    }
  };

  const applyLeave = async (data: Partial<LeaveRecord>) => {
    if (!candidateId) throw new Error('Not logged in');
    try {
      const response = await fetch(`${API_BASE_URL}/api/leave/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, employeeId: candidateId }),
      });
      if (!response.ok) throw new Error('Failed to apply for leave');
      await fetchMyLeaves();
    } catch (error) {
      console.error("Apply leave error", error);
      throw error;
    }
  };

  const updateLeaveStatus = async (id: number, status: string, hrRemarks?: string) => {
    try {
      const endpoint = status === 'Approved' ? 'approve' : 'reject';
      const response = await fetch(`${API_BASE_URL}/api/admin/leaves/${id}/${endpoint}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hrRemarks }),
      });
      if (!response.ok) throw new Error('Failed to update leave status');
      await fetchAllLeaves();
    } catch (error) {
      console.error("Update leave status error", error);
      throw error;
    }
  };

  // Initial loads
  useEffect(() => {
    refreshData();
    if (candidateId) {
      fetchMyLeaves();
    }
  }, [candidateId]);

  return (
    <AttendanceContext.Provider 
      value={{ 
        records, markAttendance, totalPresents, refreshData, candidateId, login, logout,
        myLeaves, allLeaves, fetchMyLeaves, fetchAllLeaves, applyLeave, updateLeaveStatus
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error("useAttendance must be used within an AttendanceProvider");
  }
  return context;
};
