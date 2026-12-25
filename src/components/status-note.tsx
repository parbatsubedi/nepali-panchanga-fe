import type { CalendarStatus } from "@/lib/api/types";

const notes: Partial<Record<CalendarStatus, string>> = {
  provisional: "गणना गरिएको मिति — आधिकारिक पात्रोसँग रुजु गरिएको छैन। महिनाको सीमा एक दिन फरक पर्न सक्छ।",
  disputed: "यो वर्षको महिनाका दिनहरूमा स्रोतहरूबीच मतभेद छ।",
};

export function StatusNote({ status }: { status: CalendarStatus }) {
  const note = notes[status];
  if (!note) return null;
  return (
    <p role="note" className="border-l-2 border-primary py-1 pl-3 text-sm text-muted-foreground">
      {note}
    </p>
  );
}
