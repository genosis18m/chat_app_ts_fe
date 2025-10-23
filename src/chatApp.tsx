import { useEffect, useRef, useState } from "react";

function ChatApp() {
  const [roomId, setRoomId] = useState("");
  const [connectedRoom, setConnectedRoom] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [userCount, setUserCount] = useState(0);

  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8080");

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "chat") {
        setMessages((prev) => [...prev, data.payload.message]);
      }
      if (data.type === "userCount") {
        setUserCount(data.payload.count);
      }
    };

    return () => ws.current?.close();
  }, []);

  const joinRoom = () => {
    if (!roomId) return;
    ws.current?.send(JSON.stringify({ type: "join", payload: { roomId } }));
    setConnectedRoom(roomId);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    ws.current?.send(JSON.stringify({ type: "chat", payload: { message } }));
    setMessage("");
  };

  return (
    <div style={{ padding: "2rem" }}>
      {!connectedRoom ? (
        <div>
          <h2>Join a Room</h2>
          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter room ID"
          />
          <button onClick={joinRoom}>Join</button>
        </div>
      ) : (
        <div>
          <h2>Room: {connectedRoom}</h2>
          <p>Users online: {userCount}</p>

          <div style={{ marginTop: "1rem" }}>
            {messages.map((m, i) => (
              <div key={i}>{m}</div>
            ))}
          </div>

          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message"
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      )}
    </div>
  );
}

export default ChatApp;
