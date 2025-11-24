import Button from "../components/Button";
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { a } from "framer-motion/client";

const Welcome = () => {
    const navigate = useNavigate();
    const clearSession = () => {
        axios.post("http://localhost:5000/welcome", {}, { withCredentials: true })
    }

    return (
        <div className="flex items-center justify-center min-h-screen p-6">
            <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-md mx-auto">
                <h1 className="text-3xl font-monocraft mb-6 border-b border-white/20 pb-2">
                    Welcome to the Start-Up Colosseum
                </h1>
                <p className="text-white/80 mb-8">
                    Test your idea in the arena of innovation!
                </p>
                <div className="flex justify-center">
                    <Button 
                        label="Get Started"
                        actionType="navigate"
                        params={{ to: '/LoginSignUp' }}
                        onAction={async (type, params) => {
                            await clearSession();
                            navigate(params.to);
                        }}
                    />
                </div>
            </div>
        </div>
    )
}

export default Welcome;