import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000"; // Backend URL

export default function App() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  // Fetch conversations on load
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await axios.get(`${API}/conversations`);
        setConversations(res.data);
        if (res.data.length > 0) setSelected(res.data[0]);
      } catch (err) {
        console.error("Error fetching conversations:", err);
      }
    };
    fetchConversations();
  }, []);

  // Scroll to bottom on message change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selected]);

  // Send a new message
  const sendMessage = async () => {
    if (!selected || !text) return;
    try {
      await axios.post(`${API}/send`, {
        wa_id: selected._id,
        name: selected.name,
        text,
      });
      setText("");
      const updated = await axios.get(`${API}/conversations`);
      setConversations(updated.data);
      const updatedSelected = updated.data.find(c => c._id === selected._id);
      setSelected(updatedSelected);
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  return (
    <div className="whatsapp">
      {/* Sidebar */}
      <div className="sidebar">
        {conversations.map(c => (
          <div
            key={c._id}
            className={selected?._id === c._id ? "active" : ""}
            onClick={() => setSelected(c)}
          >
            <div className="avatar">{c.name.charAt(0)}</div>
            <b>{c.name}</b>
          </div>
        ))}
      </div>

      {/* Chat area */}
      <div className="chat">
        {selected ? (
          <>
            <div className="messages">
              {selected.messages.map((m, i) => (
                <div key={i} className={`bubble ${m.status}`}>
                  {m.text} <span>{m.status}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="input">
              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Type a message..."
                onKeyDown={e => e.key === "Enter" && sendMessage()}
              />
              <button onClick={sendMessage}>Send</button>
            </div>
          </>
        ) : (
          <p>Select a conversation</p>
        )}
      </div>
    </div>
  );
}
