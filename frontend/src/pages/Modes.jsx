import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Button from "../components/Button";
import LogoutButton from "../components/LogoutButton";
import axios from "axios";

const Modes = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('');

  const handleSubmit = async (selectedMode) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/mode",
        { mode: selectedMode },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data?.message?.includes("successfully")) {
        navigate("/Idea"); 
      } else {
        console.warn("Unexpected response:", response.data);
      }
    } catch (error) {
      console.error("Error submitting mode:", error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className="absolute top-4 right-4">
        <LogoutButton />
      </div>
      <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-lg w-full relative flex flex-col items-center">
        <h2 className="text-2xl font-monocraft font-bold mb-2">Gamemode!</h2>
        <p className="text-sm text-white/80 mb-6 text-center">
          Select a game mode to do battle in.
        </p>
        <div className="flex flex-col items-center gap-4 w-full">
          {[
            "General Mode",
            "Market Need",
            "Target Audience Mode",
            "Business Model Mode",
            "Technology & Innovation Mode",
            "Go-to-Market & Sales Mode",
            "Legal & Regulatory Mode",
          ].map((mode) => (
            <Button
              key={mode}
              label={mode}
              actionType="button"
              className="w-full max-w-xs" // keeps consistent button width
              onAction={() => {
                setMode(mode);
                handleSubmit(mode);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Modes;
