// src/App.tsx
import React, { useState } from "react";
import Auth from "./components/Auth";
import ChatList from "./components/ChatList";
import ChatRoom from "./components/ChatRoom";

export default function App() {
  const [activeChatId, setActiveChatId] = useState<string | undefined>(undefined);

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{ padding: 12, borderBottom: "1px solid #ddd" }}>
        <h2>Simple Firebase Chat</h2>
        <Auth />
      </header>

      <main style={{ display: "flex", flex: 1 }}>
        <ChatList onSelect={(id) => setActiveChatId(id)} />
        <ChatRoom chatId={activeChatId} />
      </main>
    </div>
  );
}
  