import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/boards/[id] - Get a single board with tasks
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const board = await prisma.board.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, username: true, name: true },
        },
        tasks: {
          orderBy: [{ status: "asc" }, { order: "asc" }],
          include: {
            assignee: {
              select: { id: true, username: true, name: true },
            },
            creator: {
              select: { id: true, username: true, name: true },
            },
            _count: {
              select: { comments: true },
            },
          },
        },
      },
    });

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    return NextResponse.json(board);
  } catch (error) {
    console.error("Get board error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/boards/[id] - Update a board
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "developer") {
      return NextResponse.json(
        { error: "Only developers can update boards" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { name, description } = body;

    const board = await prisma.board.update({
      where: { id },
      data: { name, description },
      include: {
        owner: {
          select: { id: true, username: true, name: true },
        },
      },
    });

    return NextResponse.json(board);
  } catch (error) {
    console.error("Update board error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/boards/[id] - Delete a board
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "developer") {
      return NextResponse.json(
        { error: "Only developers can delete boards" },
        { status: 403 }
      );
    }

    const { id } = await params;

    await prisma.board.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete board error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
