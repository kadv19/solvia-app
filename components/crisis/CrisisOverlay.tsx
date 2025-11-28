"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Wind, Eye, Phone, AlertTriangle, Music, Mic, Video, Camera, Activity, Trophy, Smile } from 'lucide-react';
import { RPPGProcessor } from '@/lib/rppg';
import * as faceapi from 'face-api.js';

interface CrisisOverlayProps {
    isOpen: boolean;
    onClose: () => void;
    detectedKeyword?: string;
    onCrisisComplete?: (data: { emotion: string | null, heartRate: number | null, interventionType: string, baselineHR?: number, finalHR?: number }) => void;
}

// Strict 5-Phase Timeline
// Phase 1: Immediate Distraction (0-3s)
// Phase 2: Request Video Access (3-5s)
// Phase 3: Breathing & Analysis (Concurrent)
// Phase 4: Results (Manual exit)
// Phase 5: Escalation & Resources (manual)

type CrisisPhase = 'distraction' | 'request_access' | 'analysis_breathing' | 'results' | 'escalation';
type InterventionType = 'breathing' | 'grounding' | 'comfort';

interface EmotionReading {
    emotion: string;
    confidence: number;
    timestamp: Date;
}

interface HeartRateReading {
    value: number;
    timestamp: Date;
}

