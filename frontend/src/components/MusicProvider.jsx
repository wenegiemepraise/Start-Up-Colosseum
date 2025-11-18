import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

const MusicContext = createContext({ isPlaying: false, toggleMusic: () => {} });

const MUSIC_SRC = "../muscic/welcome.mp3";

export const MusicProvider = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(() => {
    const stored = localStorage.getItem("music-playing");
    return stored === "true";
  });
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio(MUSIC_SRC);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.45;

    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying((prev) => !prev);
  };

  useEffect(() => {
    localStorage.setItem("music-playing", isPlaying ? "true" : "false");
  }, [isPlaying]);

  const value = useMemo(() => ({ isPlaying, toggleMusic }), [isPlaying]);

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
};

export const useMusic = () => useContext(MusicContext);