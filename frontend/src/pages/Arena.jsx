import axios from "axios";
import { useEffect, useRef, useState } from "react";
import Button from "../components/Button";
import Typewriter from "typewriter-effect";
import { useNavigate } from "react-router-dom";

const TOTAL_ROUNDS = 5;

const Arena = () => {
  const navigate = useNavigate();

  // UI + chat state
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [aiTyping, setAiTyping] = useState(false);

  // Debate tracking (for verdict)
  const [aiRefutes, setAiRefutes] = useState([]);
  const [userResponses, setUserResponses] = useState([]);
  const [round, setRound] = useState(1);

  // Auto-scroll
  const chatEndRef = useRef(null);
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages, aiTyping]);

  // Fetch opening statement
  useEffect(() => {
    const getOpening = async () => {
      try {
        const res = await axios.get("http://localhost:5000/arena", {
          withCredentials: true,
        });

        const openingMsg = res.data?.message;

        setMessages([{ sender: "Gladiator", text: openingMsg }]);
        setAiRefutes([openingMsg]);
      } catch (err) {
        console.error(err.response?.data);
      } finally {
        setLoading(false);
      }
    };
    getOpening();
  }, []);

  // Send user message
  const handleSend = async () => {
  if (!message.trim()) return;

  const userText = message;
  setMessage("");

  // Add user message
  setMessages(prev => [...prev, { sender: "You", text: userText }]);
  setUserResponses(prev => [...prev, userText]); // keep track of user inputs

  try {
    setAiTyping(true);

    const res = await axios.post(
      "http://localhost:5000/arena",
      { refute: userText },
      { withCredentials: true }
    );

    const aiResponse = res.data?.ai_response;

    // Add AI response
    setMessages(prev => [...prev, { sender: "Gladiator", text: aiResponse }]);
    setAiRefutes(prev => [...prev, aiResponse]); // track AI responses

    setAiTyping(false); // stop typing indicator

    // Handle round increment or finish
    if (round < TOTAL_ROUNDS) {
      setRound(prev => prev + 1);
    } else {
      // Navigate to result page WITHOUT showing Gladiator typing
      const verdictRes = await axios.post(
        "http://localhost:5000/result",
        {
          refutes: [...aiRefutes, aiResponse],
          responses: [...userResponses, userText]
        },
        { withCredentials: true }
      );

      navigate("/Result", {
        state: {
          verdict: verdictRes.data.message,
          refutes: [...aiRefutes, aiResponse],
          responses: [...userResponses, userText]
        },
      });
    }

  } catch (err) {
    console.error(err.response?.data);
    setAiTyping(false);
  }
};


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-white font-monocraft">
        <div className="text-xl mb-4">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen p-6 text-white font-monocraft">

      {/* Round Counter */}
      <div className="text-center text-lg font-bold mb-4">
        Round {round} / {TOTAL_ROUNDS}
      </div>

      {/* Back to Profile */}
      <div className="absolute top-4 right-4">
              <Button
                label="Back to Profile"
                actionType="navigate"
                params={{ to: "/Profile" }}
                onAction={(type, params) => navigate(params.to)}
              />
      </div>

      {/* Chat Feed */}
      <div className="flex-1 w-full max-w-3xl mx-auto space-y-6 mt-2 overflow-y-auto pb-32">

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-4 rounded-xl shadow-lg max-w-xl ${
              msg.sender === "You"
                ? "bg-blue-600/30 border border-blue-500/40 self-end text-right ml-auto"
                : "bg-gray-900/60 border border-white/20 self-start text-left mr-auto"
            }`}
          >
            <p className="font-bold text-sm mb-1">{msg.sender}</p>

            {msg.sender === "Gladiator" ? (
              <Typewriter
                options={{ delay: 28, cursor: "▋" }}
                onInit={(typewriter) => {
                  typewriter.typeString(msg.text)
                    .callFunction(() => {
                      scrollToBottom();
                    })
                    .start();
                }}
              />
            ) : (
              <p className="whitespace-pre-wrap">{msg.text}</p>
            )}
          </div>
        ))}

        {/* AI Typing Indicator */}
        {aiTyping && (
          <div className="p-4 rounded-xl bg-gray-900/60 border border-white/20 max-w-xl self-start mr-auto">
            <p className="font-bold text-sm mb-1">Gladiator</p>
            <p className="opacity-70 animate-pulse">Gladiator is thinking…</p>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <div className="w-full max-w-3xl mx-auto mt-6 flex items-center space-x-3 fixed bottom-6 left-1/2 -translate-x-1/2">
        <input
          className="flex-1 p-3 rounded-lg bg-black/40 border border-white/20 text-white"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />

        <Button
          label="Send"
          disabled={message.trim() === ""}
          onAction={handleSend}
        />
      </div>
    </div>
  );
};

export default Arena;
