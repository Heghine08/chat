// src/components/Auth.tsx
import React, { useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db, serverTimestamp } from "../firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";

export default function Auth() {
  const [user] = useAuthState(auth);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");

  const onRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const u = cred.user;
    await setDoc(doc(db, "users", u.uid), {
      email,
      displayName,
      photoURL: u.photoURL || null,
      lastSeen: serverTimestamp(),
    });
    await updateProfile(u, { displayName });
  };

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await signInWithEmailAndPassword(auth, email, password);
  };

  const onSignOut = async () => {
    await signOut(auth);
  };

  if (user) {
    return (
      <div style={{ padding: 12 }}>
        <div>Signed in as: {user.displayName || user.email}</div>
        <button onClick={onSignOut}>Sign out</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 12 }}>
      <div style={{ marginBottom: 8 }}>
        <button onClick={() => setMode("login")} disabled={mode === "login"}>Login</button>
        <button onClick={() => setMode("register")} disabled={mode === "register"}>Register</button>
      </div>

      <form onSubmit={mode === "login" ? onLogin : onRegister}>
        {mode === "register" && (
          <div>
            <input placeholder="Display name" value={displayName} onChange={e => setDisplayName(e.target.value)} />
          </div>
        )}
        <div>
          <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button type="submit">{mode === "login" ? "Login" : "Create account"}</button>
      </form>
    </div>
  );
}
