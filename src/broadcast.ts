import type { User } from "./db.ts";

export function broadcastRecipients(users: User[], allowed: number[], owner?: number): number[] {
  return [...new Set([
    ...users.filter((user) => user.status === "approved").map((user) => user.chat_id),
    ...allowed,
    ...(owner === undefined ? [] : [owner]),
  ])];
}

export async function broadcast(
  recipients: number[],
  send: (chatId: number) => Promise<unknown>,
): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;
  for (const chatId of recipients) {
    try {
      await send(chatId);
      sent++;
    } catch {
      failed++;
    }
    // Keep the send rate below Telegram's broadcast limit.
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return { sent, failed };
}
