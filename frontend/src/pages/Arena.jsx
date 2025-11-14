import axios from "axios";
import { useEffect, useState, useRef } from "react";
import Button from "../components/Button";
import Typewriter from "typewriter-effect";

const Arena = () => {
  const [loading, setLoading] = useState(true);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  // AI typing indicator
  const [aiTyping, setAiTyping] = useState(false);

  // Auto-scroll ref
  const bottomRef = useRef(null);

  // Auto-scroll whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiTyping]);

  // Fetch opening statement
  useEffect(() => {
    const getOpening = async () => {
      try {
        const res = await axios.get("http://localhost:5000/arena", {
          withCredentials: true,
        });

        const openingMsg = res.data?.message;

        // First AI message → typewriter enabled
        setMessages([
          { sender: "Gladiator", text: openingMsg, typing: true },
        ]);

      } catch (err) {
        console.error(err.response?.data);
      } finally {
        setLoading(false);
      }
    };

    getOpening();
  }, []);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userText = message;
    setMessage("");

    // Add user message
    setMessages(prev => [...prev, { sender: "You", text: userText }]);

    try {
      setAiTyping(true);

      const res = await axios.post(
        "http://localhost:5000/arena",
        { refute: userText },
        { withCredentials: true }
      );

      const aiResponse = res.data?.ai_response;

      setAiTyping(false);

      // Add Gladiator ONLY AFTER the API returns
      setMessages(prev => [
        ...prev,
        { sender: "Gladiator", text: aiResponse, typing: true }
      ]);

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

      {/* Chat Feed */}
      <div className="flex-1 w-full max-w-3xl mx-auto space-y-6 mt-8 overflow-y-auto pb-32">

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

            {/* === AI TYPEWRITER MESSAGE === */}
            {msg.sender === "Gladiator" ? (
              msg.typing ? (
                <Typewriter
                  onInit={(typewriter) => {
                    typewriter
                      .typeString(msg.text)
                      .callFunction(() => {
                        // After typing finishes, freeze message
                        setMessages((prev) => {
                          const updated = [...prev];
                          updated[i] = { ...updated[i], typing: false };
                          return updated;
                        });
                      })
                      .start();
                  }}
                  options={{
                    delay: 35,
                    cursor: "▋",
                    loop: false,
                  }}
                />
              ) : (
                <p className="whitespace-pre-wrap">{msg.text}</p>
              )
            ) : (
              <p className="whitespace-pre-wrap">{msg.text}</p>
            )}
          </div>
        ))}

        {/* === AI Typing Indicator === */}
        {aiTyping && (
          <div className="p-4 rounded-xl bg-gray-900/80 border border-white/20 max-w-xl self-start mr-auto">
            <p className="font-bold text-sm mb-1">Gladiator</p>
            <p className="opacity-70 animate-pulse">Gladiator is thinking…</p>
          </div>
        )}

        <div ref={bottomRef}></div>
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
