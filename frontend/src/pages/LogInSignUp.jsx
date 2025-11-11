import Button from '../components/Button';
import { useNavigate } from 'react-router-dom';

const LogInSignUp = () => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center justify-center min-h-screen p-6">
            <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-lg w-full">
                <h2 className="text-2xl font-monocraft font-bold mb-2">Begin your quest!</h2>
                <p className="text-sm text-white/80 mb-6">Log in to your account or create a new one to join the arena.</p>

                <div className="flex gap-4">
                    {['Log In', 'Sign Up'].map((action) => (
                        <div key={action} className="flex-1">
                            <Button
                            label={action}
                            actionType="navigate"
                            params={{ to: `/Form?type=${action.toLowerCase().replace(' ', '')}` }}
                            onAction={(type, params) => navigate(params.to)}
                        />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default LogInSignUp;