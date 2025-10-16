import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdOrThrow } from "@/lib/auth-helpers";

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrThrow();
    const profileData = await request.json();

    // Validate required fields
    if (
      !profileData.displayName ||
      !profileData.yearOfStudy ||
      !profileData.faculty
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const yearOfStudy = Number.parseInt(String(profileData.yearOfStudy), 10);
    if (Number.isNaN(yearOfStudy)) {
      return NextResponse.json(
        { error: "Year of study must be a number" },
        { status: 400 }
      );
    }

    const interests = Array.isArray(profileData.interests)
      ? profileData.interests.filter((interest: unknown) =>
          typeof interest === "string" && interest.trim().length > 0
        )
      : [];

    await prisma.profile.upsert({
      where: { userId },
      update: {
        displayName: profileData.displayName,
        bio: profileData.bio ?? null,
        yearOfStudy,
        faculty: profileData.faculty,
        interests,
        profileComplete: true,
      },
      create: {
        userId,
        displayName: profileData.displayName,
        bio: profileData.bio ?? null,
        yearOfStudy,
        faculty: profileData.faculty,
        interests,
        profileComplete: true,
      },
    });

    await prisma.user.update({
      where: { id: userId },
      data: {
        lastLogin: new Date(),
      },
    });

    return NextResponse.json({
      message: "Profile created successfully",
    });
  } catch (error) {
    console.error("[v0] Profile setup error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
