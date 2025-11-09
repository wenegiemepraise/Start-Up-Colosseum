import Button from "../components/Button";
import { useNavigate } from 'react-router-dom';

const Welcome = () => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center justify-center min-h-screen p-6">
            <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-md mx-auto">
                <h1 className="text-4xl font-monocraft mb-6 border-b border-white/20 pb-2">
                    Welcome to the Start-Up Colosseum
                </h1>
                <p className="text-xl font-monocraft mb-8">
                    Test your idea in the arena of innovation!
                </p>
                <div className="flex justify-center">
                    <Button 
                        label="Get Started"
                        actionType="navigate"
                        params={{ to: '/LoginSignUp' }}
                        onAction={(type, params) => {
                            navigate(params.to);
                        }}
                    />
                </div>
            </div>
        </div>
    )
}

export default Welcome;