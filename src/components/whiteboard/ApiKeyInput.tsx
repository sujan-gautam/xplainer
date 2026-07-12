"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, X, Check, Loader2, Eye, EyeOff, Sparkles } from "lucide-react";

interface ApiKeyInputProps {
  onApiKeyChange: (key: string) => void;
}

const STORAGE_KEY = "gemini-api-key";

export function ApiKeyInput({ onApiKeyChange }: ApiKeyInputProps) {
  const [showInput, setShowInput] = useState(false);
  const [key, setKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Load saved key from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setKey(saved);
      onApiKeyChange(saved);
      setSaved(true);
    }
  }, [onApiKeyChange]);

  const handleSave = () => {
    if (!key.trim()) return;
    localStorage.setItem(STORAGE_KEY, key.trim());
    onApiKeyChange(key.trim());
    setSaved(true);
    setShowInput(false);
    setTestResult(null);
  };

  const handleRemove = () => {
    localStorage.removeItem(STORAGE_KEY);
    setKey("");
    onApiKeyChange("");
    setSaved(false);
    setTestResult(null);
    setShowInput(false);
  };

  const handleTest = async () => {
    if (!key.trim()) return;
    setTesting(true);
    setTestResult(null);
    setErrorMsg("");

    try {
      const resp = await fetch("/api/explain-gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: "test",
          apiKey: key.trim(),
          readingLevel: "simple",
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.ok) {
        setTestResult("success");
      } else {
        setTestResult("error");
        const errDetail = data.detail || "";
        if (errDetail.includes("location is not supported") || errDetail.includes("not available in your current location")) {
          setErrorMsg("Gemini API is not available in your region. The app will use the default AI engine instead.");
        } else if (errDetail.includes("API_KEY_INVALID") || errDetail.includes("API key not valid")) {
          setErrorMsg("Invalid API key. Please check it.");
        } else {
          setErrorMsg(data.error || "Test failed");
        }
      }
    } catch (err) {
      setTestResult("error");
      setErrorMsg("Network error — couldn't reach the API");
    } finally {
      setTesting(false);
    }
  };

  if (saved && !showInput) {
    return (
      <div className="flex items-center gap-2">
        <div
          className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md"
          style={{
            background: "#D1FAE5",
            border: "1px solid #6EE7B7",
            color: "#065F46",
          }}
        >
          <Check className="h-3 w-3" />
          <span className="font-medium">Gemini API Connected</span>
        </div>
        <button
          onClick={() => setShowInput(true)}
          className="text-xs px-2 py-1 rounded transition-colors"
          style={{ color: "#6B7280" }}
        >
          Edit
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {!showInput ? (
        <button
          onClick={() => setShowInput(true)}
          className="w-full flex items-center justify-between text-xs px-3 py-2 rounded-md transition-colors"
          style={{
            background: "#FFFFFF",
            border: "1px solid #E5E7EB",
            color: "#6B7280",
          }}
        >
          <span className="flex items-center gap-1.5">
            <Key className="h-3.5 w-3.5" />
            Use your own Gemini API key (free)
          </span>
          <Sparkles className="h-3 w-3" style={{ color: "#D1D5DB" }} />
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="rounded-md p-3 space-y-2"
          style={{ background: "#FFFFFF", border: "1px solid #E5E7EB" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold" style={{ color: "#1F2937" }}>
              Gemini API Key
            </span>
            <button onClick={() => setShowInput(false)} className="p-0.5 rounded">
              <X className="h-3.5 w-3.5" style={{ color: "#9CA3AF" }} />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <input
                type={showKey ? "text" : "password"}
                value={key}
                onChange={(e) => {
                  setKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder="AIza..."
                className="w-full text-xs px-2.5 py-1.5 pr-7 rounded border focus:outline-none focus:ring-1"
                style={{
                  border: "1px solid #E5E7EB",
                  color: "#1F2937",
                  fontFamily: "monospace",
                }}
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2"
                style={{ color: "#9CA3AF" }}
              >
                {showKey ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </button>
            </div>
          </div>

          {/* Test result */}
          <AnimatePresence>
            {testResult === "success" && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-[11px] flex items-center gap-1"
                style={{ color: "#065F46" }}
              >
                <Check className="h-3 w-3" /> API key works! Ready to generate.
              </motion.div>
            )}
            {testResult === "error" && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-[11px] flex items-center gap-1"
                style={{ color: "#DC2626" }}
              >
                <X className="h-3 w-3" /> {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleTest}
              disabled={!key.trim() || testing}
              className="text-xs px-2.5 py-1 rounded font-medium transition-colors disabled:opacity-40"
              style={{ background: "#F3F4F6", color: "#1F2937", border: "1px solid #E5E7EB" }}
            >
              {testing ? <Loader2 className="h-3 w-3 animate-spin" /> : "Test"}
            </button>
            <button
              onClick={handleSave}
              disabled={!key.trim()}
              className="text-xs px-3 py-1 rounded font-medium text-white transition-colors disabled:opacity-40"
              style={{ background: "#10B981" }}
            >
              Save
            </button>
            {saved && (
              <button
                onClick={handleRemove}
                className="text-xs px-2 py-1 rounded transition-colors"
                style={{ color: "#DC2626" }}
              >
                Remove
              </button>
            )}
          </div>

          <p className="text-[10px]" style={{ color: "#9CA3AF" }}>
            Get a free API key at{" "}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: "#3B82F6" }}
            >
              Google AI Studio
            </a>
            . Your key is stored locally in your browser only.
          </p>
        </motion.div>
      )}
    </div>
  );
}
