"use client";

import { useEffect, useState } from "react";

export function useCountUp(end: number, active: boolean, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) {
      setValue(0);
      return;
    }

    let startTime: number | null = null;
    let frame = 0;

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(Math.round(eased * end));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, duration, end]);

  return value;
}

export function parseNumericValue(value: string | number): { number: number; prefix: string; suffix: string } | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return { number: value, prefix: "", suffix: "" };
  }

  const match = String(value).match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;

  const number = Number(match[2]);
  if (!Number.isFinite(number)) return null;

  return { number, prefix: match[1], suffix: match[3] };
}
