"use client";

import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { RoomEvent, Track, type Participant } from "livekit-client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CallSession } from "@/lib/secure/call";

function Tile({ participant, name, local }: { participant: Participant; name: string; local: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const camera = participant.getTrackPublication(Track.Source.Camera);
  const microphone = participant.getTrackPublication(Track.Source.Microphone);
  const cameraTrack = camera?.isMuted ? undefined : camera?.track;
  const microphoneTrack = local ? undefined : microphone?.track;

  useEffect(() => {
    const element = video.current;
    if (!cameraTrack || !element) return;
    cameraTrack.attach(element);
    return () => void cameraTrack.detach(element);
  }, [cameraTrack]);

  useEffect(() => {
    const element = audio.current;
    if (!microphoneTrack || !element) return;
    microphoneTrack.attach(element);
    return () => void microphoneTrack.detach(element);
  }, [microphoneTrack]);

  return (
    <figure className="relative aspect-video overflow-hidden rounded-md border bg-muted">
      {cameraTrack ? (
        <video ref={video} playsInline muted className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center font-heading text-3xl">{name.slice(0, 1).toUpperCase()}</div>
      )}
      {!local && <audio ref={audio} autoPlay />}
      <figcaption className="absolute bottom-0 left-0 bg-background/80 px-2 py-0.5 text-xs">{name}</figcaption>
    </figure>
  );
}

export function CallPanel({
  session,
  names,
  canEnd,
  onLeave,
  onEnd,
}: {
  session: CallSession;
  /** Device id to username. */
  names: Record<string, string>;
  canEnd: boolean;
  onLeave: () => void;
  onEnd: () => void;
}) {
  const { room } = session;
  const [, setTick] = useState(0);

  useEffect(() => {
    const redraw = () => setTick((tick) => tick + 1);
    const events = [
      RoomEvent.ParticipantConnected,
      RoomEvent.ParticipantDisconnected,
      RoomEvent.TrackSubscribed,
      RoomEvent.TrackUnsubscribed,
      RoomEvent.TrackMuted,
      RoomEvent.TrackUnmuted,
      RoomEvent.LocalTrackPublished,
      RoomEvent.LocalTrackUnpublished,
    ] as const;
    events.forEach((event) => room.on(event, redraw));
    room.on(RoomEvent.Disconnected, onLeave);
    redraw();
    return () => {
      events.forEach((event) => room.off(event, redraw));
      room.off(RoomEvent.Disconnected, onLeave);
    };
  }, [room, onLeave]);

  const me = room.localParticipant;
  const canPublish = me.permissions?.canPublish ?? false;
  const others = [...room.remoteParticipants.values()];

  return (
    <section aria-label="कल" className="space-y-3 border-b pb-4">
      <p role="status" className="text-sm text-muted-foreground">
        कल जारी · <span className="tabular-nums">{others.length + 1}</span> जना · सुरक्षित
      </p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <Tile participant={me} name="तपाईं" local />
        {others.map((participant) => (
          <Tile key={participant.identity} participant={participant} name={names[participant.identity] ?? "सहभागी"} local={false} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {canPublish ? (
          <>
            <Button variant="outline" size="icon-lg" aria-label={me.isMicrophoneEnabled ? "माइक बन्द गर्नुहोस्" : "माइक खोल्नुहोस्"} onClick={() => me.setMicrophoneEnabled(!me.isMicrophoneEnabled)}>
              {me.isMicrophoneEnabled ? <Mic /> : <MicOff />}
            </Button>
            <Button variant="outline" size="icon-lg" aria-label={me.isCameraEnabled ? "क्यामेरा बन्द गर्नुहोस्" : "क्यामेरा खोल्नुहोस्"} onClick={() => me.setCameraEnabled(!me.isCameraEnabled)}>
              {me.isCameraEnabled ? <Video /> : <VideoOff />}
            </Button>
          </>
        ) : (
          <span className="text-sm text-muted-foreground">तपाईं सुन्न र हेर्न मात्र सक्नुहुन्छ।</span>
        )}
        <Button variant="destructive" size="lg" onClick={onLeave}>
          <PhoneOff /> कल छोड्नुहोस्
        </Button>
        {canEnd && (
          <Button variant="ghost" onClick={onEnd}>
            सबैका लागि समाप्त गर्नुहोस्
          </Button>
        )}
      </div>
    </section>
  );
}
