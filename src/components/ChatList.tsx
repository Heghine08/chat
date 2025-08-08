// src/components/ChatList.tsx
import React, { useState } from "react";
import useChatList from "../hooks/userChatList";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase";
import { getUserByEmail, getOrCreateDirectChat } from "../lib/chatService";

type Props = { onSelect: (chatId: string) => void };

export default function ChatList({ onSelect }: Props) {
  const [user] = useAuthState(auth);
  const chats = useChatList(user?.uid);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const start = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!user || !email) return;
    setLoading(true);
    const other = await getUserByEmail(email);
    if (!other) { alert("No user with that email"); setLoading(false); return; }
    const chat = await getOrCreateDirectChat(user.uid, other.uid);
    onSelect(chat.id);
    setEmail("");
    setLoading(false);
  };

  return (
    <div style={{ padding: 12, borderRight: "1px solid #ddd", width: 320 }}>
      <form onSubmit={start} style={{ marginBottom: 12 }}>
        <input placeholder="Start chat by email" value={email} onChange={e => setEmail(e.target.value)} />
        <button type="submit" disabled={loading}>Open</button>
      </form>

      <h4>Your chats</h4>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {chats.map(c => (
          <li key={c.id} style={{ marginBottom: 8 }}>
            <button style={{ width: "100%", textAlign: "left" }} onClick={() => onSelect(c.id!)}>
              {c.lastMessage || `Chat ${c.id?.slice(0,6)}`}
              <div style={{ fontSize: 12, color: "#666" }}>{c.updatedAt ? new Date(c.updatedAt.seconds * 1000).toLocaleString() : ""}</div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
