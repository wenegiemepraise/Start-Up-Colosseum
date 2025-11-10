import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Button from "../components/Button";
import axios from "axios";

const Difficulty = () => {
    const navigate = useNavigate();
    const  [difficulty, setDifficulty] = useState('');
    const handleSubmit = async () => {
        try {
            const respone = await axios.post('http://localhost:5000/difficulty',
            {difficulty},
            {
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            if (respone.data && respone.data.message && respone.data.message.includes('"Difficulty set successfully."')) {
                navigate('/Modes');
            }
        } catch (error) {
            console.error("Error submitting difficulty:", error);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-6">
            <div className="bg-black/30 backdrop-blur-sm text-white p-8 rounded-xl shadow-lg max-w-lg w-full">
                <h2 className="text-2xl font-monocraft font-bold mb-2">Choose your difficulty!</h2>
                <p className="text-sm text-white/80 mb-6">Select a difficulty level to begin your quest in the arena.</p>
        
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Button
                            label="Easy"
                            actionType="navigate"
                            params={{ to: '/Modes' }}
                            value={difficulty}
                            onClick = {() => setDifficulty('easy')}
                            onAction={(type, params) => navigate(params.to)}    
                        />
                    </div>
                    <div className="flex-1">
                        <Button
                            label="Medium"
                            actionType="navigate"
                            params={{ to: '/Form?type=signup' }}
                            value={difficulty}
                            onClick = {() => setDifficulty('medium')}
                            onAction={(type, params) => navigate(params.to)}
                        />
                    </div>
                    <div className="flex-1">
                        <Button
                            label="Hard"
                            actionType="navigate"
                            params={{ to: '/Form?type=signup' }}
                            value={difficulty}
                            onClick = {() => setDifficulty('hard')}
                            onAction={(type, params) => navigate(params.to)}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
        
}
export default Difficulty;