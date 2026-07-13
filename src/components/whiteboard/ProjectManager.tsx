"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Trash2, FolderOpen, X, Loader2, Check, Clock, BookOpen } from "lucide-react";
import type { ExplainerPayload } from "@/types/explainer";

interface SavedProject {
  _id: string;
  title: string;
  summary: string;
  topic: string;
  readingLevel: string;
  updatedAt: string;
  createdAt: string;
  sceneCount?: number;
}

interface ProjectManagerProps {
  currentPayload: ExplainerPayload | null;
  currentTopic: string;
  currentProjectId?: string | null;
  onProjectIdChange?: (id: string) => void;
  onLoadProject: (payload: ExplainerPayload, topic: string, projectId: string) => void;
  compact?: boolean;
}

export function ProjectManager({
  currentPayload,
  currentTopic,
  currentProjectId,
  onProjectIdChange,
  onLoadProject,
  compact = false,
}: ProjectManagerProps) {
  const { data: session } = useSession();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const isLoggedIn = !!session?.user;

  const handleSave = useCallback(async () => {
    if (!currentPayload || !isLoggedIn) return;
    setSaving(true);
    try {
      const url = currentProjectId ? `/api/projects/${currentProjectId}` : "/api/projects";
      const method = currentProjectId ? "PUT" : "POST";
      const resp = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...currentPayload,
          topic: currentTopic,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.project && data.project._id && onProjectIdChange) {
          onProjectIdChange(data.project._id);
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } else {
        const err = await resp.json().catch(() => ({}));
        console.error("Save failed:", err);
      }
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  }, [currentPayload, currentTopic, currentProjectId, isLoggedIn, onProjectIdChange]);

  const fetchProjects = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoadingProjects(true);
    try {
      const resp = await fetch("/api/projects");
      const data = await resp.json();
      // API excludes scenes for perf, but may return sceneCount
      setProjects(data.projects || []);
    } catch (err) {
      console.error("Fetch projects failed:", err);
    } finally {
      setLoadingProjects(false);
    }
  }, [isLoggedIn]);

  const handleLoad = useCallback(
    async (id: string) => {
      setLoadingId(id);
      try {
        const resp = await fetch(`/api/projects/${id}`);
        const data = await resp.json();
        if (data.project) {
          const p = data.project;
          onLoadProject(
            {
              title: p.title,
              summary: p.summary,
              scenes: p.scenes,
            },
            p.topic,
            p._id
          );
          setShowProjects(false);
        }
      } catch (err) {
        console.error("Load project failed:", err);
      } finally {
        setLoadingId(null);
      }
    },
    [onLoadProject]
  );

  const handleDelete = useCallback(async (id: string) => {
    setDeleteId(id);
    try {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeleteId(null);
    }
  }, []);

  useEffect(() => {
    if (showProjects) fetchProjects();
  }, [showProjects, fetchProjects]);

  if (!isLoggedIn) {
    if (compact) {
      return (
        <div className="flex flex-col items-center gap-6 opacity-40 mt-4">
          <Bookmark className="h-5 w-5" title="Sign in to save" />
          <FolderOpen className="h-5 w-5" title="Sign in to view projects" />
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--pro-text-muted)" }}>
        <Bookmark className="h-3.5 w-3.5" />
        Sign in to save
      </div>
    );
  }

  return (
    <>
      <div className={compact ? "flex flex-col items-center gap-6 mt-4" : "flex items-center gap-2"}>
        {/* Save button */}
        <motion.button
          onClick={handleSave}
          disabled={!currentPayload || saving}
          title="Save Project"
          className={compact 
            ? "flex items-center justify-center p-2.5 rounded-xl transition-all disabled:opacity-40" 
            : "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-semibold transition-all disabled:opacity-40"
          }
          style={compact ? {
            color: saved ? "var(--pro-accent)" : "var(--pro-text-muted)",
            background: "transparent",
          } : {
            background: saved ? "var(--pro-accent)" : "var(--pro-surface)",
            color: saved ? "#000" : "var(--pro-text)",
            border: `1px solid ${saved ? "var(--pro-accent)" : "var(--pro-border)"}`,
            boxShadow: saved ? "0 0 12px rgba(212,175,55,0.4)" : "none",
          }}
          whileTap={{ scale: 0.96 }}
        >
          {saving ? (
            <Loader2 className={compact ? "h-5 w-5 animate-spin" : "h-3.5 w-3.5 animate-spin"} />
          ) : saved ? (
            <Check className={compact ? "h-5 w-5" : "h-3.5 w-3.5"} />
          ) : (
            <Bookmark className={compact ? "h-5 w-5 hover:text-[var(--pro-accent)] transition-colors" : "h-3.5 w-3.5"} />
          )}
          {!compact && (saved ? "Saved!" : "Save")}
        </motion.button>

        {/* My Projects button */}
        <motion.button
          onClick={() => setShowProjects(true)}
          title="My Projects"
          className={compact 
            ? "flex items-center justify-center p-2.5 rounded-xl transition-all" 
            : "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-semibold transition-colors"
          }
          style={compact ? {
             color: "var(--pro-text-muted)",
             background: "transparent",
          } : {
            background: "var(--pro-surface)",
            color: "var(--pro-text)",
            border: "1px solid var(--pro-border)",
          }}
          whileTap={{ scale: 0.96 }}
        >
          <FolderOpen className={compact ? "h-5 w-5 hover:text-[var(--pro-accent)] transition-colors" : "h-3.5 w-3.5"} />
          {!compact && "My Projects"}
        </motion.button>
      </div>

      {/* Projects Modal */}
      <AnimatePresence>
        {showProjects && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0"
              style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(12px)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProjects(false)}
            />

            {/* Modal */}
            <motion.div
              className="relative w-full max-w-xl rounded-2xl overflow-hidden flex flex-col z-10"
              style={{
                background: "var(--pro-surface-alt)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                maxHeight: "80vh",
                boxShadow: "0 25px 50px -12px rgba(0,0,0,0.8)",
              }}
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}
              >
                <div className="flex items-center gap-2.5">
                  <FolderOpen className="h-4 w-4" style={{ color: "var(--pro-text)" }} />
                  <h3 className="text-sm font-semibold tracking-wide" style={{ color: "var(--pro-text)" }}>
                    My Projects
                  </h3>
                  {projects.length > 0 && (
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                      style={{ background: "rgba(212, 175, 55, 0.15)", color: "var(--pro-accent)" }}
                    >
                      {projects.length}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowProjects(false)}
                  className="p-1.5 rounded-lg transition-colors"
                  style={{ color: "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "var(--pro-text)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--pro-text-muted)"; }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto pro-scroll p-4">
                {loadingProjects ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="h-6 w-6 animate-spin" style={{ color: "var(--pro-accent)" }} />
                  </div>
                ) : projects.length === 0 ? (
                  <div className="text-center py-16">
                    <FolderOpen className="h-10 w-10 mx-auto mb-3" style={{ color: "var(--pro-border)" }} />
                    <p className="text-sm font-medium" style={{ color: "var(--pro-text-muted)" }}>
                      No saved projects yet
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--pro-border)" }}>
                      Generate a lesson and click Save to store it here
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {projects.map((p) => (
                      <motion.div
                        key={p._id}
                        className="flex items-center gap-4 p-4 rounded-xl transition-all"
                        style={{
                          background: "rgba(255, 255, 255, 0.03)",
                          border: "1px solid transparent",
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)"; }}
                      >
                        {/* Project info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-[15px] font-medium tracking-wide truncate" style={{ color: "var(--pro-text)" }}>
                            {p.title}
                          </p>
                          <p className="text-xs truncate mt-1 opacity-70" style={{ color: "var(--pro-text-muted)" }}>
                            {p.topic}
                          </p>
                          <div className="flex items-center gap-2 mt-2 opacity-60">
                            <Clock className="h-3 w-3" />
                            <p className="text-[10px]">
                              {new Date(p.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </p>
                            {p.readingLevel && (
                              <span
                                className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ml-1"
                                style={{ background: "var(--pro-accent)", color: "#000" }}
                              >
                                {p.readingLevel}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Open button */}
                        <motion.button
                          onClick={() => handleLoad(p._id)}
                          disabled={loadingId === p._id}
                          className="text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 disabled:opacity-50 transition-colors"
                          style={{
                            background: "var(--pro-text)",
                            color: "var(--pro-surface)",
                          }}
                          whileTap={{ scale: 0.96 }}
                          onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
                        >
                          {loadingId === p._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : null}
                          Open
                        </motion.button>

                        {/* Delete button */}
                        <motion.button
                          onClick={() => handleDelete(p._id)}
                          disabled={deleteId === p._id}
                          className="p-1.5 rounded-lg transition-colors disabled:opacity-40"
                          style={{ color: "var(--pro-text-muted)" }}
                          whileTap={{ scale: 0.9 }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.background = "rgba(239,68,68,0.1)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--pro-text-muted)"; e.currentTarget.style.background = "transparent"; }}
                        >
                          {deleteId === p._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div
                className="px-6 py-4 text-[10px] flex items-center justify-between"
                style={{ background: "rgba(0,0,0,0.2)", borderTop: "1px solid rgba(255, 255, 255, 0.05)", color: "var(--pro-text-muted)" }}
              >
                <span>Signed in as <strong style={{ color: "var(--pro-text)" }}>{session?.user?.email}</strong></span>
                <span>{projects.length} project{projects.length !== 1 ? "s" : ""} saved</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
