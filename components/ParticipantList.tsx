import type { Participant } from "@/lib/db";

export default function ParticipantList({
  participants,
}: {
  participants: Participant[];
}) {
  const adults = participants.filter((p) => p.kind === "adult");
  const children = participants.filter((p) => p.kind === "child");

  return (
    <div className="flex flex-col gap-2">
      {adults.length > 0 && (
        <div>
          <span className="text-[0.7rem] font-bold uppercase tracking-wide text-festa-brown-soft">
            🧑 Adulto{adults.length === 1 ? "" : "s"} ({adults.length})
          </span>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {adults.map((p) => (
              <li
                key={p.id}
                className="chip bg-[#eef5f0] text-festa-green border border-[#cfe3d4]"
              >
                {p.name}
              </li>
            ))}
          </ul>
        </div>
      )}
      {children.length > 0 && (
        <div>
          <span className="text-[0.7rem] font-bold uppercase tracking-wide text-festa-brown-soft">
            🧒 Criança{children.length === 1 ? "" : "s"} ({children.length})
          </span>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {children.map((p) => (
              <li
                key={p.id}
                className="chip bg-[#fdf1e7] text-festa-orange border border-[#f3d9c0]"
              >
                {p.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
