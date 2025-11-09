import Button from '../components/Button';
import { useNavigate } from 'react-router-dom';

const LogInSignUp = () => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center justify-center min-h-screen p-6">
            <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-lg w-full">
                <h2 className="text-2xl font-monocraft font-bold mb-2">Welcome back</h2>
                <p className="text-sm text-white/80 mb-6 font-monocraft">Log in to your account or create a new one to join the arena.</p>

                <div className="flex gap-4">
                    <div className="flex-1">
                        <Button
                            label="Log In"
                            actionType="navigate"
                            params={{ to: '/Form?type=login' }}
                            onAction={(type, params) => navigate(params.to)}
                        />
                    </div>
                    <div className="flex-1">
                        <Button
                            label="Sign Up"
                            actionType="navigate"
                            params={{ to: '/Form?type=signup' }}
                            onAction={(type, params) => navigate(params.to)}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default LogInSignUp;