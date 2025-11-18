import { useMusic } from "./MusicProvider";

const MusicToggle = () => {
  const { isPlaying, toggleMusic } = useMusic();

  return (
    <button
      onClick={toggleMusic}
      className="fixed top-4 left-4 z-50 bg-white/10 text-white px-3 py-2 rounded-full border border-white/20 backdrop-blur font-monocraft"
    >
      {isPlaying ? "🔊 Music On" : "🔇 Music Off"}
    </button>
  );
};

export default MusicToggle;