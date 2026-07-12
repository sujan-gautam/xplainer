#!/usr/bin/env python3
"""Replace the return block of WhiteboardExplainer.tsx with a professional redesign."""

filepath = "/home/z/my-project/src/components/whiteboard/WhiteboardExplainer.tsx"

with open(filepath, "r") as f:
    lines = f.readlines()

# Lines 510-781 (1-indexed) = indices 509-780 (0-indexed)
before = lines[:509]
after = lines[781:]

new_return = '''  return (
    <div
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6"
      style={{ minHeight: "100vh" }}
    >
      {/* Header */}
      <header className="flex flex-col items-start gap-1">
        <div className="flex items-center gap-2">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 32, height: 32, background: "var(--pro-text)" }}
          >
            <FileText className="h-4 w-4 text-white" />
          </div>
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight"
            style={{ color: "var(--pro-text)" }}
          >
            Storyboard Explainer
          </h1>
        </div>
        <p className="text-sm" style={{ color: "var(--pro-text-muted)" }}>
          Type any topic. Get a visual, scene-by-scene explanation with synced narration.
        </p>
      </header>

      {/* Input card */}
      <form onSubmit={handleSubmit} className="w-full">
        <div
          className="rounded-xl p-1 transition-all"
          style={{
            background: "var(--pro-surface)",
            border: "1px solid var(--pro-border)",
            boxShadow: "var(--pro-shadow-sm)",
          }}
        >
          <Textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={placeholder}
            disabled={isBusy}
            rows={2}
            className="w-full resize-none bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base px-4 py-3 placeholder:text-stone-400 disabled:opacity-50"
            style={{ color: "var(--pro-text)" }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (phase !== "loading") void generate(topic);
              }
            }}
          />
          <div className="flex items-center justify-between px-3 pb-2">
            <span className="text-[11px] font-mono" style={{ color: "var(--pro-text-muted)" }}>
              Press <kbd className="px-1.5 py-0.5 rounded text-[10px] font-semibold" style={{ background: "#F5F5F4", border: "1px solid var(--pro-border)" }}>Enter</kbd> to explain
            </span>
            <button
              type="submit"
              disabled={isBusy || !topic.trim()}
              className="inline-flex items-center gap-2 h-9 px-5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "var(--pro-accent)" }}
              onMouseEnter={(e) => { if (!isBusy) e.currentTarget.style.background = "var(--pro-accent-hover)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--pro-accent)"; }}
            >
              {isBusy ? (
                <>
                  <motion.span
                    className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  />
                  Generating
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Explain
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sample topics */}
        {phase === "idle" && (
          <motion.div
            className="mt-4 flex flex-wrap gap-2 items-center"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <span className="text-xs font-medium" style={{ color: "var(--pro-text-muted)" }}>
              Try:
            </span>
            {SAMPLE_TOPICS.slice(0, 5).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSampleClick(s)}
                disabled={isBusy}
                className="text-xs px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
                style={{
                  background: "var(--pro-surface)",
                  border: "1px solid var(--pro-border)",
                  color: "var(--pro-text)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--pro-accent)"; e.currentTarget.style.color = "var(--pro-accent)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--pro-border)"; e.currentTarget.style.color = "var(--pro-text)"; }}
              >
                {s}
              </button>
            ))}
          </motion.div>
        )}

        {/* Reading level */}
        <div className="mt-4 flex items-center gap-3 flex-wrap">
          <span className="text-xs font-medium" style={{ color: "var(--pro-text-muted)" }}>
            Reading level:
          </span>
          <ReadingLevelSelector
            value={readingLevel}
            onChange={setReadingLevel}
            disabled={isBusy}
          />
        </div>
      </form>

      {/* Main content area */}
      <div className="w-full flex-1">
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div
              key="idle"
              className="w-full rounded-xl p-12 sm:p-20 text-center"
              style={{
                background: "var(--pro-surface)",
                border: "1px dashed var(--pro-border)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                className="mx-auto flex items-center justify-center rounded-xl mb-5"
                style={{ width: 56, height: 56, background: "#F5F5F4", border: "1px solid var(--pro-border)" }}
              >
                <FileText className="h-6 w-6" style={{ color: "var(--pro-text-muted)" }} />
              </div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--pro-text)" }}>
                Ready to explain
              </h2>
              <p className="mt-2 text-sm max-w-md mx-auto" style={{ color: "var(--pro-text-muted)" }}>
                Type any topic above and press Enter. The AI will create a visual,
                scene-by-scene storyboard with synced narration.
              </p>
              {!speechReady && isSpeechSupported() && (
                <p className="mt-4 text-xs" style={{ color: "var(--pro-warn)" }}>
                  Loading narration voices…
                </p>
              )}
              {!isSpeechSupported() && (
                <p className="mt-4 text-xs" style={{ color: "var(--pro-text-muted)" }}>
                  Visuals will play with on-screen captions only (speech not supported).
                </p>
              )}
            </motion.div>
          )}

          {phase === "loading" && (
            <LoadingState
              key="loading"
              stage={loadingStage}
              topic={topic}
              retrying={retryAttempt > 0}
              retryAttempt={retryAttempt}
            />
          )}

          {phase === "error" && (
            <ErrorState
              key="error"
              message={errorMsg}
              detail={errorDetail}
              topic={topic}
              onRetry={() => void generate(topic)}
              onReset={resetToIdle}
            />
          )}

          {(phase === "ready" ||
            phase === "playing" ||
            phase === "paused" ||
            phase === "ended") &&
            payload &&
            currentScene && (
              <motion.div
                key="explainer"
                className="w-full flex flex-col gap-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                {/* Title + summary + play button */}
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl sm:text-2xl font-bold" style={{ color: "var(--pro-text)" }}>
                      {payload.title}
                    </h2>
                    <p className="text-sm mt-1" style={{ color: "var(--pro-text-muted)" }}>
                      {payload.summary}
                    </p>
                  </div>
                  {phase === "ready" && (
                    <button
                      onClick={handlePlay}
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-lg text-sm font-semibold text-white transition-colors"
                      style={{ background: "var(--pro-accent)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--pro-accent-hover)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "var(--pro-accent)"; }}
                    >
                      <Sparkles className="h-4 w-4" />
                      Play
                    </button>
                  )}
                </div>

                {/* Visual scene canvas */}
                <div className="w-full aspect-[16/10] sm:aspect-[16/9] min-h-[380px]">
                  <VisualSceneCanvas
                    scene={currentScene}
                    isPlaying={phase === "playing"}
                    soundEnabled={soundFxOn}
                  />
                </div>

                {/* Narration + takeaway + controls */}
                <div className="flex flex-col gap-3">
                  <NarrationPanel
                    narration={currentScene.narration}
                    caption={currentScene.caption}
                    stepId={currentScene.id}
                    visible
                  />
                  <StepTakeaway
                    takeaway={currentScene.takeaway ?? currentScene.caption}
                    stepId={currentScene.id}
                    visible
                  />
                  <PremiumControls
                    phase={
                      phase === "ready"
                        ? "ready"
                        : phase === "playing"
                        ? "playing"
                        : phase === "paused"
                        ? "paused"
                        : "ended"
                    }
                    currentStep={currentStepIdx + 1}
                    totalSteps={totalSteps}
                    muted={muted}
                    soundFxOn={soundFxOn}
                    onPlay={handlePlay}
                    onPause={handlePause}
                    onReplay={handleReplay}
                    onNext={handleNext}
                    onPrev={handlePrev}
                    onToggleMute={handleToggleMute}
                    onToggleSoundFx={handleToggleSoundFx}
                    onDownloadScript={handleDownloadScript}
                  />
                </div>
              </motion.div>
            )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="text-center text-xs pt-2 pb-1" style={{ color: "var(--pro-text-muted)" }}>
        Free TTS via Web Speech API · Framer Motion · Web Audio
      </footer>
    </div>
  );
}
'''

with open(filepath, "w") as f:
    f.writelines(before)
    f.write(new_return)
    f.writelines(after)

print("Done")
