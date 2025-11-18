import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Button from "../components/Button";
import LogoutButton from "../components/LogoutButton";

const Result = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [resultData, setResultData] = useState({
    result: "draw",
    feedback: "No feedback provided.",
  });

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await axios.get("http://localhost:5000/result/latest", {
          withCredentials: true,
        });
        setResultData({
          result: res.data?.result || "draw",
          feedback: res.data?.feedback || "No feedback provided.",
        });
      } catch (error) {
        console.warn("Unable to load saved result", error);
      }
    };
    fetchResult().finally(() => setLoading(false));
  }, []);

  const { result, feedback } = resultData;

  // Simple color mapping
  const resultColor =
    result === "win"
      ? "text-green-500"
      : result === "loss"
      ? "text-red-500"
      : "text-yellow-500";

  // Result title
  const resultTitle =
    result === "win" ? "Victory!" : result === "loss" ? "Defeat..." : "Draw";


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-white font-monocraft">
        <div className="text-xl mb-4">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-white font-monocraft">
      <div className="absolute top-4 right-4">
        <LogoutButton />
      </div>
      <div className="absolute top-6 right-6">
        <button
          className="bg-white/10 text-white px-3 py-2 rounded-full border border-white/20 backdrop-blur"
          onClick={() => {
            axios.post("http://localhost:5000/logout", {}, { withCredentials: true });
            navigate("/");
          }}
        >
          Logout
        </button>
      </div>
      <h1 className={`text-4xl font-bold mb-4 ${resultColor}`}>{resultTitle}</h1>
      <p className="text-lg whitespace-pre-wrap mb-8">{feedback}</p>

      <div className="flex gap-4">
        <Button label="Back to Home" onAction={() => navigate("/Profile")} />
        <Button label="Retry Debate" onAction={() => navigate("/Difficulty")} />
        <Button label="Use a new Idea" onAction={() => navigate("/Idea")} />
      </div>
    </div>
  );
};

export default Result;
