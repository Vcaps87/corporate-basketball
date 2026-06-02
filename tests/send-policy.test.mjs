import assert from "node:assert/strict";
import test from "node:test";
import {
  DAILY_SEND_LIMIT,
  getLondonSendDate,
  getRemainingSends,
  hasReachedDailySendLimit,
  isApprovedForSending,
  isDailySendLimitError,
  isGeneratedEmailLocked
} from "../src/lib/send-policy.ts";

test("only an explicitly approved email can be sent", () => {
  const approvedAt = "2026-06-01T09:00:00.000Z";

  assert.equal(isApprovedForSending("draft", null), false);
  assert.equal(isApprovedForSending("approved", null), false);
  assert.equal(isApprovedForSending("approved", approvedAt), true);
  assert.equal(isApprovedForSending("sending", approvedAt), false);
  assert.equal(isApprovedForSending("sent", approvedAt), false);
});

test("emails are locked while sending and after sending", () => {
  assert.equal(isGeneratedEmailLocked("draft"), false);
  assert.equal(isGeneratedEmailLocked("approved"), false);
  assert.equal(isGeneratedEmailLocked("sending"), true);
  assert.equal(isGeneratedEmailLocked("sent"), true);
});

test("the daily send allowance stops at five", () => {
  assert.equal(DAILY_SEND_LIMIT, 5);
  assert.equal(getRemainingSends(0), 5);
  assert.equal(getRemainingSends(4), 1);
  assert.equal(getRemainingSends(5), 0);
  assert.equal(getRemainingSends(6), 0);
  assert.equal(hasReachedDailySendLimit(4), false);
  assert.equal(hasReachedDailySendLimit(5), true);
});

test("the database limit error is recognised", () => {
  assert.equal(isDailySendLimitError({ message: "daily_send_limit_reached" }), true);
  assert.equal(isDailySendLimitError({ message: "another_error" }), false);
  assert.equal(isDailySendLimitError(null), false);
});

test("the send date resets according to London time", () => {
  assert.equal(getLondonSendDate(new Date("2026-06-30T22:59:59.000Z")), "2026-06-30");
  assert.equal(getLondonSendDate(new Date("2026-06-30T23:00:00.000Z")), "2026-07-01");
});
