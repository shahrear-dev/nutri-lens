"use client";

import { useEffect, useRef, useState } from "react";
import { CameraOff, X } from "lucide-react";
import { Spinner } from "./Feedback";
import { buttonClasses } from "@/lib/ui";

type State = "starting" | "scanning" | "unsupported" | "denied" | "error";

/**
 * Camera barcode scanning using the browser's built-in Barcode Detection API (no extra dependency).
 * It is available in Chrome on Android and some desktop Chromium builds. Elsewhere we say so plainly and
 * the person can type the barcode instead. All processing happens on the device.
 */
export function BarcodeCamera({ onDetect, onClose }: { onDetect: (code: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<State>("starting");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: number | null = null;
    let stopped = false;

    async function start() {
      if (typeof window === "undefined" || !("BarcodeDetector" in window)) {
        setState("unsupported");
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setState("unsupported");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setState("scanning");

        const detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"] });
        timer = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const found = await detector.detect(videoRef.current);
            if (found.length > 0 && found[0].rawValue) {
              if (timer) window.clearInterval(timer);
              onDetect(found[0].rawValue);
            }
          } catch {
            /* a single failed frame is fine */
          }
        }, 350);
      } catch (err) {
        const name = err instanceof DOMException ? err.name : "";
        setState(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "error");
      }
    }

    start();
    return () => {
      stopped = true;
      if (timer) window.clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const problem =
    state === "unsupported"
      ? "This browser can't scan barcodes with the camera. Chrome on Android usually can. You can still type the barcode or upload a label photo."
      : state === "denied"
        ? "Camera access was blocked. Allow the camera for this site in your browser settings, or type the barcode instead."
        : state === "error"
          ? "We couldn't start the camera. Check that no other app is using it, or type the barcode instead."
          : null;

  return (
    <div className="overflow-hidden rounded-3xl border-2 border-brand-950 bg-brand-950">
      <div className="flex items-center justify-between px-4 py-2.5 text-sm text-white">
        <span className="font-semibold">Camera barcode scan</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close camera"
          className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {problem ? (
        <div className="bg-white p-6 text-center">
          <CameraOff className="mx-auto h-8 w-8 text-ink-mute" aria-hidden="true" />
          <p role="alert" className="mx-auto mt-3 max-w-sm text-[15px] text-ink-soft">
            {problem}
          </p>
          <button type="button" onClick={onClose} className={buttonClasses("outline", "sm", "mt-4")}>
            Close camera
          </button>
        </div>
      ) : (
        <div className="relative aspect-[4/3] bg-black">
          <video ref={videoRef} playsInline muted className="h-full w-full object-cover" aria-label="Camera preview" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-[12%] top-1/2 h-[28%] -translate-y-1/2 rounded-2xl border-2 border-lime-400" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-center text-sm text-white">
            {state === "starting" ? <Spinner label="Starting camera…" /> : "Hold the barcode inside the green frame"}
          </div>
        </div>
      )}
    </div>
  );
}
