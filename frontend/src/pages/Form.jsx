import { useSearchParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Button from '../components/Button';
import axios from 'axios';

const Form = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const formType = searchParams.get('type') || 'login';
    const isLogin = formType === 'login';
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [error, setError] = useState('');
    const handleSubmit = async (e) => {
        if (e && typeof e.preventDefault === 'function') {
            e.preventDefault();
        }
        setError('');
        if (!isLogin && password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        try {
            const response = await axios.post(
                isLogin ? 'http://localhost:5000/login' : 'http://localhost:5000/signup',
                { username, password },
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                    }
                }
            );
            if (!isLogin && response.data && response.data.message && response.data.message.includes('success')) {
                navigate('/Difficulty');
            } else if (isLogin && response.data && response.data.message && response.data.message.includes('Welcome')) {
                navigate('/Difficulty');
            } else if (response.data && response.data.message) {
                setError(response.data.message);
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error during form submission.';
            setError(errorMessage);
            console.error('Error during form submission:', error);
        }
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
                    {error && (
                        <div className="text-red-400 text-sm font-monocraft mb-2">{error}</div>
                    )}
                    <div>
                        <label className="block text-sm font-monocraft mb-2">Username</label>
                        <input
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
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
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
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
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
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
                            onAction={(type, params, e) => handleSubmit(e)}
                            type="button"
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