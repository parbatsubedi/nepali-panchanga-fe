import { afterEach, describe, expect, it, vi } from "vitest";
import { holdTab } from "../../src/lib/single-tab";

type Held = (lock: Lock | null) => unknown;
type Request = { run: Held; fail: (error: Error) => void };

/** One exclusive lock: queued, stolen or given up on, as the browser does it. */
function fakeLocks(): LockManager {
  let holder: Request | null = null;
  const queue: Request[] = [];
  const grant = () => {
    if (holder) return;
    const next = queue.shift();
    if (!next) return;
    holder = next;
    queueMicrotask(async () => {
      await next.run(null);
      if (holder === next) holder = null;
      grant();
    });
  };
  return {
    request(_name: string, options: LockOptions, run: Held) {
      return new Promise((_resolve, fail) => {
        const request = { run, fail };
        if (options.steal) {
          holder?.fail(new Error("stolen"));
          holder = null;
          queue.unshift(request);
        } else queue.push(request);
        options.signal?.addEventListener("abort", () => {
          const index = queue.indexOf(request);
          if (index >= 0) queue.splice(index, 1);
          fail(new Error("aborted"));
        });
        grant();
      });
    },
  } as unknown as LockManager;
}

const channels: BroadcastChannel[] = [];
const stops: (() => void)[] = [];

function tab(locks: LockManager, patience?: number) {
  const channel = new BroadcastChannel("single-tab-test");
  const held = vi.fn();
  const lost = vi.fn();
  channels.push(channel);
  const stop = holdTab(locks, channel, held, lost, patience);
  stops.push(stop);
  return { held, lost, stop, channel };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 60));

afterEach(() => {
  stops.splice(0).forEach((stop) => stop());
  channels.splice(0).forEach((channel) => channel.close());
});

describe("holdTab", () => {
  it("opens when the same page asks twice, as development mode does", async () => {
    const locks = fakeLocks();
    const first = tab(locks);
    first.stop();
    first.channel.close();
    const second = tab(locks);
    await settle();
    expect(second.held).toHaveBeenCalledOnce();
    expect(second.lost).not.toHaveBeenCalled();
  });

  it("moves to the newest tab", async () => {
    const locks = fakeLocks();
    const older = tab(locks);
    await settle();
    const newer = tab(locks);
    await settle();
    expect(older.lost).toHaveBeenCalledOnce();
    expect(newer.held).toHaveBeenCalledOnce();
  });

  it("takes over from a tab that does not answer", async () => {
    const locks = fakeLocks();
    void locks.request("x", {}, () => new Promise(() => {})).catch(() => {});
    const newer = tab(locks, 10);
    await settle();
    expect(newer.held).toHaveBeenCalledOnce();
  });
});
