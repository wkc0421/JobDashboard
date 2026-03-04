import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/requirements/[id] - Get a single requirement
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

    const requirement = await prisma.requirement.findUnique({
      where: { id },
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
    });

    if (!requirement) {
      return NextResponse.json({ error: "Requirement not found" }, { status: 404 });
    }

    return NextResponse.json(requirement);
  } catch (error) {
    console.error("Get requirement error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/requirements/[id] - Update a requirement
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
    const { id } = await params;
    const body = await request.json();
    const { title, description, screenshot, boardId, status, rejectReason } = body;

    const requirement = await prisma.requirement.findUnique({
      where: { id },
    });

    if (!requirement) {
      return NextResponse.json({ error: "Requirement not found" }, { status: 404 });
    }

    // Only developers can update requirements
    if (user.role !== "developer") {
      return NextResponse.json(
        { error: "Only developers can update requirements" },
        { status: 403 }
      );
    }

    const updatedRequirement = await prisma.requirement.update({
      where: { id },
      data: {
        title,
        description,
        screenshot,
        boardId,
        status,
        rejectReason: status === "rejected" ? rejectReason : null,
      },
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
    });

    return NextResponse.json(updatedRequirement);
  } catch (error) {
    console.error("Update requirement error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/requirements/[id] - Delete a requirement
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
    const { id } = await params;

    const requirement = await prisma.requirement.findUnique({
      where: { id },
    });

    if (!requirement) {
      return NextResponse.json({ error: "Requirement not found" }, { status: 404 });
    }

    // Only the creator or developers can delete
    if (user.role !== "developer" && requirement.creatorId !== user.id) {
      return NextResponse.json(
        { error: "Permission denied" },
        { status: 403 }
      );
    }

    await prisma.requirement.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete requirement error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
