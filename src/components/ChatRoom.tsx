// src/components/ChatRoom.tsx
import React, { useRef, useState } from "react";
import useMessages from "../hooks/useMessages";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase";
import { sendMessage } from "../lib/chatService";

type Props = { chatId?: string };

export default function ChatRoom({ chatId }: Props) {
  const [user] = useAuthState(auth);
  const messages = useMessages(chatId);
  const [text, setText] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const onSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!user || !chatId) return;
    const file = fileRef.current?.files?.[0];
    await sendMessage(chatId, user.uid, text, file);
    setText("");
    if (fileRef.current) fileRef.current.value = "";
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div style={{ flex: 1, padding: 12 }}>
      {!chatId ? <div>Select a chat</div> : (
        <>
          <div style={{ height: 400, overflow: "auto", border: "1px solid #eee", padding: 8 }}>
            {messages.map(m => (
              <div key={m.id} style={{ marginBottom: 10, textAlign: m.senderId === user?.uid ? "right" : "left" }}>
                <div style={{ display: "inline-block", padding: 8, borderRadius: 8, background: m.senderId === user?.uid ? "#daf" : "#eee" }}>
                  <div>{m.text}</div>
                  {m.attachmentURL && <a href={m.attachmentURL} target="_blank" rel="noreferrer">{m.attachmentName}</a>}
                  <div style={{ fontSize: 10, color: "#666" }}>{m.createdAt ? new Date(m.createdAt.seconds * 1000).toLocaleString() : ""}</div>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={onSend} style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <input style={{ flex: 1 }} value={text} onChange={e => setText(e.target.value)} placeholder="Type a message" />
            <input type="file" ref={fileRef} />
            <button type="submit">Send</button>
          </form>
        </>
      )}
    </div>
  );
}
