import { useSearchParams, useNavigate } from 'react-router-dom';
import Button from '../components/Button';

const Form = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const formType = searchParams.get('type') || 'login';
    const isLogin = formType === 'login';

    const handleSubmit = (e) => {
        e.preventDefault();
        // Handle form submission based on type
        console.log(`Handling ${formType} submission`);
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-6">
            <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-md w-full">
                <h2 className="text-2xl font-monocraft font-bold mb-2">
                    {isLogin ? 'Welcome Back' : 'Join the Arena'}
                </h2>
                <p className="text-sm text-white/80 mb-6">
                    {isLogin 
                        ? 'Enter your credentials to continue your journey'
                        : 'Create your account to begin your startup adventure'
                    }
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-monocraft mb-2">Username</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg 
                                     text-white placeholder-white/50 focus:outline-none focus:border-amber-500"
                            placeholder="Enter your username"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-monocraft mb-2">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg 
                                     text-white placeholder-white/50 focus:outline-none focus:border-amber-500"
                            placeholder="Enter your password"
                        />
                    </div>

                    {!isLogin && (
                        <div>
                            <label className="block text-sm font-monocraft mb-2">Confirm Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg 
                                         text-white placeholder-white/50 focus:outline-none focus:border-amber-500"
                                placeholder="Confirm your password"
                            />
                        </div>
                    )}

                    <div className="pt-4">
                        <Button
                            label={isLogin ? 'Log In' : 'Sign Up'}
                            actionType="submit"
                            onAction={(type) => handleSubmit()}
                        />
                    </div>

                    <div className="mt-4 text-center">
                        <button
                            type="button"
                            onClick={() => navigate(`/Form?type=${isLogin ? 'signup' : 'login'}`)}
                            className="text-sm text-white/70 hover:text-white transition-colors"
                        >
                            {isLogin 
                                ? "Don't have an account? Sign up" 
                                : "Already have an account? Log in"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Form;