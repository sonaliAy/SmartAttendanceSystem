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

interface AttendanceContextType {
  records: AttendanceRecord[];
  markAttendance: (candidateId: string) => Promise<{ action: 'IN' | 'OUT', time: string }>;
  totalPresents: number;
  refreshData: () => Promise<void>;
  candidateId: string | null;
  login: (email: string) => void;
  logout: () => void;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:3000';

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [candidateId, setCandidateId] = useState<string | null>(null);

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

  return (
    <AttendanceContext.Provider value={{ records, markAttendance, totalPresents, refreshData, candidateId, login, logout }}>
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
