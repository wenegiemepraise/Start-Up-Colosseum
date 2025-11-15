import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Typewriter from "typewriter-effect";

const Arena = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  // Chat messages
  const [messages, setMessages] = useState([]);

  // Input box
  const [message, setMessage] = useState("");

  // Typing indicator
  const [aiTyping, setAiTyping] = useState(false);

  // Round tracker (0 = opening only)
  const [round, setRound] = useState(0);

  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Auto-scroll whenever messages update OR AI starts typing
  useEffect(() => {
    scrollToBottom();
  }, [messages, aiTyping]);

  // Fetch opening statement
  useEffect(() => {
    const getOpening = async () => {
      try {
        const res = await axios.get("http://localhost:5000/arena", {
          withCredentials: true,
        });

        const openingMsg = res.data?.message;

        // Push opening statement
        setMessages([
          {
            sender: "Gladiator",
            text: openingMsg,
            typed: true, // typed so typewriter will run once
          },
        ]);
      } catch (err) {
        console.error(err.response?.data);
      } finally {
        setLoading(false);
      }
    };

    getOpening();
  }, []);

  // Auto-redirect after 5 rounds
  useEffect(() => {
    if (round >= 5) {
      navigate("/result", {
        state: {
          result: verdict.result,
          feedback: verdict.feedback,
        },
       });
    }
  }, [round, navigate]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userText = message;
    setMessage("");

    // Push user's message
    setMessages((prev) => [
      ...prev,
      { sender: "You", text: userText, typed: true },
    ]);

    try {
      setAiTyping(true);

      const res = await axios.post(
        "http://localhost:5000/arena",
        { refute: userText },
        { withCredentials: true }
      );

      const aiResponse = res.data?.ai_response;

      setAiTyping(false);

      // Push AI response and mark typed:false so typewriter animates once
      setMessages((prev) => [
        ...prev,
        { sender: "Gladiator", text: aiResponse, typed: false, typing: true },
      ]);

      // Increase round count
      setRound((prev) => prev + 1);
    } catch (err) {
      console.error(err.response?.data);
      setAiTyping(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-white font-monocraft">
        <div className="text-xl mb-4">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen p-6 text-white font-monocraft">

      {/* ROUND INDICATOR */}
      <div className="text-center text-white/60 mb-4">
        Round {round} / 5
      </div>

      {/* CHAT FEED */}
      <div className="flex-1 w-full max-w-3xl mx-auto space-y-6 mt-4 overflow-y-auto pb-28" style={{ scrollBehavior: "smooth" }}>

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-4 rounded-xl shadow-lg max-w-xl ${
              msg.sender === "You"
                ? "bg-blue-600/40 border border-blue-500/40 self-end text-right ml-auto"
                : "bg-gray-900/80 border border-white/20 self-start text-left mr-auto"
            }`}
          >
            <p className="font-bold text-sm mb-1">{msg.sender}</p>

            {msg.sender === "Gladiator" && msg.typing ? (
              <Typewriter
                onInit={(typewriter) => {
                  typewriter
                    .typeString(msg.text)
                    .callFunction(() => {
                      setMessages((prev) => {
                        const updated = [...prev];
                        updated[i] = { ...updated[i], typing: false };
                        return updated;
                      });
                    })
                    .start();
                }}
                options={{ delay: 32, cursor: "▋", loop: false }}
              />
            ) : (
              <p className="whitespace-pre-wrap">{msg.text}</p>
            )}
          </div>
        ))}

        {/* only one thinking indicator in-feed when appropriate */}
        {(() => {
          const lastMsg = messages[messages.length - 1];
          const showThinkingInFeed = aiTyping && !(lastMsg?.sender === "Gladiator" && lastMsg?.typing);
          return showThinkingInFeed ? (
            <div className="p-4 rounded-xl bg-gray-900/60 border border-white/20 max-w-xl self-start mr-auto">
              <p className="font-bold text-sm mb-1">Gladiator</p>
              <p className="opacity-70 animate-pulse">Gladiator is thinking…</p>
            </div>
          ) : null;
        })()}

        <div ref={chatEndRef} />
      </div>


      {/* INPUT BAR */}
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
