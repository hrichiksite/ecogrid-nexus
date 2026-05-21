"use client";

import React from "react";

export function BackgroundEffects() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <span className="bg-blob blob-1" />
      <span className="bg-blob blob-2" />
      <span className="bg-blob blob-3" />
      <span className="bg-blob blob-4" />
    </div>
  );
}

export default BackgroundEffects;
