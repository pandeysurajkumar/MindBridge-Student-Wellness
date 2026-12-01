export function Spinner({ label = 'Loading MindBridge...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div
        className="h-9 w-9 animate-spin rounded-full border-3 border-[#256D85]/20 border-t-[#256D85]"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-[#142D4E]/70">{label}</p>
    </div>
  );
}
