"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Phone, Volume2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
  useVoiceAssistant,
  BarVisualizer,
  VoiceAssistantControlBar,
  AgentState,
  DisconnectButton,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Track } from "livekit-client";

interface VoiceTherapistPageProps {
  onClose?: () => void;
}

export default function VoiceTherapistPage({ onClose }: VoiceTherapistPageProps) {
  const [token, setToken] = useState<string>("");
  const [url, setUrl] = useState<string>("");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/get-token");
        const data = await response.json();
        setToken(data.accessToken);
        setUrl(data.url);
      } catch (e) {
        console.error(e);
        setError("Failed to connect to voice server");
      }
    })();
  }, []);

  const onDisconnect = useCallback(() => {
    if (onClose) onClose();
  }, [onClose]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="text-center space-y-4">
          <p className="text-red-400">{error}</p>
          <Button onClick={onClose} variant="outline" className="text-white border-white/20">
            Close
          </Button>
        </div>
      </div>
    );
  }

  if (token === "") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={url}
      connect={true}
      audio={true}
      video={false}
      onDisconnected={onDisconnect}
      className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4"
    >
      <SimpleVoiceAssistant onClose={onDisconnect} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function SimpleVoiceAssistant({ onClose }: { onClose: () => void }) {
  const { state, audioTrack } = useVoiceAssistant();
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", damping: 20 }}
      className="w-full max-w-2xl"
    >
      <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 flex items-center justify-between">
          <h1 className="text-white text-2xl font-bold">AI Voice Therapist</h1>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20"
          >
            ✕
          </Button>
        </div>

        {/* Visualizer Section */}
        <div className="relative h-96 bg-gradient-to-b from-slate-800 to-slate-900 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center space-y-8">
            {/* Avatar Circle */}
            <motion.div
              animate={{
                boxShadow: state === "speaking"
                  ? [
                    "0 0 20px rgba(59, 130, 246, 0.5)",
                    "0 0 40px rgba(59, 130, 246, 0.8)",
                    "0 0 20px rgba(59, 130, 246, 0.5)",
                  ]
                  : "0 0 20px rgba(59, 130, 246, 0.3)",
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-48 h-48 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center border-4 border-white/20"
            >
              <div className="w-44 h-44 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                <Volume2 className={cn(
                  "w-20 h-20 transition-colors duration-300",
                  state === "speaking" ? "text-blue-400" : "text-slate-500"
                )} />
              </div>
            </motion.div>

            {/* Status Text */}
            <div className="text-center space-y-2">
              <p className="text-white text-lg font-semibold">Solvia</p>
              <p className="text-gray-300 text-sm capitalize">
                {state === "listening" ? "Listening..." :
                  state === "speaking" ? "Speaking..." :
                    state === "thinking" ? "Thinking..." : "Ready"}
              </p>
            </div>

            {/* Audio Visualizer */}
            <div className="h-16 w-64 flex items-center justify-center">
              <BarVisualizer
                state={state}
                barCount={7}
                trackRef={audioTrack}
                className="agent-visualizer"
                options={{ minHeight: 20, maxHeight: 60 }}
              />
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="p-8">
          <VoiceAssistantControlBar controls={{ leave: false }} />
          <div className="flex justify-center mt-6">
            <Button
              onClick={onClose}
              variant="destructive"
              className="rounded-full px-8 py-6 text-lg font-semibold shadow-lg hover:scale-105 transition-transform"
            >
              <Phone className="w-5 h-5 mr-2" />
              End Session
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}