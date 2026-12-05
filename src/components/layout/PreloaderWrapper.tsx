"use client";

import React from "react";
import BarPreloaderDOT from "./BarPreloaderDOT";

export default function PreloaderWrapper() {
  return (
    <BarPreloaderDOT
      duration={2.2}
      easing="ease-out"
      holdDuration={0.35}
      backgroundColor="#0a0a0a"
      barColor="#ffffff"
      barTextColor="#0a0a0a"
      showCounter={true}
      counterColor="#0a0a0a"
      subtitleText="JINSON SAMUEL © 2026"
      loadingText="LOADING..."
      completeText="READY"
      showOncePerSession={false}
    />
  );
}
