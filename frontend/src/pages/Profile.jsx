import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import LogoutButton from "../components/LogoutButton";
import axios from "axios";

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ username: "", idea_name: "", idea: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:5000/profile", { withCredentials: true });
        setProfile(response.data);
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-white font-monocraft">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <div className="absolute top-4 right-4">
        <LogoutButton />
      </div>
      <div className="bg-black/60 border border-white/10 rounded-3xl p-10 max-w-xl w-full text-white font-monocraft shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Your Profile</h1>
            <p className="text-sm text-white/70">Check out your idea and previous debates in the colosseum!</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between border-b border-white/10 pb-3">
            <span className="text-sm uppercase tracking-wide text-white/60">Username</span>
            <span className="font-semibold text-lg">{profile.username || "—"}</span>
          </div>
          <div className="flex justify-between border-b border-white/10 pb-3">
            <span className="text-sm uppercase tracking-wide text-white/60">Idea Name</span>
            <span className="font-semibold text-lg">{profile.idea_name || "No idea yet"}</span>
          </div>
          <div>
            <p className="text-sm uppercase tracking-wide text-white/60 mb-2">Idea Description</p>
            <div className="bg-white/5 rounded-xl p-4 min-h-[120px] text-sm leading-relaxed">
              {profile.idea || "Enter the colosseum to create your idea."}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 space-x-4">
          <Button
            label="View Previous Debates"
            actionType="navigate"
            params={{ to: "/Debates" }}
            onAction={(type, params) => navigate(params.to)}
          />
          <Button
            label= "Enter the colosseum"
            actionType="navigate"
            params={{ to: "/Difficulty" }}
            onAction={(type, params) => navigate(params.to)}
          />
        </div>
      </div>
    </div>
  );
};

export default Profile;