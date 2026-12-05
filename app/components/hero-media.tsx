import { useRef, useState } from "react";

const STALL_TIMEOUT_MS = 4000;

export function HeroMedia({
  videoSrc,
  fallbackSrc,
  alt,
  className,
}: {
  videoSrc: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const stallTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearStallTimer() {
    if (stallTimer.current) {
      clearTimeout(stallTimer.current);
      stallTimer.current = null;
    }
  }

  function startStallTimer() {
    clearStallTimer();
    stallTimer.current = setTimeout(() => setFailed(true), STALL_TIMEOUT_MS);
  }

  if (failed) {
    return <img src={fallbackSrc} alt={alt} className={className} />;
  }

  return (
    <video
      autoPlay
      muted
      loop
      playsInline
      poster={fallbackSrc}
      className={className}
      onError={() => setFailed(true)}
      onWaiting={startStallTimer}
      onStalled={startStallTimer}
      onPlaying={clearStallTimer}
      onCanPlay={clearStallTimer}
    >
      <source src={videoSrc} type="video/mp4" />
      <img src={fallbackSrc} alt={alt} className={className} />
    </video>
  );
}
