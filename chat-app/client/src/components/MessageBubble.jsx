import UserAvatar from "./UserAvatar";

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const MessageBubble = ({ message, isOwn, showAvatar }) => {
  return (
    <div className={`flex items-end gap-2 animate-fade-in-up ${isOwn ? "flex-row-reverse" : ""}`}>
      <div className="w-8">{!isOwn && showAvatar && <UserAvatar user={message.sender} size={32} />}</div>
      <div
        className={`max-w-[70%] px-4 py-2.5 text-[15px] leading-relaxed shadow-sm ${
          isOwn
            ? "bg-signal-500 text-white rounded-bubble rounded-br-md"
            : "bg-white dark:bg-ink-800 text-ink-900 dark:text-mist-100 rounded-bubble rounded-bl-md"
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <span
          className={`mt-1 block text-[11px] ${
            isOwn ? "text-signal-50/70" : "text-ink-900/40 dark:text-mist-100/40"
          }`}
        >
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
};

export default MessageBubble;
