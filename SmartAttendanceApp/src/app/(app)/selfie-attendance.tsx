import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Platform, TouchableOpacity, ScrollView } from "react-native";
import { useAttendance } from "../../context/AttendanceContext";
import { router } from "expo-router";

type ScanPhase = "INITIALIZING" | "LOADING_MODELS" | "DETECTING_FACE" | "WAITING_FOR_BLINK" | "CAPTURING" | "DONE" | "ERROR";

export default function SelfieAttendanceScreen() {
  const [phase, setPhase] = useState<ScanPhase>("INITIALIZING");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [locationStr, setLocationStr] = useState<string>("26.73156, 83.42120");
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const { markAttendance, candidateId, logout, records } = useAttendance();
  const streamRef = useRef<MediaStream | null>(null);
  const faceapiRef = useRef<any>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load browser location coordinates if available
  useEffect(() => {
    if (!candidateId) {
      alert("Please login first to mark attendance.");
      router.push("/login" as any);
      return;
    }

    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationStr(`${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`);
        },
        (error) => {
          console.log("Using default mockup coordinates: ", error.message);
        }
      );
    }
  }, [candidateId]);

  const handleStartFaceRecognition = async () => {
    setIsCameraActive(true);
    setPhase("INITIALIZING");
    setErrorMessage(null);

    if (Platform.OS !== 'web') {
      // Native simulation fallback
      setPhase("DETECTING_FACE");
      const t1 = setTimeout(() => setPhase("WAITING_FOR_BLINK"), 1500);
      const t2 = setTimeout(() => {
        setPhase("CAPTURING");
        handleAutoCapture();
      }, 3500);
      return;
    }

    setPhase("LOADING_MODELS");
    try {
      const faceapi = await import('@vladmandic/face-api');
      faceapiRef.current = faceapi;
      const MODEL_URL = '/models/';
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      ]);
      await startCamera();
    } catch (e: any) {
      console.error("Failed to load face detection models:", e);
      setErrorMessage("Failed to load ML models: " + e.message);
      setPhase("ERROR");
    }
  };

  const startCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 }
          } 
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch (playErr) {
            console.warn("Video auto-play failed: ", playErr);
          }
          setPhase("DETECTING_FACE");
        }
      } catch (err: any) {
        console.error("Error accessing camera: ", err);
        setErrorMessage("Camera access failed: " + err.message + ". Please ensure camera permissions are granted.");
        setPhase("ERROR");
      }
    } else {
      setErrorMessage("Camera is not supported on this browser.");
      setPhase("ERROR");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleVideoPlay = () => {
    const faceapi = faceapiRef.current;
    if (!faceapi) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const detect = async () => {
      if (!videoRef.current || !streamRef.current) return;
      if (
        videoRef.current.paused || 
        videoRef.current.ended || 
        videoRef.current.readyState < 2 || 
        videoRef.current.videoWidth === 0
      ) {
        if (streamRef.current) {
          timeoutRef.current = setTimeout(detect, 100);
        }
        return;
      }

      let isBlinking = false;
      try {
        const detections = await faceapi.detectAllFaces(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.3 })
        ).withFaceLandmarks(); 

        if (detections.length > 0) {
          setPhase((currentPhase: ScanPhase) => {
            if (currentPhase === "DETECTING_FACE") return "WAITING_FOR_BLINK";
            return currentPhase;
          });

          const landmarks = detections[0].landmarks;
          const leftEye = landmarks.getLeftEye();
          const rightEye = landmarks.getRightEye();

          const getEAR = (eye: any[]) => {
            const vertical1 = Math.hypot(eye[1].x - eye[5].x, eye[1].y - eye[5].y);
            const vertical2 = Math.hypot(eye[2].x - eye[4].x, eye[2].y - eye[4].y);
            const horizontal = Math.hypot(eye[0].x - eye[3].x, eye[0].y - eye[3].y);
            return (vertical1 + vertical2) / (2.0 * horizontal);
          };

          const averageEAR = (getEAR(leftEye) + getEAR(rightEye)) / 2;

          if (averageEAR < 0.30) {
            isBlinking = true;
            setPhase((currentPhase: ScanPhase) => {
              if (currentPhase === "WAITING_FOR_BLINK") {
                if (timeoutRef.current) clearTimeout(timeoutRef.current);
                handleAutoCapture();
                return "CAPTURING";
              }
              return currentPhase;
            });
          }
        }
      } catch (e) {
        console.error("Frame processing error:", e);
      }
      
      if (!isBlinking && streamRef.current) {
        timeoutRef.current = setTimeout(detect, 100);
      }
    };
    
    detect();
  };

  const handleAutoCapture = async () => {
    stopCamera();
    try {
      if (!candidateId) throw new Error("No candidateId");
      const { action, time } = await markAttendance(candidateId);
      setPhase("DONE");
      alert(`Successfully Punched ${action} at ${time}`);
      setIsCameraActive(false);
      router.push("/dashboard" as any);
    } catch (e: any) {
      console.error("Failed to record attendance", e);
      setErrorMessage("Failed to submit attendance: " + e.message);
      setPhase("ERROR"); 
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const renderStatus = () => {
    switch (phase) {
      case "LOADING_MODELS":
        return <Text style={styles.statusText}>🧠 Loading ML Models...</Text>;
      case "DETECTING_FACE":
        return <Text style={styles.statusText}>🔍 Detecting Face...</Text>;
      case "WAITING_FOR_BLINK":
        return <Text style={[styles.statusText, styles.actionText]}>👀 Please BLINK to capture...</Text>;
      case "CAPTURING":
        return <Text style={styles.statusText}>📸 Verifying & Capturing...</Text>;
      case "DONE":
        return <Text style={styles.statusText}>✅ Success!</Text>;
      case "ERROR":
        return <Text style={[styles.statusText, { color: '#dc3545' }]}>⚠️ Error: {errorMessage}</Text>;
      default:
        return <Text style={styles.statusText}>Initializing Camera...</Text>;
    }
  };

  // Extract recent logs for display
  const userRecords = records.filter(r => r.candidateId === candidateId).slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🤳 Selfie Attendance</Text>
        <TouchableOpacity 
          style={styles.logoutBtn} 
          onPress={() => {
            logout();
            router.replace("/" as any);
          }}
        >
          <Text style={styles.logoutBtnText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Mark Attendance Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mark Your Attendance</Text>
        <Text style={styles.cardSubtitle}>
          Please look directly at the camera with good lighting. Blink to verify.
        </Text>

        {!isCameraActive ? (
          <TouchableOpacity style={styles.startBtn} onPress={handleStartFaceRecognition}>
            <Text style={styles.startBtnText}>Start Face Recognition</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.cameraWrapper}>
            <View style={styles.cameraContainer}>
              {Platform.OS === 'web' ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onPlay={handleVideoPlay}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <View style={styles.nativeSimOverlay}>
                   <Text style={{color: '#fff', fontWeight: 'bold'}}>Native Camera Simulation</Text>
                </View>
              )}
              <View style={styles.overlayAbsolute}>
                <View style={[styles.guideBox, phase === "WAITING_FOR_BLINK" && styles.guideBoxActive]} />
              </View>
            </View>

            <View style={styles.statusContainer}>
              {phase !== "DONE" && phase !== "ERROR" && <ActivityIndicator size="small" color="#2563eb" style={{marginRight: 10}} />}
              {renderStatus()}
            </View>
            
            {phase === "ERROR" && (
              <TouchableOpacity style={styles.retryBtn} onPress={handleStartFaceRecognition}>
                <Text style={styles.retryBtnText}>Try Again</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <Text style={styles.locationText}>
          Location: <Text style={styles.locationVal}>{locationStr}</Text>
        </Text>
      </View>

      {/* Recent Attendance Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Attendance</Text>
        <View style={styles.logList}>
          {userRecords.length > 0 ? (
            userRecords.map((item, idx) => (
              <View key={idx} style={styles.logRow}>
                <Text style={styles.logTime}>
                  {item.date === new Date().toISOString().split('T')[0] ? "Today" : item.date} at {item.inTime}
                </Text>
                <Text style={styles.logStatus}>✓ Success</Text>
              </View>
            ))
          ) : (
            <>
              <View style={styles.logRow}>
                <Text style={styles.logTime}>Today at 9:05 AM</Text>
                <Text style={styles.logStatus}>✓ Success</Text>
              </View>
              <View style={styles.logRow}>
                <Text style={styles.logTime}>Yesterday at 8:58 AM</Text>
                <Text style={styles.logStatus}>✓ Success</Text>
              </View>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff", // Pure white/light grey background like the screenshot
  },
  contentContainer: {
    paddingHorizontal: 40,
    paddingVertical: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1e293b",
    letterSpacing: -0.5,
  },
  logoutBtn: {
    backgroundColor: "#ef4444",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  logoutBtnText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 28,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 10,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
    marginBottom: 20,
  },
  startBtn: {
    backgroundColor: "#1d9bf0", // Twitter-like sky blue matching screenshot
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 20,
  },
  startBtnText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  cameraWrapper: {
    width: "100%",
    maxWidth: 500,
    marginBottom: 20,
  },
  cameraContainer: {
    width: "100%",
    aspectRatio: 4/3,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000000",
    position: "relative",
  },
  nativeSimOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlayAbsolute: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
  guideBox: {
    width: 220,
    height: 220,
    borderRadius: 110, // Circular profile frame like most webcams
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.6)",
    borderStyle: "dashed",
  },
  guideBoxActive: {
    borderColor: "#10b981",
    borderStyle: "solid",
    borderWidth: 3,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  actionText: {
    color: "#ef4444",
  },
  retryBtn: {
    backgroundColor: "#e2e8f0",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  retryBtnText: {
    color: "#0f172a",
    fontWeight: "600",
    fontSize: 13,
  },
  locationText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "600",
  },
  locationVal: {
    color: "#0f172a",
  },
  logList: {
    marginTop: 8,
    gap: 16,
  },
  logRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  logTime: {
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  logStatus: {
    fontSize: 14,
    color: "#16a34a", // Vibrant green ✓ Success
    fontWeight: "700",
  },
});
