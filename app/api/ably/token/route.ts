import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAblyTokenRequest } from "@/lib/ably";
import { getBlockedUserIds } from "@/lib/queries/user";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.ABLY_API_KEY) {
    return NextResponse.json(
      { error: "Ably is not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const [conversations, blockedIds] = await Promise.all([
      prisma.conversation.findMany({
        where: {
          OR: [{ user1Id: user.id }, { user2Id: user.id }],
        },
        select: { id: true, user1Id: true, user2Id: true },
      }),
      getBlockedUserIds(user.id),
    ]);

    const allowedIds = conversations
      .filter((c) => {
        const partnerId = c.user1Id === user.id ? c.user2Id : c.user1Id;
        return !blockedIds.has(partnerId);
      })
      .map((c) => c.id);

    const tokenRequest = await createAblyTokenRequest(user.id, allowedIds);
    return NextResponse.json(tokenRequest);
  } catch (err) {
    console.error("Ably token error:", err);
    return NextResponse.json(
      { error: "Failed to generate real-time token." },
      { status: 500 }
    );
  }
}
