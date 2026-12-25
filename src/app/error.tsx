"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-3 py-16">
      <h1 className="font-heading text-3xl">पात्रो लोड हुन सकेन</h1>
      <p className="text-muted-foreground">सर्भरसँग सम्पर्क हुन सकेन।</p>
      <Button onClick={reset}>फेरि प्रयास गर्नुहोस्</Button>
    </div>
  );
}
