"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function WebGLFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-[radial-gradient(circle_at_72%_34%,rgba(244,223,184,0.10),transparent_38%),radial-gradient(circle_at_18%_74%,rgba(110,214,201,0.12),transparent_42%),#0a0a0e]",
        className,
      )}
    />
  );
}

interface WebGLErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export class WebGLErrorBoundary extends React.Component<
  WebGLErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("WebGL error:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <WebGLFallback className="h-full w-full" />;
    }
    return this.props.children;
  }
}
