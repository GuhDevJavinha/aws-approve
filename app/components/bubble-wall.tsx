import { cn } from "@/lib/utils";

const GLYPHS: Record<string, readonly string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
};

const GLYPH_WIDTH = 6;
const LINE_HEIGHT = 9;
const PITCH = 28;
const LETTERS = "ABCDE";

function isFilled(lines: readonly string[], column: number, row: number): boolean {
  const line = lines[Math.floor((row - 1) / LINE_HEIGHT)];
  const letter = line?.[Math.floor((column - 1) / GLYPH_WIDTH)];
  if (!letter || column < 1 || row < 1) return false;
  return GLYPHS[letter]?.[(row - 1) % LINE_HEIGHT - 1]?.[(column - 1) % GLYPH_WIDTH] === "1";
}

export function BubbleWall({ lines, className }: { lines: readonly string[]; className?: string }) {
  const columns = Math.max(...lines.map((line) => line.length)) * GLYPH_WIDTH + 1;
  const rows = lines.length * LINE_HEIGHT + 2;
  const cells = Array.from({ length: columns * rows }, (_, index) => ({
    column: index % columns,
    row: Math.floor(index / columns),
  }));

  return (
    <svg
      viewBox={`0 0 ${columns * PITCH} ${rows * PITCH}`}
      role="img"
      aria-label={`Folha de respostas preenchida formando a palavra ${lines.join("").toLowerCase()}`}
      className={cn("block w-full", className)}
    >
      {cells.map(({ column, row }) => {
        const x = column * PITCH + PITCH / 2;
        const y = row * PITCH + PITCH / 2;

        return isFilled(lines, column, row) ? (
          <circle
            key={`${column}-${row}`}
            cx={x}
            cy={y}
            r="12"
            strokeWidth="1.5"
            className="bubble-fill fill-primary stroke-primary"
            style={{ animationDelay: `${200 + column * 22}ms` }}
          />
        ) : (
          <g key={`${column}-${row}`}>
            <circle cx={x} cy={y} r="10.5" strokeWidth="1.5" className="fill-background stroke-border" />
            <text x={x} y={y + 3.6} textAnchor="middle" className="fill-border text-[10px]">
              {LETTERS[column % LETTERS.length]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
