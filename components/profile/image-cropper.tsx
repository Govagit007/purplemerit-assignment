"use client";

import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import Image from "next/image";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
// Opens a little zoomed in, which puts the slider thumb where the design has it (a quarter along).
const START_ZOOM = 1.5;
const CIRCLE_RATIO = 280 / 376; // crop circle vs. box size, from the design
const OUTPUT_SIZE = 320;

export type CropperHandle = { crop: () => string | null };
type Size = { w: number; h: number };
type Point = { x: number; y: number };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Square image viewport with a circular crop guide: drag (or arrow keys) to pan, slider to zoom. */
export function ImageCropper({ src, ref, onError }: { src: string; ref: Ref<CropperHandle>; onError: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{ pointer: Point; start: Point } | null>(null);
  const [natural, setNatural] = useState<Size | null>(null);
  const [box, setBox] = useState(376);
  const [zoom, setZoom] = useState(START_ZOOM);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setBox(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const circle = box * CIRCLE_RATIO;
  // At zoom 1 the image covers the whole box, like the design.
  const scale = natural ? Math.max(box / natural.w, box / natural.h) * zoom : 1;

  // Keep the circle fully covered by the image.
  function clampOffset(p: Point, z = zoom): Point {
    if (!natural) return p;
    const s = Math.max(box / natural.w, box / natural.h) * z;
    const maxX = Math.max(0, (natural.w * s - circle) / 2);
    const maxY = Math.max(0, (natural.h * s - circle) / 2);
    return { x: clamp(p.x, -maxX, maxX), y: clamp(p.y, -maxY, maxY) };
  }

  useImperativeHandle(ref, () => ({
    crop() {
      const img = imgRef.current;
      if (!img || !natural) return null;
      const size = circle / scale;
      const sx = natural.w / 2 - offset.x / scale - size / 2;
      const sy = natural.h / 2 - offset.y / scale - size / 2;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = OUTPUT_SIZE;
      canvas.getContext("2d")?.drawImage(img, sx, sy, size, size, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      return canvas.toDataURL("image/jpeg", 0.9);
    },
  }));

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { pointer: { x: e.clientX, y: e.clientY }, start: offset };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    setOffset(clampOffset({ x: d.start.x + e.clientX - d.pointer.x, y: d.start.y + e.clientY - d.pointer.y }));
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 24 : 8;
    const moves: Record<string, Point> = {
      ArrowLeft: { x: step, y: 0 },
      ArrowRight: { x: -step, y: 0 },
      ArrowUp: { x: 0, y: step },
      ArrowDown: { x: 0, y: -step },
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    setOffset((o) => clampOffset({ x: o.x + move.x, y: o.y + move.y }));
  }

  function onZoom(next: number) {
    setZoom(next);
    setOffset((o) => clampOffset(o, next));
  }

  return (
    <>
      <div
        ref={boxRef}
        tabIndex={0}
        role="application"
        aria-label="Photo crop area. Drag or use arrow keys to reposition."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={onKeyDown}
        className="crop-fit relative mx-auto aspect-square w-full cursor-grab touch-none overflow-hidden rounded-[12px] bg-chip outline-none select-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 active:cursor-grabbing"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL that we draw to a canvas; next/image adds nothing here */}
        <img
          ref={imgRef}
          src={src}
          alt=""
          draggable={false}
          onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          onError={onError}
          className="absolute top-1/2 left-1/2 max-w-none animate-fade-in"
          style={{
            width: natural ? natural.w * scale : "100%",
            height: natural ? natural.h * scale : "100%",
            transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
            opacity: natural ? 1 : 0,
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_9999px_rgb(0_0_0/0.3)]"
          style={{ width: circle, height: circle }}
        />
      </div>

      <div className="mt-5 flex h-5 items-center gap-3.5">
        <Image src="/icons/image-sm.svg" alt="" width={16} height={16} unoptimized className="shrink-0" />
        <input
          type="range"
          aria-label="Zoom"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(e) => onZoom(Number(e.target.value))}
          className="range min-w-0 flex-1"
        />
        <Image src="/icons/image-lg.svg" alt="" width={20} height={20} unoptimized className="shrink-0" />
      </div>
    </>
  );
}
