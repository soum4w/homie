import "server-only";
import { prisma } from "@/lib/prisma";
import { SKIP_COOLDOWN_DAYS } from "@/lib/constants";
import type { RetentionMode } from "@/generated/prisma/enums";

export function canonicalConversationPair(
  userAId: string,
  userBId: string
): { user1Id: string; user2Id: string } {
  return userAId < userBId
    ? { user1Id: userAId, user2Id: userBId }
    : { user1Id: userBId, user2Id: userAId };
}

export function computeMessageExpiry(mode: RetentionMode, from = new Date()): Date {
  const ms = mode === "DAYS_7" ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  return new Date(from.getTime() + ms);
}

export async function getBlockedUserIds(userId: string): Promise<Set<string>> {
  const blocks = await prisma.block.findMany({
    where: {
      OR: [{ blockerId: userId }, { blockedId: userId }],
    },
    select: { blockerId: true, blockedId: true },
  });

  const ids = new Set<string>();
  for (const b of blocks) {
    ids.add(b.blockerId === userId ? b.blockedId : b.blockerId);
  }
  return ids;
}

export async function areUsersBlocked(userAId: string, userBId: string): Promise<boolean> {
  const block = await prisma.block.findFirst({
    where: {
      OR: [
        { blockerId: userAId, blockedId: userBId },
        { blockerId: userBId, blockedId: userAId },
      ],
    },
    select: { id: true },
  });
  return block !== null;
}

export async function getActiveConversationPartnerIds(
  userId: string
): Promise<Set<string>> {
  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ user1Id: userId }, { user2Id: userId }],
    },
    select: { user1Id: true, user2Id: true },
  });

  const ids = new Set<string>();
  for (const c of conversations) {
    ids.add(c.user1Id === userId ? c.user2Id : c.user1Id);
  }
  return ids;
}

export async function getPendingSayHiCount(userId: string): Promise<number> {
  const [blockedIds, partnerIds] = await Promise.all([
    getBlockedUserIds(userId),
    getActiveConversationPartnerIds(userId),
  ]);

  const excludedIds = Array.from(new Set([userId, ...blockedIds, ...partnerIds]));
  const now = new Date();

  return prisma.interaction.count({
    where: {
      toUserId: userId,
      type: "SAY_HI",
      fromUserId: { notIn: excludedIds },
      fromUser: {
        isBanned: false,
        onboardingCompleted: true,
        OR: [{ bannedUntil: null }, { bannedUntil: { lte: now } }],
      },
    },
  });
}

export async function cleanupExpiredMessages(conversationId?: string): Promise<number> {
  const result = await prisma.message.deleteMany({
    where: {
      ...(conversationId ? { conversationId } : {}),
      expiresAt: { lte: new Date() },
    },
  });
  return result.count;
}

export async function getDiscoveryCandidates(viewerId: string) {
  const viewer = await prisma.user.findUnique({
    where: { id: viewerId },
    select: {
      id: true,
      gender: true,
      city: true,
      state: true,
      showInFeed: true,
    },
  });

  if (!viewer) return null;

  const now = new Date();
  const skipCutoff = new Date(
    now.getTime() - SKIP_COOLDOWN_DAYS * 24 * 60 * 60 * 1000
  );

  const [blockedIds, partnerIds, interactions] = await Promise.all([
    getBlockedUserIds(viewer.id),
    getActiveConversationPartnerIds(viewer.id),
    prisma.interaction.findMany({
      where: {
        fromUserId: viewer.id,
        OR: [
          { type: "SAY_HI" },
          { type: "SKIP", updatedAt: { gt: skipCutoff } },
        ],
      },
      select: { toUserId: true },
    }),
  ]);

  const excludedIds = Array.from(
    new Set([
      viewer.id,
      ...blockedIds,
      ...partnerIds,
      ...interactions.map((i) => i.toUserId),
    ])
  );

  const genderFilter =
    viewer.showInFeed === "MALE"
      ? { gender: "MALE" as const }
      : viewer.showInFeed === "FEMALE"
        ? { gender: "FEMALE" as const }
        : {};

  const rawCandidates = await prisma.user.findMany({
    where: {
      id: { notIn: excludedIds },
      onboardingCompleted: true,
      isVisible: true,
      isBanned: false,
      OR: [{ bannedUntil: null }, { bannedUntil: { lte: now } }],
      ...genderFilter,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      gender: true,
      city: true,
      area: true,
      state: true,
      religion: true,
      sleepTime: true,
      wakeUpTime: true,
      diet: true,
      drinking: true,
      smoking: true,
      livingStatus: true,
      anything_else: true,
      profession: true,
      politics: true,
      interests: true,
      causes: true,
      languages: true,
      hideFromGenders: true,
      photos: {
        orderBy: { order: "asc" },
        select: { id: true, url: true },
      },
    },
  });

  const viewerCity = viewer.city?.trim().toLowerCase() ?? "";
  const viewerState = viewer.state?.trim().toLowerCase() ?? "";

  return rawCandidates
    .filter((c) => {
      if (viewer.gender && c.hideFromGenders.includes(viewer.gender)) {
        return false;
      }
      return true;
    })
    .map((c) => {
      const cCity = c.city?.trim().toLowerCase() ?? "";
      const cState = c.state?.trim().toLowerCase() ?? "";

      let tier = 2;
      let matchLabel: string | undefined;

      if (viewerCity && cCity && viewerCity === cCity) {
        tier = 0;
        matchLabel = "Same city";
      } else if (viewerState && cState && viewerState === cState) {
        tier = 1;
        matchLabel = "Same state";
      }

      const { hideFromGenders: _hidden, ...profile } = c;
      void _hidden;
      return { tier, candidate: { ...profile, matchLabel } };
    })
    .sort((a, b) => a.tier - b.tier)
    .map((item) => item.candidate);
}
