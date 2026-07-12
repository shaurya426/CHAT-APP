import { useEffect, useRef, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import UserAvatar from "./UserAvatar";

const ChatWindow = ({ conversation, onlineIds }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [peerTyping, setPeerTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const other = conversation.participants.find((p) => p._id !== user._id);
  const isOnline = onlineIds.has(other?._id);

  // Load message history and join the socket room whenever the conversation changes
  useEffect(() => {
    if (!socket) return;
    let active = true;

    api.get(`/conversations/${conversation._id}/messages`).then(({ data }) => {
      if (active) setMessages(data);
    });

    socket.emit("conversation:join", conversation._id);
    socket.emit("message:read", { conversationId: conversation._id });

    return () => {
      active = false;
      socket.emit("conversation:leave", conversation._id);
    };
  }, [conversation._id, socket]);

  // Listen for new messages / typing events
  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (msg) => {
      if (msg.conversation !== conversation._id) return;
      setMessages((prev) => [...prev, msg]);
      if (msg.sender._id !== user._id) {
        socket.emit("message:read", { conversationId: conversation._id });
      }
    };
    const onTyping = ({ userId, isTyping }) => {
      if (userId === other?._id) setPeerTyping(isTyping);
    };

    socket.on("message:new", onNewMessage);
    socket.on("typing:update", onTyping);
    return () => {
      socket.off("message:new", onNewMessage);
      socket.off("typing:update", onTyping);
    };
  }, [socket, conversation._id, other, user._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, peerTyping]);

  const handleChange = (e) => {
    setDraft(e.target.value);
    if (!socket) return;
    socket.emit("typing:start", { conversationId: conversation._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("typing:stop", { conversationId: conversation._id });
    }, 1200);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !socket) return;
    socket.emit("message:send", { conversationId: conversation._id, text: draft });
    setDraft("");
    socket.emit("typing:stop", { conversationId: conversation._id });
  };

  return (
    <div className="flex h-full flex-1 flex-col bg-mist-50 dark:bg-ink-950">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-mist-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-6 py-4">
        <UserAvatar user={{ ...other, status: isOnline ? "online" : "offline" }} size={40} showStatus />
        <div>
          <p className="font-display text-sm font-semibold">{other?.username}</p>
          <p className="text-xs text-ink-900/40 dark:text-mist-100/40">
            {isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-6 py-6">
        {messages.map((m, i) => (
          <MessageBubble
            key={m._id}
            message={m}
            isOwn={m.sender._id === user._id}
            showAvatar={i === 0 || messages[i - 1].sender._id !== m.sender._id}
          />
        ))}
        {peerTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSend} className="flex items-center gap-3 border-t border-mist-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-6 py-4">
        <input
          value={draft}
          onChange={handleChange}
          placeholder={`Message ${other?.username}`}
          className="flex-1 rounded-full border border-mist-200 dark:border-ink-700 bg-mist-50 dark:bg-ink-800 px-5 py-3 text-sm outline-none placeholder:text-ink-900/40 dark:placeholder:text-mist-100/40 focus:border-signal-400"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal-500 text-white transition-transform hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
