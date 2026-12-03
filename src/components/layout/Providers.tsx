"use client";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { DemoProvider } from "./DemoStore";
import { WipeProvider } from "./MosaicWipe";
import { DemoBar, TasksDrawer, Toaster } from "./DemoChrome";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <DemoProvider>
        <WipeProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-10 focus:z-[80] focus:rounded-md focus:bg-paper-raised focus:px-3 focus:py-2">
            Skip to content
          </a>
          <DemoBar />
          {children}
          <TasksDrawer />
          <Toaster />
        </WipeProvider>
      </DemoProvider>
    </MotionConfig>
  );
}
