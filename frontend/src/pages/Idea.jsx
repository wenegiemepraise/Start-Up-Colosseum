import { useNavigate } from "react-router-dom";
import { useEffect, useState} from "react";
import axios from "axios";
import Button from "../components/Button";
import LogoutButton from "../components/LogoutButton";
import ScrollReveal from "scrollreveal";

const Idea = () => {
    const navigate = useNavigate();
    const [ideaName, setIdeaName] = useState('');
    const [idea, setIdea] = useState('')
    const [hasIdea, setHasIdea] = useState(false);
    const [loading, setLoading] = useState(true);

    // Fetch existing idea
    useEffect(() => {
        const checkIdea = async () => {

            try {
                const response = await axios.get(
                    "http://localhost:5000/idea",
                    {
                        withCredentials: true,
                        headers: { "Content-Type": "application/json" },
                    }
                );
                if (response.data?.message?.includes("User has idea set.")) {
                    setHasIdea(true);
                }
            } catch (error) {
                console.error("Error checking idea:", error);
            } finally {
                setLoading(false);
            }
        };
        const revealDots = () => {
            ScrollReveal().reveal(".dot", {
            duration: 600,
            interval: 200,
            reset: true,         // Replays animation when element re-enters viewport
            opacity: 0,
            scale: 0.9,
            easing: "ease-in-out",
            origin: "left",
            distance: "10px",
            });
        };
        revealDots();
        checkIdea();
    }, []);

    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        try {
            const response = await axios.post(
                "http://localhost:5000/idea",
                { idea_name: ideaName, idea: idea },
                {
                    withCredentials: true,
                    headers: { "Content-Type": "application/json" },
                }
            );

            if (response.data?.message?.includes("successfully")) {
                navigate("/Arena");
            } else {
                console.warn("Unexpected response:", response.data);
            }
        } catch (error) {
            console.error("Error submitting idea:", error);
        }
    };


    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-6 text-white font-monocraft">
            <div className="text-xl mb-4">Loading</div>
            <div className="flex space-x-2">
                <span className="dot text-3xl">.</span>
                <span className="dot text-3xl">.</span>
                <span className="dot text-3xl">.</span>
            </div>
            </div>
        );
}

    return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className="absolute top-4 right-4">
        <LogoutButton />
      </div>
      <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-lg w-full relative">
        <h2 className="text-2xl font-monocraft font-bold mb-2">
          {hasIdea ? "You already have an idea!" : "Share your startup idea"}
        </h2>
        <p className="text-sm text-white/80 mb-6">
          {hasIdea
            ? "Do you want to use your existing idea or start a new one?"
            : "Fill out the form below to submit your idea."}
        </p>
        
        {/* If user already has an idea, ask what to do */}
        
        {hasIdea ?  (
          <div className="flex flex-col gap-4">
            <Button
              label="Use existing idea"
              actionType="button"
              onAction={() => navigate("/Arena")}
            />
            <Button
              label="Create new idea"
              actionType="button"
              onAction={() => setHasIdea(false)}
            />
          </div>
        ) :  (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-monocraft mb-2">
                Idea Name
              </label>
              <input
                type="text"
                value={ideaName}
                onChange={(e) => setIdeaName(e.target.value)}
                required
                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg 
                           text-white placeholder-white/50 focus:outline-none focus:border-amber-500"
                placeholder="Enter your idea name"
              />
            </div>

            <div>
              <label className="block text-sm font-monocraft mb-2">
                Describe Your Idea
              </label>
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                required
                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg 
                           text-white placeholder-white/50 focus:outline-none focus:border-amber-500"
                rows={4}
                placeholder="Explain your startup idea"
              />
            </div>

            <div className="pt-4">
              <Button
                  label="Submit Idea"
                  actionType="submit"
                  type="button" // because you are handling submission manually
                  onAction={(actionType, params, e) => handleSubmit(e)}
              />

            </div>
          </form> 
        )} 
      </div>
    </div>
  ); 
};

export default Idea;