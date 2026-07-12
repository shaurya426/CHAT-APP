import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "./UserAvatar";
import ThemeToggle from "./ThemeToggle";

const Sidebar = ({ conversations, activeId, onSelect, onStartConversation, onlineIds }) => {
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!search.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timeout = setTimeout(async () => {
      const { data } = await api.get(`/users?search=${encodeURIComponent(search)}`);
      setResults(data);
      setSearching(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const otherOf = (conv) => conv.participants.find((p) => p._id !== user._id);

  return (
    <aside className="flex h-full w-full max-w-[340px] flex-col border-r border-mist-200 dark:border-ink-700 bg-white dark:bg-ink-900">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-signal-500">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2">
              <path d="M4 12a8 8 0 1114 5.3L21 19l-2-2.7A8 8 0 014 12z" />
            </svg>
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">ChatWave</span>
        </div>
        <ThemeToggle />
      </div>

      {/* Search */}
      <div className="px-5 pb-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Find someone to message"
          className="w-full rounded-xl border border-mist-200 dark:border-ink-700 bg-mist-50 dark:bg-ink-800 px-3.5 py-2.5 text-sm outline-none placeholder:text-ink-900/40 dark:placeholder:text-mist-100/40 focus:border-signal-400"
        />
      </div>

      {/* Search results OR conversation list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {search.trim() ? (
          <div className="px-3">
            <p className="px-1 pb-2 text-xs font-medium uppercase tracking-wide text-ink-900/40 dark:text-mist-100/40">
              {searching ? "Searching…" : `People (${results.length})`}
            </p>
            {results.map((u) => (
              <button
                key={u._id}
                onClick={() => {
                  onStartConversation(u._id);
                  setSearch("");
                }}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-mist-100 dark:hover:bg-ink-800"
              >
                <UserAvatar user={u} size={38} showStatus />
                <div>
                  <p className="text-sm font-medium">{u.username}</p>
                  <p className="text-xs text-ink-900/40 dark:text-mist-100/40">{u.email}</p>
                </div>
              </button>
            ))}
            {!searching && results.length === 0 && (
              <p className="px-1 py-4 text-sm text-ink-900/40 dark:text-mist-100/40">No one matches "{search}"</p>
            )}
          </div>
        ) : (
          <div className="px-3">
            <p className="px-1 pb-2 text-xs font-medium uppercase tracking-wide text-ink-900/40 dark:text-mist-100/40">
              Conversations
            </p>
            {conversations.length === 0 && (
              <p className="px-1 py-4 text-sm text-ink-900/40 dark:text-mist-100/40">
                Search for a username above to start your first chat.
              </p>
            )}
            {conversations.map((conv) => {
              const other = otherOf(conv);
              const isOnline = onlineIds.has(other?._id);
              return (
                <button
                  key={conv._id}
                  onClick={() => onSelect(conv)}
                  className={`flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors ${
                    activeId === conv._id
                      ? "bg-signal-50 dark:bg-ink-800"
                      : "hover:bg-mist-100 dark:hover:bg-ink-800"
                  }`}
                >
                  <UserAvatar user={{ ...other, status: isOnline ? "online" : "offline" }} size={42} showStatus />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{other?.username}</p>
                    <p className="truncate text-xs text-ink-900/40 dark:text-mist-100/40">
                      {conv.lastMessage || "Say hello 👋"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Current user footer */}
      <div className="flex items-center gap-3 border-t border-mist-200 dark:border-ink-700 px-5 py-4">
        <UserAvatar user={user} size={36} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user.username}</p>
          <p className="truncate text-xs text-wave-500">Online</p>
        </div>
        <button
          onClick={logout}
          aria-label="Log out"
          className="rounded-lg p-2 text-ink-900/50 hover:bg-mist-100 hover:text-ink-900 dark:text-mist-100/50 dark:hover:bg-ink-800 dark:hover:text-mist-100"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
