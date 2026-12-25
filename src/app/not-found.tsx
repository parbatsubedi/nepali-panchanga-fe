import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-3 py-16">
      <h1 className="font-heading text-3xl">यो मिति फेला परेन</h1>
      <p className="text-muted-foreground">पात्रोमा वि.सं. १९७५ देखि २१०० सम्मका मिति छन्।</p>
      <Link href="/" className="underline underline-offset-4">
        आजको पात्रो
      </Link>
    </div>
  );
}
