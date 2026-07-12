// Signature micro-element: three bars pulsing like a waveform, echoing the "ChatWave" idea
const TypingIndicator = () => (
  <div className="flex items-center gap-1 pl-10">
    <div className="flex items-end gap-[3px] h-4 bg-white dark:bg-ink-800 px-3 py-2 rounded-bubble rounded-bl-md shadow-sm">
      <span className="w-[3px] h-2 bg-signal-500 rounded-full animate-wave1" />
      <span className="w-[3px] h-3 bg-signal-500 rounded-full animate-wave2" />
      <span className="w-[3px] h-2 bg-signal-500 rounded-full animate-wave3" />
    </div>
  </div>
);

export default TypingIndicator;
