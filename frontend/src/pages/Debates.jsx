import { useState, useEffect } from "react";
import axios from "axios";
import Button from "../components/Button";
import { useNavigate } from "react-router-dom";

const Debates = () => {
    const navigate = useNavigate();
    const [debates, setDebates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDebates = async () => {
            try {
                const response = await axios.get("http://localhost:5000/debates", {
                    withCredentials: true,
                });
                setDebates(response.data.debates || []);
            } catch (error) {
                console.error("Failed to load debates", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDebates();
    }, []);

    return (
        <div className="min-h-screen p-6 text-white font-monocraft">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold mb-1">Your Past Debates</h1>
                        <p className="text-sm text-white/70">Review result, difficulty, and feedback for each completed session.</p>
                    </div>
                    <Button label="Back to Profile" actionType="navigate" params={{ to: "/Profile" }} onAction={(type, params) => navigate(params.to)} />
                </div>

                {loading ? (
                    <div className="text-center text-white/70">Loading debates…</div>
                ) : debates.length === 0 ? (
                    <div className="bg-white/5 rounded-2xl p-8 text-center text-white/70">
                        No debates recorded yet. Battle in the colosseum to populate this page!
                    </div>
                ) : (
                    debates.map((debate) => (
                        <div key={debate.id} className="bg-black/40 border border-white/10 rounded-2xl p-6 space-y-3 shadow-lg">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-sm uppercase tracking-[0.25em] text-white/50">{new Date(debate.created_at).toLocaleString()}</p>
                                    <h2 className="text-2xl font-semibold">{debate.gamemode}</h2>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${debate.result === "win" ? "bg-green-500/20 text-green-300" : debate.result === "loss" ? "bg-red-500/20 text-red-300" : "bg-yellow-500/20 text-yellow-300"}`}>
                                    {debate.result || "draw"}
                                </span>
                            </div>
                            <p className="text-sm font-semibold">Difficulty: {debate.difficulty || "Medium"}</p>
                            <p className="text-sm leading-relaxed text-white/100">{debate.feedback || "No feedback captured."}</p>
                            <div
                                className="text-xs text-white/50 bg-white/5 rounded-lg p-3 whitespace-pre-wrap cursor-pointer hover:bg-white/10 transition"
                                onClick={() => navigate(`/debate/${debate.id}`)}
                            >
                                {debate.snippet}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Debates;