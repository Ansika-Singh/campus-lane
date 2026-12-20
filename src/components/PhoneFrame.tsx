"use client";

import type { ReactNode } from "react";

interface PhoneFrameProps {
  children: ReactNode;
  sidePanel?: ReactNode;
}

export function PhoneFrame({ children, sidePanel }: PhoneFrameProps) {
  return (
    <div className="min-h-dvh w-full bg-[#f6f1ec] md:bg-[#ede5dd] flex flex-col md:flex-row md:items-start md:justify-center md:gap-8 md:py-6 md:px-6">
      {/* Desktop branding rail kept subtle */}
      <div className="w-full md:w-[420px] md:max-w-[420px] shrink-0 mx-auto md:mx-0">
        <div
          className="relative w-full min-h-dvh md:min-h-[820px] md:h-[min(860px,calc(100dvh-3rem))] bg-white flex flex-col overflow-hidden md:rounded-[36px] md:border-[10px] md:border-[#231F20] md:shadow-[0_24px_60px_rgba(35,31,32,0.22)]"
        >
          {/* Decorative phone notch on desktop only */}
          <div
            aria-hidden="true"
            className="hidden md:flex items-center justify-center bg-[#231F20] h-5 shrink-0"
          >
            <div className="w-20 h-3 rounded-full bg-[#3B2F2A]" />
          </div>

          {children}
        </div>
      </div>

      {/* Demo Controls floating beside the phone frame on desktop */}
      {sidePanel ? (
        <div className="md:sticky md:top-6 md:w-[300px] md:shrink-0">
          {sidePanel}
        </div>
      ) : null}
    </div>
  );
}
