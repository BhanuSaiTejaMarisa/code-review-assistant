import { useState, useEffect, useRef, useCallback } from "react";

export function useVoice({ addLog, onCommand }) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceCmd, setVoiceCmd] = useState("");
  const recRef = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { addLog("warn", "Speech recognition unavailable in this browser"); return; }
    const rec = new SR();
    rec.continuous = false; rec.interimResults = true; rec.lang = "en-US";
    rec.onresult = e => setVoiceCmd(Array.from(e.results).map(r => r[0].transcript).join(" "));
    rec.onend = () => setListening(false);
    rec.onerror = e => { addLog("error", `Voice: ${e.error}`); setListening(false); };
    recRef.current = rec;
  }, [addLog]);

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }, []);

  const toggleListen = () => {
    if (!recRef.current) return;
    if (listening) { recRef.current.stop(); return; }
    setVoiceCmd(""); recRef.current.start(); setListening(true);
    addLog("voice", "Listening for voice command…");
  };

  // Process voice command
  useEffect(() => {
    if (!voiceCmd || listening) return;
    addLog("voice", `Command: "${voiceCmd}"`);
    onCommand(voiceCmd, speak);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceCmd, listening]);

  return { listening, speaking, voiceCmd, speak, toggleListen };
}
