import axios from 'axios';
import { useEffect, useState} from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";

const Arena = () => {
    const navigate = useNavigate();
    const [refute, setRefute] = useState('');
    const [opening, setOpening] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getOpening = async () => {
            try {
                setLoading(true);

                const response = await axios.get(
                    "http://localhost:5000/arena",
                    {
                        withCredentials: true,
                        headers: { "Content-Type": "application/json" },
                    }
                );

                setOpening(response.data?.message);

            } catch (error) {
                console.error(error.response?.data?.message);
            } finally {
                setLoading(false);
            }
        };

        getOpening();
    }, []);

    useEffect(() => {
        const revealDots = () => {
            ScrollReveal().reveal(".dot", {
            duration: 600,
            interval: 200,
            reset: true,         // Replays animation when element re-enters viewport
            opacity: 0,
            scale: 0.9,
            easing: "ease-in-out",
            origin: "bottom",
            distance: "10px",
            });
        };
        revealDots();
    }, []);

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
        <div>Arena</div>
    )
}
export default Arena;