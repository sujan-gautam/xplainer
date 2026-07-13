"use client";

import { WhiteboardExplainer } from "@/components/whiteboard/WhiteboardExplainer";

export default function Home() {
  return (
    <main className="min-h-screen text-white dark" style={{ background: "var(--pro-bg)" }} suppressHydrationWarning>
      <WhiteboardExplainer />
    </main>
  );
}
