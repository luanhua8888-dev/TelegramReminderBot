import { test } from "node:test";
import assert from "node:assert/strict";
import { broadcast, broadcastRecipients } from "../src/broadcast.ts";

test("broadcast excludes pending/rejected users and deduplicates host and allowed chats", () => {
  const users = [
    { chat_id: 1, name: "A", status: "approved" as const, updated_at: 0 },
    { chat_id: 2, name: "B", status: "pending" as const, updated_at: 0 },
    { chat_id: 3, name: "C", status: "rejected" as const, updated_at: 0 },
  ];
  assert.deepEqual(broadcastRecipients(users, [1, 4], 4), [1, 4]);
});

test("broadcast continues after a blocked chat and reports delivery counts", async () => {
  const attempted: number[] = [];
  const result = await broadcast([1, 2, 3], async (id) => {
    attempted.push(id);
    if (id === 2) throw new Error("blocked");
  });
  assert.deepEqual(attempted, [1, 2, 3]);
  assert.deepEqual(result, { sent: 2, failed: 1 });
});
