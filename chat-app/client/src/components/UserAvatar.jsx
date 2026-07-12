const UserAvatar = ({ user, size = 40, showStatus = false }) => {
  const initial = user?.username?.[0]?.toUpperCase() || "?";
  const dim = `${size}px`;

  return (
    <div className="relative shrink-0" style={{ width: dim, height: dim }}>
      <div
        className="flex h-full w-full items-center justify-center rounded-full font-display font-semibold text-white"
        style={{ backgroundColor: user?.avatarColor || "#6C5CE7", fontSize: size * 0.4 }}
      >
        {initial}
      </div>
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-ink-900 ${
            user?.status === "online" ? "bg-wave-500" : "bg-mist-300 dark:bg-ink-600"
          }`}
        />
      )}
    </div>
  );
};

export default UserAvatar;
