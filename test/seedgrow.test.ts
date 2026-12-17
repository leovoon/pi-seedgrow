import assert from "node:assert/strict";
import { test } from "node:test";
import seedgrow from "../pi-seedgrow.ts";
import type { ExtensionAPI, ExtensionContext, WorkingIndicatorOptions } from "@earendil-works/pi-coding-agent";

type SessionStartHandler = (event: { reason: string }, ctx: ExtensionContext) => Promise<void> | void;

function sessionStartHandler(): SessionStartHandler {
  let handler: SessionStartHandler | undefined;
  const pi = {
    on(name: string, fn: SessionStartHandler) {
      if (name === "session_start") handler = fn;
    },
  } as unknown as ExtensionAPI;

  seedgrow(pi);
  assert.ok(handler, "extension registers a session_start handler");
  return handler;
}

function context(hasUI: boolean, setWorkingIndicator?: (options?: WorkingIndicatorOptions) => void): ExtensionContext {
  return { hasUI, ui: { setWorkingIndicator } } as unknown as ExtensionContext;
}

test("applies the SeedGrow frames on session start", async () => {
  let received: WorkingIndicatorOptions | undefined;
  await sessionStartHandler()({ reason: "startup" }, context(true, (options) => {
    received = options;
  }));

  assert.deepEqual(received, {
    frames: [
      "\uE910 ",
      "\uE911 ",
      "\uE912 ",
      "\uE913 ",
      "\uE914 ",
      "\uE915 ",
      "\uE916 ",
      "\uE917 ",
      "\uE918 ",
      "\uE919 ",
    ],
    intervalMs: 167,
  });
});

test("does nothing without a UI", async () => {
  let called = false;
  await sessionStartHandler()({ reason: "startup" }, context(false, () => {
    called = true;
  }));

  assert.equal(called, false);
});

test("does nothing when the runtime has no working indicator", async () => {
  await sessionStartHandler()({ reason: "startup" }, context(true));
});
