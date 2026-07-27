import React from "react";
import { Redirect } from "expo-router";
import { useAttendance } from "../context/AttendanceContext";

export default function Index() {
  const { candidateId } = useAttendance();

  if (candidateId) {
    return <Redirect href="/dashboard" />;
  }

  return <Redirect href="/login" />;
}