import "server-only";
import Ably from "ably";

function getAblyRestClient(): Ably.Rest {
  const apiKey = process.env.ABLY_API_KEY;
  if (!apiKey) {
    throw new Error("ABLY_API_KEY is not set");
  }
  return new Ably.Rest({ key: apiKey });
}

export function getChatChannelName(conversationId: string): string {
  return `chat:${conversationId}`;
}

export async function createAblyTokenRequest(
  userId: string,
  conversationIds: string[]
) {
  const client = getAblyRestClient();
  const capability: Record<string, string[]> = {};

  for (const id of conversationIds) {
    capability[getChatChannelName(id)] = ["subscribe"];
  }

  return client.auth.createTokenRequest({
    clientId: userId,
    capability: JSON.stringify(capability),
  });
}

export async function publishChatEvent(
  conversationId: string,
  eventName: "message" | "retention-updated",
  data: unknown
): Promise<void> {
  if (!process.env.ABLY_API_KEY) {
    console.warn("ABLY_API_KEY is not set; skipping real-time publish.");
    return;
  }

  const client = getAblyRestClient();
  const channel = client.channels.get(getChatChannelName(conversationId));
  await channel.publish(eventName, data);
}
