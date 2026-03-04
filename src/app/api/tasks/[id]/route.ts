import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Helper function to create activity log
async function createActivityLog(
  taskId: string,
  userId: string,
  action: string,
  detail: string
) {
  await prisma.activityLog.create({
    data: { taskId, userId, action, detail },
  });
}

// GET /api/tasks/[id] - Get a single task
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

    const task = await prisma.task.findUnique({
      where: { id },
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
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error("Get task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/tasks/[id] - Update a task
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
        { error: "Only developers can update tasks" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { title, description, status, priority, dueDate, assigneeId } = body;

    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const updateData: any = {};
    const activityLogs: Promise<void>[] = [];

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) {
      updateData.status = status;
      if (status === "done" && existingTask.status !== "done") {
        updateData.completedAt = new Date();
        activityLogs.push(
          createActivityLog(id, user.id, "complete", "完成了任务")
        );
      } else if (status !== "done") {
        updateData.completedAt = null;
      }
    }
    if (priority !== undefined) {
      if (priority !== existingTask.priority) {
        activityLogs.push(
          createActivityLog(
            id,
            user.id,
            "priority",
            `将优先级从「${existingTask.priority === "high" ? "高" : existingTask.priority === "medium" ? "中" : "低"}」改为「${priority === "high" ? "高" : priority === "medium" ? "中" : "低"}」`
          )
        );
      }
      updateData.priority = priority;
    }
    if (dueDate !== undefined) {
      const newDueDate = dueDate ? new Date(dueDate) : null;
      if (newDueDate?.getTime() !== existingTask.dueDate?.getTime()) {
        if (newDueDate) {
          activityLogs.push(
            createActivityLog(
              id,
              user.id,
              "dueDate",
              `将截止日期改为 ${newDueDate.toLocaleDateString("zh-CN")}`
            )
          );
        } else {
          activityLogs.push(
            createActivityLog(id, user.id, "dueDate", "清除了截止日期")
          );
        }
      }
      updateData.dueDate = newDueDate;
    }
    if (assigneeId !== undefined) {
      if (assigneeId !== existingTask.assigneeId) {
        if (assigneeId) {
          const assignee = await prisma.user.findUnique({
            where: { id: assigneeId },
          });
          activityLogs.push(
            createActivityLog(
              id,
              user.id,
              "assignee",
              `将负责人改为「${assignee?.name || assignee?.username}」`
            )
          );
        } else {
          activityLogs.push(
            createActivityLog(id, user.id, "assignee", "移除了负责人")
          );
        }
      }
      updateData.assigneeId = assigneeId || null;
    }

    if (status !== undefined && status !== existingTask.status) {
      activityLogs.push(
        createActivityLog(
          id,
          user.id,
          "status",
          `将状态从「${existingTask.status === "todo" ? "待办" : existingTask.status === "in_progress" ? "进行中" : "已完成"}」改为「${status === "todo" ? "待办" : status === "in_progress" ? "进行中" : "已完成"}」`
        )
      );
    }

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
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
    });

    // Wait for all activity logs to be created
    await Promise.all(activityLogs);

    return NextResponse.json(task);
  } catch (error) {
    console.error("Update task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/[id] - Delete a task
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
        { error: "Only developers can delete tasks" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Get task for activity log before deletion
    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Update requirement status if this task is linked to one
    await prisma.requirement.updateMany({
      where: { taskId: id },
      data: { status: "unassigned", taskId: null },
    });

    await prisma.task.delete({
      where: { id },
    });

    // Create activity log
    await prisma.activityLog.create({
      data: {
        taskId: id,
        userId: user.id,
        action: "delete",
        detail: `删除了任务「${task.title}」`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
