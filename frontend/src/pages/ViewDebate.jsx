import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Button from "../components/Button";

const ViewDebate = () => {
  const { debateId } = useParams();
  const navigate = useNavigate();
  const [debate, setDebate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDebate = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/debates/${debateId}`, {
          withCredentials: true,
        });
        setDebate(response.data);
      } catch (error) {
        console.error("Failed to load debate", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDebate();
  }, [debateId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6 font-monocraft text-white">
        Loading debate…
      </div>
    );
  }

  if (!debate) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 font-monocraft text-white">
        <p>No debate found.</p>
        <Button label="Back to debates" actionType="navigate" params={{ to: "/Debates" }} onAction={(type, params) => navigate(params.to)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white font-monocraft p-6">
      <div className="max-w-5xl mx-auto bg-black/70 border border-white/10 rounded-3xl p-8 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-white/50">{new Date(debate.created_at).toLocaleString()}</p>
            <h1 className="text-3xl font-bold">{debate.gamemode}</h1>
            <p className="text-sm text-white/60">Difficulty: {debate.difficulty || "Medium"}</p>
          </div>
          <Button label="Back to debates" actionType="navigate" params={{ to: "/Debates" }} onAction={(type, params) => navigate(params.to)} />
        </div>

        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-white/60">Verdict</p>
          <p className="text-2xl font-semibold text-white/90">{debate.result || "draw"}</p>
          <p className="text-sm text-white/70">{debate.feedback || "No feedback captured."}</p>
        </div>

        <div className="bg-white/5 rounded-2xl p-5 text-sm leading-relaxed whitespace-pre-wrap">
          {debate.full_conversation}
        </div>
      </div>
    </div>
  );
};

export default ViewDebate;