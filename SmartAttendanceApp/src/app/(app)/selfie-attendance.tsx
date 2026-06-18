import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Platform } from "react-native";
import { useAttendance } from "../../context/AttendanceContext";
import { router } from "expo-router";

type ScanPhase = "INITIALIZING" | "LOADING_MODELS" | "DETECTING_FACE" | "WAITING_FOR_BLINK" | "CAPTURING" | "DONE";

export default function SelfieAttendanceScreen() {
  const [phase, setPhase] = useState<ScanPhase>("INITIALIZING");
  const videoRef = useRef<HTMLVideoElement>(null);
  const { markAttendance, candidateId } = useAttendance();
  const streamRef = useRef<MediaStream | null>(null);
  // Hold faceapi reference after dynamic import
  const faceapiRef = useRef<any>(null);
  // Hold the detection interval so we can clear it
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load models from CDN using dynamic import (keeps Metro from bundling Node.js tfjs)
  useEffect(() => {
    if (!candidateId) {
      alert("Please login first to mark attendance.");
      router.push("/login" as any);
      return;
    }

    if (Platform.OS !== 'web') {
      // Native fallback: simple simulation
      setPhase("DETECTING_FACE");
      const t1 = setTimeout(() => setPhase("WAITING_FOR_BLINK"), 2000);
      const t2 = setTimeout(() => {
        setPhase("CAPTURING");
        handleAutoCapture();
      }, 4500);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }

    const loadModels = async () => {
      setPhase("LOADING_MODELS");
      try {
        // Dynamic import — only executed on web, not bundled for native
        const faceapi = await import('@vladmandic/face-api');
        faceapiRef.current = faceapi;
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
        startCamera();
      } catch (e) {
        console.error("Failed to load face detection models", e);
        setPhase("DETECTING_FACE");
      }
    };

    loadModels();
    return () => {
      stopCamera();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setPhase("DETECTING_FACE");
        }
      } catch (err) {
        console.error("Error accessing camera: ", err);
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const handleVideoPlay = () => {
    const faceapi = faceapiRef.current;
    if (!faceapi) return;

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current) return;
      // Use a ref-based phase check to avoid stale closure
      try {
        const detections = await faceapi.detectAllFaces(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions()
        ).withFaceLandmarks(); 

        if (detections.length > 0) {
          setPhase((currentPhase: ScanPhase) => {
            if (currentPhase === "DETECTING_FACE") return "WAITING_FOR_BLINK";
            return currentPhase;
          });

          const landmarks = detections[0].landmarks;
          const leftEye = landmarks.getLeftEye();
          const rightEye = landmarks.getRightEye();

          // Eye Aspect Ratio (EAR) calculation
          const getEAR = (eye: any[]) => {
            const vertical1 = Math.hypot(eye[1].x - eye[5].x, eye[1].y - eye[5].y);
            const vertical2 = Math.hypot(eye[2].x - eye[4].x, eye[2].y - eye[4].y);
            const horizontal = Math.hypot(eye[0].x - eye[3].x, eye[0].y - eye[3].y);
            return (vertical1 + vertical2) / (2.0 * horizontal);
          };

          const averageEAR = (getEAR(leftEye) + getEAR(rightEye)) / 2;

          // If EAR drops below 0.25, eyes are closed (blink detected)
          if (averageEAR < 0.25) {
            setPhase((currentPhase: ScanPhase) => {
              if (currentPhase === "WAITING_FOR_BLINK") {
                // Clear interval and trigger capture
                if (intervalRef.current) clearInterval(intervalRef.current);
                handleAutoCapture();
                return "CAPTURING";
              }
              return currentPhase;
            });
          }
        }
      } catch (e) {
        // silently ignore per-frame errors
      }
    }, 100);
  };

  const handleAutoCapture = async () => {
    stopCamera();
    try {
      if (!candidateId) throw new Error("No candidateId found");
      const { action, time } = await markAttendance(candidateId);
      setPhase("DONE");
      alert(`Successfully Punched ${action} at ${time}`);
      router.push("/dashboard" as any);
    } catch (e) {
      console.error("Failed to record attendance", e);
      setPhase("INITIALIZING"); 
    }
  };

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
      default:
        return <Text style={styles.statusText}>Initializing Camera...</Text>;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Selfie Attendance</Text>
      <Text style={styles.subtitle}>Look directly at the camera</Text>

      <View style={styles.cameraContainer}>
        {Platform.OS === 'web' ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            onPlay={handleVideoPlay}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <View style={styles.overlay}>
             <Text>Native Camera Simulation</Text>
          </View>
        )}
        <View style={styles.overlayAbsolute}>
          <View style={[styles.guideBox, phase === "WAITING_FOR_BLINK" && styles.guideBoxActive]} />
        </View>
      </View>

      <View style={styles.statusContainer}>
        {phase !== "DONE" && <ActivityIndicator size="small" color="#0d6efd" style={{marginRight: 10}} />}
        {renderStatus()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
    backgroundColor: "#F8F9FA",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    color: "#6c757d",
    marginBottom: 20,
  },
  cameraContainer: {
    width: "100%",
    maxWidth: 500,
    aspectRatio: 3/4,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 20,
    borderWidth: 5,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    position: 'relative',
    backgroundColor: '#000',
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlayAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
  guideBox: {
    width: 250,
    height: 300,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 20,
    borderStyle: "dashed",
  },
  guideBoxActive: {
    borderColor: "#198754", 
    borderStyle: "solid",
    borderWidth: 3,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  actionText: {
    color: "#d63384",
  }
});
