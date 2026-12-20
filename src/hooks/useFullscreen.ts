import { useCallback, useEffect, useState } from "react";

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [supported, setSupported] = useState(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSupported(Boolean(document.fullscreenEnabled));

    const handleChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    handleChange();

    document.addEventListener("fullscreenchange", handleChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleChange);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenEnabled) {
      setError("Fullscreen is not supported by this browser.");
      return;
    }

    setError(null);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setError("Fullscreen could not be changed. Check browser permissions and try again.");
    }
  }, []);

  return {
    supported,
    isFullscreen,
    toggleFullscreen,
    error,
  };
}
