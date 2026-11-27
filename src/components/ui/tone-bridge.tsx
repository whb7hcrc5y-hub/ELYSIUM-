/** Soft gradient hand-over between two section tones (decorative). */
export function ToneBridge({ from, to }: { from: string; to: string }) {
  return (
    <div
      aria-hidden
      className="tone-bridge"
      style={{ ["--bridge-from" as string]: from, ["--bridge-to" as string]: to }}
    />
  );
}
