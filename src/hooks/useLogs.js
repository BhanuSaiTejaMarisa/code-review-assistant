import { useState, useEffect, useRef, useCallback } from "react";
import { ts } from "../utils";

export function useLogs() {
  const [logs, setLogs] = useState([{ level: "info", msg: "CodeReviewAssistant initialised", time: ts() }]);
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const addLog = useCallback((level, msg) => {
    setLogs(prev => [...prev.slice(-499), { level, msg, time: ts() }]);
  }, []);

  return { logs, setLogs, addLog, logEndRef };
}