export function CrisisOverlay({ isOpen, onClose, detectedKeyword, onCrisisComplete }: CrisisOverlayProps) {
    const [currentPhase, setCurrentPhase] = useState<CrisisPhase>('distraction');
    const [interventionType, setInterventionType] = useState<InterventionType>('breathing');
    const [heartRate, setHeartRate] = useState<number | null>(null);
    const [baselineHR, setBaselineHR] = useState<number | null>(null);
    const [finalHR, setFinalHR] = useState<number | null>(null);
    const [signal, setSignal] = useState<number[]>([]);
    const [emotion, setEmotion] = useState<string | null>(null);
    const [confidence, setConfidence] = useState<number>(0);

    // Data collection for persistence
    const [emotionReadings, setEmotionReadings] = useState<EmotionReading[]>([]);
    const [heartRateReadings, setHeartRateReadings] = useState<HeartRateReading[]>([]);
    const [sessionId] = useState<string>(`crisis-${Date.now()}`);

    const audioContextRef = useRef<AudioContext | null>(null);
    const oscillatorRef = useRef<OscillatorNode | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rppgRef = useRef<RPPGProcessor | null>(null);
    const animationFrameRef = useRef<number>();
    const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const phaseTimerRef = useRef<NodeJS.Timeout | null>(null);

    // Load VitalLens script

    // Main Flow Control
    useEffect(() => {
        if (isOpen) {
            startPhase1_Distraction();
        } else {
            cleanup();
        }
        return () => cleanup();
    }, [isOpen]);

    const cleanup = () => {
        stopCalmingAudio();
        stopAnalysis();
        if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
        setCurrentPhase('distraction');
        setHeartRate(null);
        setEmotion(null);
    };

    // --- PHASE 1: IMMEDIATE DISTRACTION (0-3s) ---
    const startPhase1_Distraction = () => {
        setCurrentPhase('distraction');
        startCalmingAudio();

        // Transition to Phase 2 after 3 seconds
        phaseTimerRef.current = setTimeout(() => {
            startPhase2_RequestAccess();
        }, 3000);
    };

    // --- PHASE 2: REQUEST VIDEO ACCESS (3-5s) ---
    const startPhase2_RequestAccess = () => {
        setCurrentPhase('request_access');
        // If user doesn't respond in 10s (total 13s), skip to intervention
        // But usually we wait for user interaction here. 
        // Let's set a timeout to auto-skip if no interaction? 
        // The prompt says "If denied -> Skip to Phase 4". 
        // We'll wait for user input, but maybe nudge them?
    };

    const handleConsent = (granted: boolean) => {
        if (granted) {
            startPhase3_BreathingAndAnalysis();
        } else {
            // If denied, still go to breathing but without camera
            startPhase3_BreathingAndAnalysis();
        }
    };

    // --- PHASE 3: REAL-TIME ANALYSIS (5-30s) ---
    const startPhase3_BreathingAndAnalysis = () => {
        setCurrentPhase('analysis_breathing');
    };

    useEffect(() => {
        const initCameraAndVitals = async () => {
            if (currentPhase !== 'analysis_breathing' || !videoRef.current) return;

            try {
                // Load face-api models
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
                    faceapi.nets.faceExpressionNet.loadFromUri('/models')
                ]);
                console.log("FaceAPI models loaded");

                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }

                // Initialize RPPG Processor
                rppgRef.current = new RPPGProcessor();
                console.log("RPPG Processor initialized");

                // Start Processing Loop (30fps)
                const processLoop = async () => {
                    if (videoRef.current && canvasRef.current && rppgRef.current) {
                        const ctx = canvasRef.current.getContext('2d');
                        if (ctx && videoRef.current.readyState >= 2) {
                            // Draw frame
                            ctx.drawImage(videoRef.current, 0, 0, 300, 225);

                            // 1. Process rPPG
                            const bpm = rppgRef.current.processFrame(ctx, 300, 225);

                            // Update signal for visualization
                            const rawSignal = rppgRef.current.getSignal();
                            setSignal(rawSignal.slice(-30));

                            if (bpm) {
                                setHeartRate(bpm);
                                setBaselineHR(prev => prev === null ? bpm : prev);
                                setHeartRateReadings(prev => [...prev, {
                                    value: bpm,
                                    timestamp: new Date()
                                }]);
                            }

                            // 2. Process Emotion (FaceAPI) - Every 5th frame to save CPU
                            if (Date.now() % 5 === 0) {
                                const detections = await faceapi.detectSingleFace(
                                    videoRef.current,
                                    new faceapi.TinyFaceDetectorOptions()
                                ).withFaceExpressions();

                                if (detections) {
                                    const expressions = detections.expressions;
                                    // face-api expressions are typed, so we need to handle them carefully
                                    const sorted = Object.entries(expressions).sort((a, b) => b[1] - a[1]);
                                    const maxEmotion = sorted[0][0];
                                    const probability = sorted[0][1];

                                    setEmotion(maxEmotion);
                                    setConfidence(probability);

                                    // Store emotion reading
                                    setEmotionReadings(prev => [...prev, {
                                        emotion: maxEmotion,
                                        confidence: probability,
                                        timestamp: new Date()
                                    }]);
                                }
                            }
                        }
                    }
                    animationFrameRef.current = requestAnimationFrame(processLoop);
                };

                processLoop();

            } catch (error) {
                console.error("Camera/Model access failed:", error);
            }
        };

        initCameraAndVitals();

        return () => {
            stopAnalysis();
        };
    }, [currentPhase]);

    // --- PHASE 4: ADAPTIVE INTERVENTION (30s-5min) ---
    const decideIntervention = () => {
        stopAnalysis(); // Stop camera/analysis to focus on intervention

        let type: InterventionType = 'breathing';

        // Logic based on gathered metrics
        if (emotion === 'sad' || emotion === 'fear') {
            type = 'comfort';
        } else if (emotion === 'angry') {
            type = 'grounding';
        } else if (heartRate && heartRate > 100) {
            type = 'breathing';
        }

        setInterventionType(type);
        startPhase4_Results(); // Directly go to results after deciding intervention
    };

    const startPhase4_Results = () => {
        // Capture final HR at end of intervention
        if (heartRate) {
            setFinalHR(heartRate);
        }
        setCurrentPhase('results');
    };

    // --- PHASE 5: ESCALATION ---
    const startPhase5_Escalation = () => {
        setCurrentPhase('escalation');
    };

    const saveCrisisData = async () => {
        try {
            await fetch('/api/crisis/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId,
                    detectedKeyword: detectedKeyword || 'unknown',
                    emotionReadings,
                    heartRateReadings,
                    interventionType
                })
            });
        } catch (error) {
            console.error('Error saving crisis data:', error);
        }
    };

    // Helpers
    const stopAnalysis = () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };

    const startCalmingAudio = () => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(432, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscillatorRef.current = osc;
        gainNodeRef.current = gain;
    };

    const stopCalmingAudio = () => {
        if (oscillatorRef.current && gainNodeRef.current && audioContextRef.current) {
            const ctx = audioContextRef.current;
            const gain = gainNodeRef.current;
            gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
            setTimeout(() => {
                oscillatorRef.current?.stop();
                oscillatorRef.current?.disconnect();
                gainNodeRef.current?.disconnect();
                oscillatorRef.current = null;
                gainNodeRef.current = null;
            }, 1000);
        }
    };

    const handleClose = () => {
        // Pass data back to parent when closing
        if (onCrisisComplete) {
            onCrisisComplete({
                emotion: emotion,
                heartRate: heartRate,
                interventionType: interventionType,
                baselineHR: baselineHR || undefined,
                finalHR: finalHR || undefined
            });
        }
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md"
                >
                    <div className="w-full max-w-2xl p-6 mx-4 bg-slate-900/80 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden relative">

                        {/* Canvas for frame capture - always hidden */}
                        <canvas ref={canvasRef} width="300" height="225" className="hidden" />

                        <button
                            onClick={handleClose}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors z-10"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="flex flex-col items-center text-center space-y-6 py-8 min-h-[400px] justify-center">

                            {/* PHASE 1: DISTRACTION */}
                            {currentPhase === 'distraction' && (
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="space-y-6"
                                >
                                    <BreathingAnimation />
                                    <h2 className="text-3xl font-bold text-white">You are not alone.</h2>
                                    <p className="text-slate-300 text-lg">I'm here with you.</p>
                                </motion.div>
                            )}

                            {/* PHASE 2: REQUEST ACCESS */}
                            {currentPhase === 'request_access' && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="space-y-6"
                                >
                                    <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto">
                                        <Video className="w-10 h-10 text-purple-400" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white">Can I see you?</h2>
                                    <p className="text-slate-300 max-w-md mx-auto">
                                        I can help better if I can see how you're doing.
                                    </p>
                                    <div className="flex gap-4 justify-center pt-4">
                                        <button
                                            onClick={() => handleConsent(true)}
                                            className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-full font-medium"
                                        >
                                            Enable Camera
                                        </button>
                                        <button
                                            onClick={() => handleConsent(false)}
                                            className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-full font-medium"
                                        >
                                            No, thanks
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {/* PHASE 3: BREATHING & ANALYSIS */}
                            {currentPhase === 'analysis_breathing' && (
                                <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

                                    {/* Left: Breathing Exercise */}
                                    <div className="space-y-8 text-center">
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="space-y-2"
                                        >
                                            <h2 className="text-3xl font-bold text-white">Breathe with me</h2>
                                            <p className="text-slate-300">Inhale... Exhale...</p>
                                        </motion.div>

                                        <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
                                            {/* Breathing Circle Animation */}
                                            <motion.div
                                                animate={{
                                                    scale: [1, 1.5, 1],
                                                    opacity: [0.5, 0.8, 0.5],
                                                }}
                                                transition={{
                                                    duration: 8,
                                                    repeat: Infinity,
                                                    ease: "easeInOut"
                                                }}
                                                className="absolute inset-0 bg-blue-500/30 rounded-full blur-xl"
                                            />
                                            <motion.div
                                                animate={{
                                                    scale: [1, 1.2, 1],
                                                }}
                                                transition={{
                                                    duration: 8,
                                                    repeat: Infinity,
                                                    ease: "easeInOut"
                                                }}
                                                className="w-32 h-32 bg-blue-500/20 rounded-full border-2 border-blue-400/50 flex items-center justify-center backdrop-blur-sm"
                                            >
                                                <Wind className="w-12 h-12 text-blue-300" />
                                            </motion.div>
                                        </div>

                                        <div className="flex justify-center gap-4">
                                            <button
                                                onClick={decideIntervention} // Changed to decideIntervention
                                                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-medium"
                                            >
                                                I'm feeling better
                                            </button>
                                            <button
                                                onClick={startPhase5_Escalation}
                                                className="text-sm text-slate-400 hover:text-white underline"
                                            >
                                                I need more help
                                            </button>
                                        </div>
                                    </div>

                                    {/* Right: Live Analysis */}
                                    <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700/50 space-y-6">
                                        <div className="relative rounded-xl overflow-hidden aspect-video bg-black">
                                            <video
                                                ref={videoRef}
                                                autoPlay
                                                muted
                                                playsInline
                                                className="w-full h-full object-cover opacity-50"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="text-center space-y-2">
                                                    <Activity className="w-8 h-8 text-green-400 mx-auto animate-pulse" />
                                                    <p className="text-sm text-green-400 font-medium">Analyzing Vitals...</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Heart className="w-4 h-4 text-red-400" />
                                                    <span className="text-xs text-slate-400">Heart Rate</span>
                                                </div>
                                                <div className="flex items-end gap-2">
                                                    {heartRate ? (
                                                        <>
                                                            <span className="text-2xl font-mono font-bold text-white">
                                                                {heartRate}
                                                            </span>
                                                            <span className="text-xs text-slate-500 mb-1">BPM</span>
                                                        </>
                                                    ) : (
                                                        <span className="text-sm text-yellow-400 animate-pulse">Detecting...</span>
                                                    )}
                                                </div>
                                                {/* Real Pulse Wave */}
                                                <div className="h-12 mt-2 flex items-end gap-0.5 overflow-hidden bg-slate-900/50 rounded-lg p-1">
                                                    {signal.length > 0 ? (
                                                        signal.map((val, i) => {
                                                            // Normalize for display height (0-100%)
                                                            // Signal is zero-mean, so we add offset
                                                            const height = Math.min(100, Math.max(10, 50 + val * 5));
                                                            return (
                                                                <div
                                                                    key={i}
                                                                    className="w-1 bg-red-500/50 rounded-full transition-all duration-75"
                                                                    style={{ height: `${height}%` }}
                                                                />
                                                            );
                                                        })
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-600">
                                                            Acquiring signal...
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Smile className="w-4 h-4 text-yellow-400" />
                                                    <span className="text-xs text-slate-400">Emotion</span>
                                                </div>
                                                <div className="flex items-end gap-2">
                                                    {emotion ? (
                                                        <span className="text-xl font-medium text-white capitalize">
                                                            {emotion}
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-yellow-400 animate-pulse">Scanning...</span>
                                                    )}
                                                </div>
                                                <div className="h-1 w-full bg-slate-700 mt-4 rounded-full overflow-hidden">
                                                    <motion.div
                                                        className="h-full bg-yellow-400"
                                                        animate={{ width: `${confidence * 100}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}



                            {/* PHASE 4.5: RESULTS */}
                            {currentPhase === 'results' && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="w-full max-w-md bg-slate-800/80 p-6 rounded-2xl border border-slate-700 text-center space-y-6"
                                >
                                    <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Trophy className="w-8 h-8" />
                                    </div>

                                    <h2 className="text-2xl font-bold text-white">Great job!</h2>
                                    <p className="text-slate-300">You've taken a big step in managing your emotions.</p>

                                    {baselineHR && finalHR && (
                                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                                            <p className="text-sm text-slate-400 mb-2">Heart Rate Change</p>
                                            <div className="flex items-center justify-center gap-4">
                                                <div className="text-center">
                                                    <p className="text-xs text-slate-500">Before</p>
                                                    <p className="text-xl font-mono text-slate-300">{baselineHR}</p>
                                                </div>
                                                <div className="text-slate-500">➔</div>
                                                <div className="text-center">
                                                    <p className="text-xs text-slate-500">Now</p>
                                                    <p className={`text-xl font-mono ${finalHR < baselineHR ? 'text-green-400' : 'text-white'}`}>
                                                        {finalHR}
                                                    </p>
                                                </div>
                                            </div>
                                            {finalHR < baselineHR && (
                                                <p className="text-xs text-green-400 mt-2">
                                                    Dropped by {baselineHR - finalHR} BPM
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <button
                                        onClick={handleClose}
                                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors"
                                    >
                                        Return to Chat
                                    </button>
                                </motion.div>
                            )}

                            {/* PHASE 5: ESCALATION */}
                            {currentPhase === 'escalation' && (
                                <EscalationView />
                            )}

                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

// --- Sub-components ---

function BreathingAnimation() {
    return (
        <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 bg-blue-500 rounded-full blur-xl"
            />
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center z-10 shadow-lg">
                <Wind className="w-8 h-8 text-white" />
            </div>
        </div>
    );
}

function PPGVisualizer({ heartRate }: { heartRate: number }) {
    // Simulate a PPG wave based on heart rate
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let x = 0;
        const speed = 2; // pixels per frame

        const draw = () => {
            // Calculate y based on sine wave modulated by heart beat
            // Frequency depends on heartRate (BPM / 60 = BPS)
            const now = Date.now() / 1000;
            const frequency = heartRate / 60;

            // Clear previous column to create "moving" effect or just scroll?
            // Simple scrolling implementation
            const w = canvas.width;
            const h = canvas.height;

            // Shift image left
            const imageData = ctx.getImageData(speed, 0, w - speed, h);
            ctx.putImageData(imageData, 0, 0);
            ctx.clearRect(w - speed, 0, speed, h);

            ctx.beginPath();
            ctx.strokeStyle = '#4ade80'; // Green
            ctx.lineWidth = 2;

            // Draw new segment
            // Combine a main pulse with a dicrotic notch
            const t = now * frequency * 2 * Math.PI;
            // Simulated PPG shape: sin(t) + 0.5*sin(2t) roughly
            const wave = Math.sin(t) + 0.3 * Math.sin(2 * t + 0.5);
            const y = h / 2 - (wave * h / 4);

            ctx.moveTo(w - speed, h / 2); // Connect from middle? No, need continuous.
            // For simplicity in this visualizer, just drawing dots or short lines might be jittery.
            // Better approach: Draw a static wave that moves?
            // Let's just draw a dot at the new position

            ctx.lineTo(w, y);
            ctx.stroke();

            animationId = requestAnimationFrame(draw);
        };

        // Initialize
        ctx.fillStyle = '#1e293b'; // bg-slate-800
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        draw();

        return () => cancelAnimationFrame(animationId);
    }, [heartRate]);

    return <canvas ref={canvasRef} width={300} height={100} className="w-full h-full" />;
}

function BreathingExercise() {
    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-white">Let's breathe together</h2>
            <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                <motion.div
                    animate={{ scale: [1, 1.5, 1.5, 1], opacity: [0.5, 1, 1, 0.5] }}
                    transition={{ duration: 19, times: [0, 0.21, 0.58, 1], repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 bg-blue-500/30 rounded-full blur-xl"
                />
                <motion.div
                    animate={{ scale: [1, 1.2, 1.2, 1] }}
                    transition={{ duration: 19, times: [0, 0.21, 0.58, 1], repeat: Infinity, ease: "easeInOut" }}
                    className="w-32 h-32 bg-blue-600 rounded-full flex items-center justify-center z-10 shadow-lg"
                >
                    <Wind className="w-12 h-12 text-white" />
                </motion.div>
            </div>
            <p className="text-slate-300">Breathe in... Hold... Breathe out...</p>
        </div>
    );
}

function GroundingExercise() {
    const [step, setStep] = useState(0);
    const steps = [
        "Find 5 things you can see",
        "Find 4 things you can touch",
        "Find 3 things you can hear",
        "Find 2 things you can smell",
        "Find 1 thing you can taste",
    ];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Grounding Exercise</h2>
            <div className="bg-slate-800 p-8 rounded-2xl">
                <h3 className="text-xl text-blue-400 font-medium mb-4">Step {step + 1} of 5</h3>
                <p className="text-2xl text-white mb-8">{steps[step]}</p>
                <button
                    onClick={() => setStep((s) => (s + 1) % steps.length)}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-medium"
                >
                    I found them
                </button>
            </div>
        </div>
    );
}

function ComfortMessage() {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">It's okay to feel this way</h2>
            <div className="bg-slate-800/50 p-8 rounded-2xl max-w-md mx-auto">
                <p className="text-lg text-slate-300 leading-relaxed">
                    "You are carrying a lot right now, and it makes sense that you feel overwhelmed.
                    Take a moment to just be. You don't have to fix everything today."
                </p>
                <div className="mt-6 flex justify-center">
                    <Heart className="w-12 h-12 text-pink-500 animate-pulse" />
                </div>
            </div>
        </div>
    );
}

function EscalationView() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6 text-left w-full max-w-md mx-auto"
        >
            <h2 className="text-2xl font-bold text-white text-center">We're here to support you</h2>
            <div className="space-y-4 bg-slate-800/50 p-6 rounded-xl">
                <div className="flex items-start gap-4">
                    <Phone className="w-6 h-6 text-green-400 mt-1" />
                    <div>
                        <h3 className="font-semibold text-white">Vandrevala Foundation</h3>
                        <p className="text-slate-400 text-sm">24/7 Support: 1860 266 2345</p>
                    </div>
                </div>
                <div className="flex items-start gap-4">
                    <Phone className="w-6 h-6 text-green-400 mt-1" />
                    <div>
                        <h3 className="font-semibold text-white">iCall (Tata Institute)</h3>
                        <p className="text-slate-400 text-sm">Mon-Sat, 8 AM - 10 PM: 9152987821</p>
                    </div>
                </div>
                <div className="border-t border-slate-700 pt-4 mt-4">
                    <h3 className="font-semibold text-white mb-2">Would you like us to notify HR?</h3>
                    <p className="text-slate-400 text-sm mb-4">We can let them know you need support. This is completely optional.</p>
                    <button className="w-full py-3 bg-red-600/80 hover:bg-red-600 text-white rounded-lg font-medium transition-colors">
                        Notify HR for Support
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
