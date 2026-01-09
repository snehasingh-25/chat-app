import { useState, useEffect, useRef } from "react";

const App = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const roomRef = useRef<HTMLInputElement | null>(null);
  const webSocketRef = useRef<WebSocket | null>(null);

  const [messages, setMessages] = useState<{ from: string; text: string }[]>([]);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    webSocketRef.current = new WebSocket("ws://localhost:3000");
    //jab bhi websocket se message aaya  

    webSocketRef.current.onmessage = (e: MessageEvent) => {
      const data = JSON.parse(e.data);
      if (data.type === "chat") {
        setMessages((prev) => [...prev, { from: data.from, text: data.message }]);
      }
    };

    return () => {
      webSocketRef.current?.close();
    };
  }, []);

  function joinRoom() {
  if (!roomRef.current || roomRef.current.value.trim() === "") return;
  webSocketRef.current?.send(
    JSON.stringify({
      type: "join",
      payload: { name: "Sneha", roomId: roomRef.current.value }
    })
  );
  setJoined(true);
}



  function sendMessage() {
    if (!webSocketRef.current || !inputRef.current) return;
    const message = inputRef.current.value;
    if (message.trim() === "") return;

    webSocketRef.current.send(
      JSON.stringify({
        type: "chat",
        payload: { message },
      })
    );

    setMessages((prev) => [...prev, { from: "You", text: message }]);
    inputRef.current.value = "";
  }

  function handleEnter(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      if (joined) {
        sendMessage();
      } else {
        joinRoom();
      }
    }
  }

  return (
    <div className="h-screen w-screen bg-gray-900 flex flex-col items-center justify-center">
      <div className="w-[380px] h-[600px] bg-gray-800 rounded-2xl shadow-xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 bg-gray-700 text-white text-lg font-semibold flex items-center justify-center">
          Chat App
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.from === "You" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`px-4 py-2 rounded-2xl max-w-[70%] text-sm ${
                  msg.from === "You"
                    ? "bg-red-500 text-white rounded-br-none"
                    : "bg-gray-600 text-white rounded-bl-none"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* Input Box */}
        <div className="p-4 bg-gray-700 flex items-center gap-2">
          {!joined ? (
            <>
              <input
                ref={roomRef}
                type="text"
                placeholder="Enter room ID..."
                onKeyDown={handleEnter}
                className="flex-1 px-4 py-2 rounded-xl bg-gray-600 text-white placeholder-gray-300 focus:outline-none"
              />
              <button
                onClick={joinRoom}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl"
              >
                Join
              </button>
            </>
          ) : (
            <>
              <input
                ref={inputRef}
                type="text"
                placeholder="Type a message..."
                onKeyDown={handleEnter}
                className="flex-1 px-4 py-2 rounded-xl bg-gray-600 text-white placeholder-gray-300 focus:outline-none"
              />
              <button
                onClick={sendMessage}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl"
              >
                Send
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
