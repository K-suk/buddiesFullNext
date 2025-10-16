import { prisma } from "./prisma";
import { CategoryType } from "@prisma/client";

// User operations
export async function createUser(email: string) {
  return await prisma.user.create({
    data: {
      email,
    },
  });
}

export async function getUserByEmail(email: string) {
  return await prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  });
}

export async function getUserById(id: string) {
  return await prisma.user.findUnique({
    where: { id },
    include: { profile: true },
  });
}

export async function verifyUserEmail(id: string) {
  return await prisma.user.update({
    where: { id },
    data: {
      emailVerified: new Date(),
      lastLogin: new Date(),
    },
  });
}

// Profile operations
export async function createProfile(
  userId: string,
  profileData: {
    displayName: string;
    bio?: string;
    yearOfStudy?: number;
    faculty?: string;
    interests: string[];
  }
) {
  return await prisma.profile.create({
    data: {
      userId,
      ...profileData,
      profileComplete: true,
    },
  });
}

export async function updateProfile(
  userId: string,
  profileData: {
    displayName?: string;
    bio?: string;
    yearOfStudy?: number;
    faculty?: string;
    interests?: string[];
  }
) {
  return await prisma.profile.update({
    where: { userId },
    data: profileData,
  });
}

// Queue operations
export async function addToQueue(userId: string, category: CategoryType) {
  // Remove any existing active entries for this user and category
  await prisma.queueEntry.deleteMany({
    where: {
      userId,
      category,
      status: "waiting",
    },
  });

  return await prisma.queueEntry.create({
    data: {
      userId,
      category,
      status: "waiting",
    },
  });
}

export async function removeFromQueue(userId: string, category: CategoryType) {
  return await prisma.queueEntry.deleteMany({
    where: {
      userId,
      category,
      status: "waiting",
    },
  });
}

export async function getQueueEntries(
  category: CategoryType,
  limit: number = 10
) {
  return await prisma.queueEntry.findMany({
    where: {
      category,
      status: "waiting",
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      user: {
        include: { profile: true },
      },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });
}

// Match operations
export async function createMatch(
  user1Id: string,
  user2Id: string,
  category: CategoryType,
  conversationStarters: string[]
) {
  return await prisma.match.create({
    data: {
      user1Id,
      user2Id,
      category,
      conversationStarters,
    },
    include: {
      user1: { include: { profile: true } },
      user2: { include: { profile: true } },
    },
  });
}

export async function getUserMatches(userId: string) {
  return await prisma.match.findMany({
    where: {
      OR: [{ user1Id: userId }, { user2Id: userId }],
      status: "active",
    },
    include: {
      user1: { include: { profile: true } },
      user2: { include: { profile: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getMatchById(matchId: string, userId: string) {
  return await prisma.match.findFirst({
    where: {
      id: matchId,
      OR: [{ user1Id: userId }, { user2Id: userId }],
    },
    include: {
      user1: { include: { profile: true } },
      user2: { include: { profile: true } },
    },
  });
}

export async function completeMatch(matchId: string) {
  return await prisma.match.update({
    where: { id: matchId },
    data: {
      status: "completed",
      completedAt: new Date(),
    },
  });
}

// Message operations
export async function getMessages(matchId: string, limit: number = 50) {
  return await prisma.message.findMany({
    where: { matchId },
    include: {
      sender: { include: { profile: true } },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });
}

export async function createMessage(
  matchId: string,
  senderId: string,
  content: string
) {
  // Get the current message count for this match
  const messageCount = await prisma.message.count({
    where: { matchId },
  });

  return await prisma.message.create({
    data: {
      matchId,
      senderId,
      content,
      messageNumber: messageCount + 1,
    },
    include: {
      sender: { include: { profile: true } },
    },
  });
}

// Daily quota operations
export async function getDailyQuota(userId: string, date: Date = new Date()) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return await prisma.dailyQuota.findFirst({
    where: {
      userId,
      date: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
  });
}

export async function updateDailyQuota(
  userId: string,
  category: CategoryType,
  date: Date = new Date()
) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const quota = await prisma.dailyQuota.upsert({
    where: {
      userId_date: {
        userId,
        date: startOfDay,
      },
    },
    update: {
      [category === "coffee"
        ? "coffeeMatches"
        : category === "drinking"
        ? "drinkingMatches"
        : "gymMatches"]: {
        increment: 1,
      },
    },
    create: {
      userId,
      date: startOfDay,
      [category === "coffee"
        ? "coffeeMatches"
        : category === "drinking"
        ? "drinkingMatches"
        : "gymMatches"]: 1,
    },
  });

  return quota;
}

// Report operations
export async function createReport(
  reporterId: string,
  reportedUserId: string,
  matchId: string,
  reason: string,
  description?: string
) {
  return await prisma.report.create({
    data: {
      reporterId,
      reportedUserId,
      matchId,
      reason,
      description,
    },
  });
}

export async function getReports(status?: string) {
  return await prisma.report.findMany({
    where: status ? { status } : undefined,
    include: {
      reporter: { include: { profile: true } },
      reportedUser: { include: { profile: true } },
      match: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateReportStatus(
  reportId: string,
  status: string,
  reviewedBy?: string
) {
  return await prisma.report.update({
    where: { id: reportId },
    data: {
      status,
      reviewedAt: new Date(),
      reviewedBy,
    },
  });
}

// User block operations
export async function blockUser(blockerId: string, blockedId: string) {
  return await prisma.userBlock.create({
    data: {
      blockerId,
      blockedId,
    },
  });
}

export async function unblockUser(blockerId: string, blockedId: string) {
  return await prisma.userBlock.deleteMany({
    where: {
      blockerId,
      blockedId,
    },
  });
}

export async function getBlockedUsers(userId: string) {
  return await prisma.userBlock.findMany({
    where: { blockerId: userId },
    include: {
      blocked: { include: { profile: true } },
    },
  });
}

export async function isUserBlocked(blockerId: string, blockedId: string) {
  const block = await prisma.userBlock.findFirst({
    where: {
      blockerId,
      blockedId,
    },
  });
  return !!block;
}
