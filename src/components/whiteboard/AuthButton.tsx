"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut } from "lucide-react";

export function AuthButton({ compact = false }: { compact?: boolean }) {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  if (status === "loading") {
    return (
      <div className="w-10 h-10 rounded-full animate-pulse bg-zinc-800" />
    );
  }

  const handleSimulatedLogin = async () => {
    setLoading(true);
    setShowModal(false);
    try {
      await signIn("google-simulated", {
        name: "Shree AI User",
        email: "user@shree.ai",
        image: "https://lh3.googleusercontent.com/a/default-user=s96-c",
        callbackUrl: window.location.origin
      });
    } catch (err) {
      console.error("Simulated login failed", err);
      setLoading(false);
    }
  };

  const handleOAuthLogin = async () => {
    setLoading(true);
    setShowModal(false);
    try {
      await signIn("google", { callbackUrl: window.location.origin });
    } catch (err) {
      console.error("Google OAuth login failed", err);
      setLoading(false);
    }
  };

  if (session?.user) {
    if (compact) {
      return (
        <button
          onClick={() => signOut()}
          className="relative group w-10 h-10 rounded-full flex items-center justify-center border border-[var(--pro-border)] overflow-hidden"
          title="Sign out"
        >
          {session.user.image ? (
            <img
              src={session.user.image}
              alt={session.user.name || "User"}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:opacity-0 transition-opacity"
            />
          ) : (
            <div className="w-full h-full bg-zinc-700 group-hover:opacity-0 transition-opacity" />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity text-white">
            <LogOut className="h-4 w-4" />
          </div>
        </button>
      );
    }

    return (
      <div className="flex items-center gap-2">
        {session.user.image && (
          <img
            src={session.user.image}
            alt={session.user.name || "User"}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full border"
            style={{ borderColor: "var(--pro-border)" }}
          />
        )}
        <button
          onClick={() => signOut()}
          className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md font-medium text-white transition-colors"
          style={{ background: "#000000" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "#1F2937"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "#000000"; }}
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    );
  }

  const renderTriggerButton = () => {
    if (compact) {
      return (
        <button
          onClick={() => setShowModal(true)}
          disabled={loading}
          className="w-10 h-10 rounded-full flex items-center justify-center border border-[var(--pro-border)] transition-colors disabled:opacity-50"
          style={{ background: "var(--pro-surface-solid)", color: "#FFFFFF" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "var(--pro-border)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "var(--pro-surface-solid)"; }}
          title="Sign in with Google"
        >
          {loading ? (
            <motion.span
              className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            />
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
        </button>
      );
    }

    return (
      <button
        onClick={() => setShowModal(true)}
        disabled={loading}
        className="flex items-center gap-2 text-sm px-4 py-1.5 rounded-md font-medium text-white transition-colors disabled:opacity-50"
        style={{ background: "#000000" }}
        onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = "#1F2937"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "#000000"; }}
      >
        {loading ? (
          <motion.span
            className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        Sign in
      </button>
    );
  };

  return (
    <>
      {renderTriggerButton()}

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xs rounded-2xl border shadow-2xl z-10 flex flex-col overflow-hidden"
              style={{
                background: "var(--pro-surface-solid)",
                borderColor: "var(--pro-border)",
              }}
            >
              {/* Header accent bar */}
              <div className="h-1 w-full" style={{ background: "linear-gradient(90deg, var(--pro-accent), transparent)" }} />

              <div className="p-6 flex flex-col gap-5">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mx-auto mb-3">
                    <svg className="h-6 w-6" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-bold text-white">Sign in to continue</h3>
                  <p className="text-[11px] text-[var(--pro-text-muted)] mt-0.5">Use your Google account</p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleOAuthLogin}
                    className="w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2.5 transition-all"
                    style={{
                      background: "var(--pro-accent)",
                      color: "#000000",
                      boxShadow: "0 4px 20px rgba(212,175,55,0.3)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--pro-accent-hover)";
                      e.currentTarget.style.transform = "translateY(-1px)";
                      e.currentTarget.style.boxShadow = "0 6px 28px rgba(212,175,55,0.5)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "var(--pro-accent)";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 4px 20px rgba(212,175,55,0.3)";
                    }}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
                      <path fill="rgba(0,0,0,0.6)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="rgba(0,0,0,0.6)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="rgba(0,0,0,0.6)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="rgba(0,0,0,0.6)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Sign in with Google
                  </button>

                  <button
                    onClick={handleSimulatedLogin}
                    className="w-full h-8 rounded-lg text-[11px] font-medium flex items-center justify-center transition-colors"
                    style={{
                      background: "transparent",
                      color: "var(--pro-text-muted)",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = "var(--pro-text)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = "var(--pro-text-muted)"; }}
                  >
                    Continue as Guest
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
