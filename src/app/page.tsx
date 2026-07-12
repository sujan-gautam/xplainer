"use client";

import { WhiteboardExplainer } from "@/components/whiteboard/WhiteboardExplainer";

export default function Home() {
  return (
    <main className="min-h-screen" style={{ background: "#FFFFFF" }} suppressHydrationWarning>
      <WhiteboardExplainer />
    </main>
  );
}
