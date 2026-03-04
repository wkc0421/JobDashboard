import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/requirements - Get all requirements
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where = status ? { status } : {};

    const requirements = await prisma.requirement.findMany({
      where,
      include: {
        creator: {
          select: { id: true, username: true, name: true },
        },
        board: {
          select: { id: true, name: true },
        },
        task: {
          select: { id: true, title: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(requirements);
  } catch (error) {
    console.error("Get requirements error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/requirements - Create a new requirement
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    const body = await request.json();
    const { title, description, screenshot, boardId } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required" },
        { status: 400 }
      );
    }

    const requirement = await prisma.requirement.create({
      data: {
        title,
        description,
        screenshot,
        boardId,
        creatorId: user.id,
      },
      include: {
        creator: {
          select: { id: true, username: true, name: true },
        },
        board: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(requirement);
  } catch (error) {
    console.error("Create requirement error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
