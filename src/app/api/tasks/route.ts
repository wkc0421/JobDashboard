import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/tasks - Get all tasks (optionally filtered by boardId)
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get("boardId");

    const where = boardId ? { boardId } : {};

    const tasks = await prisma.task.findMany({
      where,
      include: {
        board: {
          select: { id: true, name: true },
        },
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
      orderBy: [{ status: "asc" }, { order: "asc" }],
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "developer") {
      return NextResponse.json(
        { error: "Only developers can create tasks" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, status, priority, dueDate, boardId, assigneeId } = body;

    if (!title || !boardId) {
      return NextResponse.json(
        { error: "Title and boardId are required" },
        { status: 400 }
      );
    }

    // Get the max order for the default status column
    const maxOrder = await prisma.task.aggregate({
      where: { boardId, status: status || "todo" },
      _max: { order: true },
    });

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || "todo",
        priority: priority || "medium",
        dueDate: dueDate ? new Date(dueDate) : null,
        boardId,
        assigneeId,
        creatorId: user.id,
        order: (maxOrder._max.order ?? -1) + 1,
      },
      include: {
        board: {
          select: { id: true, name: true },
        },
        assignee: {
          select: { id: true, username: true, name: true },
        },
        creator: {
          select: { id: true, username: true, name: true },
        },
      },
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        taskId: task.id,
        userId: user.id,
        action: "create",
        detail: `创建了任务「${title}」`,
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error("Create task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
