import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import { motion } from "framer-motion";

const Result = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const result = location.state?.result || "draw";
  const feedback = location.state?.feedback || "No feedback received.";

  const resultColor = {
    win: "text-green-400",
    loss: "text-red-400",
    draw: "text-yellow-400",
  }[result] || "text-white";

  const resultTitle = {
    win: "Victory!",
    loss: "Defeat...",
    draw: "Draw",
  }[result];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-white font-monocraft">

      {/* Animated Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-black/40 border border-white/20 rounded-2xl p-8 w-full max-w-2xl shadow-xl backdrop-blur-lg"
      >
        <h1 className={`text-4xl font-bold mb-4 text-center ${resultColor}`}>
          {resultTitle}
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-lg whitespace-pre-wrap leading-relaxed"
        >
          {feedback}
        </motion.p>

        <div className="flex justify-center mt-8 space-x-4">
          <Button
            label="Back to Home"
            onAction={() => navigate("/")}
          />

          <Button
            label="Retry Debate"
            onAction={() => navigate("/Arena")}
          />

          <Button
            label="Use a new Idea"
            onAction={() => navigate("/Idea")}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Result;
