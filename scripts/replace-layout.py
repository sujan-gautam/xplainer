#!/usr/bin/env python3
"""Replace the return block of WhiteboardExplainer.tsx with a two-column layout matching the reference UI."""

filepath = "/home/z/my-project/src/components/whiteboard/WhiteboardExplainer.tsx"

with open(filepath, "r") as f:
    content = f.read()

# Find the return( and the closing }
start = content.index("  return (")
end = content.rindex("\n}")

new_return = '''  return (
    <div
      className="w-full max-w-7xl mx-auto flex flex-col"
      style={{ minHeight: "100vh", background: "var(--pro-bg)" }}
    >
      {/* ── Header — logo left, nav right ── */}
      <header
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: "1px solid var(--pro-border)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="flex items-center justify-center rounded-md"
            style={{ width: 28, height: 28, background: "#000000" }}
          >
            <FileText className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold" style={{ color: "var(--pro-text)" }}>
            Whiteboard AI
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="text-sm px-3 py-1.5 rounded-md font-medium transition-colors"
            style={{ color: "var(--pro-text-muted)", border: "1px solid var(--pro-border)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--pro-accent-light)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            My Projects
          </button>
          <button
            className="text-sm px-3 py-1.5 rounded-md font-medium text-white transition-colors"
            style={{ background: "#000000" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#1F2937"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#000000"; }}
          >
            Export
          </button>
        </div>
      </header>

      {/* ── Two-column layout: left controls (35%), right preview (65%) ── */}
      <div className="flex-1 flex flex-col lg:flex-row gap-0">
        {/* LEFT COLUMN — Create Whiteboard Video form */}
        <aside
          className="w-full lg:w-[35%] p-6 flex flex-col gap-5"
          style={{ borderRight: "1px solid var(--pro-border)" }}
        >
          <div>
            <h2 className="text-lg font-bold mb-1" style={{ color: "var(--pro-text)" }}>
              Create Whiteboard Video
            </h2>
            <p className="text-sm" style={{ color: "var(--pro-text-muted)" }}>
              Type your idea and generate a visual storyboard.
            </p>
          </div>

          {/* Topic input */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: "var(--pro-text-muted)" }}>
                Your Idea
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. How backends work, How Google search works..."
                disabled={isBusy}
                rows={4}
                className="w-full resize-none rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 disabled:opacity-50"
                style={{
                  background: "var(--pro-surface)",
                  border: "1px solid var(--pro-border)",
                  color: "var(--pro-text)",
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (phase !== "loading") void generate(topic);
                  }
                }}
              />
            </div>

            {/* Reading level dropdown */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: "var(--pro-text-muted)" }}>
                Reading Level
              </label>
              <ReadingLevelSelector
                value={readingLevel}
                onChange={setReadingLevel}
                disabled={isBusy}
              />
            </div>

            {/* Sample topics */}
            {phase === "idle" && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide block mb-2" style={{ color: "var(--pro-text-muted)" }}>
                  Quick Start
                </label>
                <div className="flex flex-wrap gap-2">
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
                        color: "var(--pro-text-muted)",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#000000"; e.currentTarget.style.color = "#000000"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--pro-border)"; e.currentTarget.style.color = "var(--pro-text-muted)"; }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Generate button */}
            <button
              type="submit"
              disabled={isBusy || !topic.trim()}
              className="w-full h-11 rounded-md text-sm font-semibold text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: "#000000" }}
              onMouseEnter={(e) => { if (!isBusy) e.currentTarget.style.background = "#1F2937"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#000000"; }}
            >
              {isBusy ? (
                <>
                  <motion.span
                    className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Video
                </>
              )}
            </button>
          </form>
        </aside>

        {/* RIGHT COLUMN — Preview + Scene navigation */}
        <main className="w-full lg:w-[65%] p-6 flex flex-col gap-4">
          {/* Status / title bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isBusy && (
                <motion.div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#000000" }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
              <span className="text-sm font-medium" style={{ color: "var(--pro-text-muted)" }}>
                {isBusy ? "Generating scenes..." : payload ? payload.title : "Whiteboard Video Preview"}
              </span>
            </div>
            {payload && !isBusy && (
              <span className="text-xs font-mono" style={{ color: "var(--pro-text-light)" }}>
                {payload.scenes.length} scenes
              </span>
            )}
          </div>

          {/* Preview area */}
          <div className="flex-1 min-h-[400px]">
            <AnimatePresence mode="wait">
              {phase === "idle" && (
                <motion.div
                  key="idle"
                  className="w-full h-full rounded-lg p-12 text-center flex flex-col items-center justify-center"
                  style={{
                    background: "var(--pro-surface-alt)",
                    border: "1px dashed var(--pro-border)",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div
                    className="flex items-center justify-center rounded-lg mb-4"
                    style={{ width: 48, height: 48, background: "#FFFFFF", border: "1px solid var(--pro-border)" }}
                  >
                    <FileText className="h-6 w-6" style={{ color: "var(--pro-text-light)" }} />
                  </div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--pro-text)" }}>
                    Whiteboard Video Preview
                  </h3>
                  <p className="mt-2 text-sm max-w-sm" style={{ color: "var(--pro-text-muted)" }}>
                    Type your idea on the left and click Generate Video to create a visual storyboard.
                  </p>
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
                    className="w-full h-full flex flex-col gap-4"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    {/* Visual scene canvas */}
                    <div className="w-full aspect-[16/10] min-h-[340px]">
                      <VisualSceneCanvas
                        scene={currentScene}
                        isPlaying={phase === "playing"}
                        soundEnabled={soundFxOn}
                      />
                    </div>

                    {/* Narration */}
                    <NarrationPanel
                      narration={currentScene.narration}
                      caption={currentScene.caption}
                      stepId={currentScene.id}
                      visible
                    />

                    {/* Key takeaway */}
                    <StepTakeaway
                      takeaway={currentScene.takeaway ?? currentScene.caption}
                      stepId={currentScene.id}
                      visible
                    />

                    {/* Controls */}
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
                  </motion.div>
                )}
            </AnimatePresence>
          </div>

          {/* Scene navigation cards at the bottom */}
          {payload && payload.scenes.length > 0 && !isBusy && (
            <div
              className="flex items-center gap-3 p-3 rounded-lg overflow-x-auto"
              style={{
                background: "var(--pro-surface)",
                border: "1px solid var(--pro-border)",
              }}
            >
              <span className="text-xs font-semibold uppercase tracking-wide flex-shrink-0" style={{ color: "var(--pro-text-muted)" }}>
                Scenes
              </span>
              <div className="flex items-center gap-2 flex-1 overflow-x-auto pro-scroll">
                {payload.scenes.map((scene, i) => {
                  const isActive = i === currentStepIdx;
                  const isPast = i < currentStepIdx;
                  return (
                    <button
                      key={scene.id}
                      onClick={() => {
                        setCurrentStepIdx(i);
                        if (phase === "playing") {
                          cancelAllSpeech();
                          window.setTimeout(() => playStep(i), 100);
                        }
                      }}
                      className="flex-shrink-0 px-4 py-3 rounded-md text-center transition-all min-w-[100px]"
                      style={{
                        background: isActive ? "#000000" : "#FFFFFF",
                        border: isActive ? "1px solid #000000" : "1px solid var(--pro-border)",
                        color: isActive ? "#FFFFFF" : isPast ? "var(--pro-text)" : "var(--pro-text-muted)",
                      }}
                    >
                      <div className="text-xs font-bold mb-0.5" style={{ opacity: 0.6 }}>
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <div className="text-xs font-medium truncate max-w-[90px]">
                        {scene.caption}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
'''

content = content[:start] + new_return + content[end:]

with open(filepath, "w") as f:
    f.write(content)

print("Done")
