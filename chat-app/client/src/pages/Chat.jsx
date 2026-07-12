import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

const Chat = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);
  const [onlineIds, setOnlineIds] = useState(new Set());

  useEffect(() => {
    api.get("/conversations").then(({ data }) => setConversations(data));
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onPresence = ({ userId, status }) => {
      setOnlineIds((prev) => {
        const next = new Set(prev);
        if (status === "online") next.add(userId);
        else next.delete(userId);
        return next;
      });
    };
    socket.on("presence:update", onPresence);
    return () => socket.off("presence:update", onPresence);
  }, [socket]);

  const upsertConversation = (conv) => {
    setConversations((prev) => {
      const exists = prev.find((c) => c._id === conv._id);
      if (exists) return prev.map((c) => (c._id === conv._id ? conv : c));
      return [conv, ...prev];
    });
  };

  const handleStartConversation = async (recipientId) => {
    const { data } = await api.post("/conversations", { recipientId });
    upsertConversation(data);
    setActive(data);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        conversations={conversations}
        activeId={active?._id}
        onSelect={setActive}
        onStartConversation={handleStartConversation}
        onlineIds={onlineIds}
      />
      {active ? (
        <ChatWindow conversation={active} onlineIds={onlineIds} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-mist-50 dark:bg-ink-950 text-center px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-signal-100 dark:bg-ink-800">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6C5CE7" strokeWidth="2">
              <path d="M4 12a8 8 0 1114 5.3L21 19l-2-2.7A8 8 0 014 12z" />
            </svg>
          </div>
          <p className="font-display text-lg font-semibold">Welcome, {user.username}</p>
          <p className="max-w-xs text-sm text-ink-900/50 dark:text-mist-100/50">
            Search for a username in the sidebar to start a new conversation, or pick one from your list.
          </p>
        </div>
      )}
    </div>
  );
};

export default Chat;
