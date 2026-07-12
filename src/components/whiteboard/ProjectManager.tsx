"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Trash2, FolderOpen, X, Loader2, Check } from "lucide-react";
import type { ExplainerPayload } from "@/types/explainer";

interface SavedProject {
  _id: string;
  title: string;
  summary: string;
  topic: string;
  updatedAt: string;
  scenes: unknown[];
}

interface ProjectManagerProps {
  currentPayload: ExplainerPayload | null;
  currentTopic: string;
  onLoadProject: (payload: ExplainerPayload, topic: string) => void;
}

export function ProjectManager({
  currentPayload,
  currentTopic,
  onLoadProject,
}: ProjectManagerProps) {
  const { data: session } = useSession();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isLoggedIn = !!session?.user;

  const handleSave = useCallback(async () => {
    if (!currentPayload || !isLoggedIn) return;
    setSaving(true);
    try {
      const resp = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...currentPayload,
          topic: currentTopic,
        }),
      });
      if (resp.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  }, [currentPayload, currentTopic, isLoggedIn]);

  const fetchProjects = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoadingProjects(true);
    try {
      const resp = await fetch("/api/projects");
      const data = await resp.json();
      setProjects(data.projects || []);
    } catch (err) {
      console.error("Fetch projects failed:", err);
    } finally {
      setLoadingProjects(false);
    }
  }, [isLoggedIn]);

  const handleLoad = useCallback(
    async (id: string) => {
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
            p.topic
          );
          setShowProjects(false);
        }
      } catch (err) {
        console.error("Load project failed:", err);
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

  // Fetch projects when modal opens
  useEffect(() => {
    if (showProjects) fetchProjects();
  }, [showProjects, fetchProjects]);

  if (!isLoggedIn) {
    return (
      <div className="flex items-center gap-2 text-xs" style={{ color: "var(--pro-text-muted)" }}>
        <Bookmark className="h-3.5 w-3.5" />
        Sign in to save
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          onClick={handleSave}
          disabled={!currentPayload || saving}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium transition-colors disabled:opacity-40"
          style={{
            background: saved ? "#000000" : "var(--pro-surface)",
            color: saved ? "#FFFFFF" : "var(--pro-text)",
            border: "1px solid var(--pro-border)",
          }}
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : saved ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" />
          )}
          {saved ? "Saved" : "Save"}
        </button>

        <button
          onClick={() => setShowProjects(true)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium transition-colors"
          style={{
            background: "var(--pro-surface)",
            color: "var(--pro-text)",
            border: "1px solid var(--pro-border)",
          }}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          My Projects
        </button>
      </div>

      {/* Projects Modal */}
      <AnimatePresence>
        {showProjects && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowProjects(false)}
          >
            <motion.div
              className="w-full max-w-2xl rounded-lg overflow-hidden flex flex-col"
              style={{ background: "#FFFFFF", border: "1px solid var(--pro-border)", maxHeight: "80vh" }}
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between px-5 py-4"
                style={{ borderBottom: "1px solid var(--pro-border)" }}
              >
                <h3 className="text-base font-bold" style={{ color: "var(--pro-text)" }}>
                  My Projects
                </h3>
                <button
                  onClick={() => setShowProjects(false)}
                  className="p-1 rounded transition-colors"
                  style={{ color: "var(--pro-text-muted)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto pro-scroll p-5">
                {loadingProjects ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin" style={{ color: "var(--pro-text-muted)" }} />
                  </div>
                ) : projects.length === 0 ? (
                  <div className="text-center py-12">
                    <FolderOpen className="h-10 w-10 mx-auto mb-3" style={{ color: "var(--pro-text-light)" }} />
                    <p className="text-sm" style={{ color: "var(--pro-text-muted)" }}>
                      No saved projects yet
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--pro-text-light)" }}>
                      Generate an explainer and click Save to store it here
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {projects.map((p) => (
                      <div
                        key={p._id}
                        className="flex items-center gap-3 p-3 rounded-md transition-colors"
                        style={{ border: "1px solid var(--pro-border)" }}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: "var(--pro-text)" }}>
                            {p.title}
                          </p>
                          <p className="text-xs truncate" style={{ color: "var(--pro-text-muted)" }}>
                            {p.topic}
                          </p>
                          <p className="text-[11px] mt-0.5" style={{ color: "var(--pro-text-light)" }}>
                            {new Date(p.updatedAt).toLocaleDateString()} · {p.scenes?.length || 0} scenes
                          </p>
                        </div>
                        <button
                          onClick={() => handleLoad(p._id)}
                          className="text-xs px-3 py-1.5 rounded-md font-medium text-white transition-colors"
                          style={{ background: "#000000" }}
                        >
                          Open
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          disabled={deleteId === p._id}
                          className="p-1.5 rounded-md transition-colors disabled:opacity-40"
                          style={{ color: "var(--pro-text-muted)" }}
                        >
                          {deleteId === p._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
