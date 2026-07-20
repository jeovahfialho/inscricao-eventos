const COLORS = ["#c2402a", "#f6b23c", "#3e7c4f", "#2e6f95", "#e07b39"];

export default function Bandeirinhas() {
  const flags = Array.from({ length: 24 });
  return (
    <div className="overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 960 34"
        preserveAspectRatio="xMidYMin slice"
        className="w-full h-7 block"
      >
        <line x1="0" y1="2" x2="960" y2="2" stroke="#7a5c42" strokeWidth="2" />
        {flags.map((_, i) => {
          const x = i * 40;
          return (
            <polygon
              key={i}
              points={`${x},2 ${x + 40},2 ${x + 20},32`}
              fill={COLORS[i % COLORS.length]}
            />
          );
        })}
      </svg>
    </div>
  );
}
