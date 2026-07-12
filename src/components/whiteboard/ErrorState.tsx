"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message: string;
  detail?: string;
  topic: string;
  onRetry: () => void;
  onReset: () => void;
}

export function ErrorState({
  message,
  detail,
  topic,
  onRetry,
  onReset,
}: ErrorStateProps) {
  return (
    <motion.div
      className="w-full rounded-2xl border border-red-200 bg-red-50 p-6 sm:p-8 shadow-sm"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      <div className="flex items-start gap-3 mb-4">
        <motion.div
          className="h-10 w-10 rounded-xl bg-red-500 flex items-center justify-center text-white shadow-md flex-shrink-0"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
        >
          <AlertTriangle className="h-5 w-5" />
        </motion.div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-red-900">
            Couldn&apos;t build that explainer
          </h3>
          <p className="text-sm text-red-700 mt-1">{message}</p>
        </div>
      </div>

      {detail && (
        <details className="mb-4 text-xs text-red-700/80 bg-white/60 rounded-lg p-3 border border-red-200">
          <summary className="cursor-pointer font-medium select-none">
            Technical details
          </summary>
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono">
            {detail}
          </pre>
        </details>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          onClick={onRetry}
          className="bg-red-500 hover:bg-red-600 text-white"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Try again
        </Button>
        <Button
          onClick={onReset}
          variant="outline"
          className="border-red-300 text-red-700 hover:bg-red-100"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          New topic
        </Button>
      </div>

      <p className="text-xs text-red-600/80 mt-4">
        Failed topic: <span className="font-mono">“{topic}”</span>
      </p>
    </motion.div>
  );
}
