import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Button from "../components/Button";
import LogoutButton from "../components/LogoutButton";
import axios from "axios";

const Difficulty = () => {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState('');

  const handleSubmit = async (selectedDifficulty) => {
    try {
      const response = await axios.post(
        'http://localhost:5000/difficulty',
        { difficulty: selectedDifficulty },
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (response.data?.message?.includes("successfully")) {
        navigate('/Modes');
      } else {
        console.warn('Unexpected response:', response.data);
      }
    } catch (error) {
      console.error('Error submitting difficulty:', error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className="absolute top-4 right-4">
              <LogoutButton />
      </div>
      <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-lg w-full">
        <h2 className="text-2xl font-monocraft font-bold mb-2">Choose your difficulty!</h2>
        <p className="text-sm text-white/80 mb-6">
          Select a difficulty level to begin your quest in the arena.
        </p>

        <div className="flex gap-4">
          {['Easy', 'Medium', 'Hard'].map((difficulty) => (
            <div key={difficulty} className="flex-1">
              <Button
                label={difficulty}
                actionType="button"
                onAction={() => {
                  setDifficulty(difficulty);
                  handleSubmit(difficulty);
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Difficulty;
