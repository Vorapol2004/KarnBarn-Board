import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const columnId = Number(id);
    const body = await request.json();

    if (Number.isNaN(columnId)) {
        return NextResponse.json({ error: "Invalid column id" }, { status: 400 });
    }

    try {
        const column = await prisma.boardColumn.update({
            where: { id: columnId },
            data: body, // Allow updating title, position, boardId
        });

        return NextResponse.json(column);
    } catch (error) {
        console.error("Error updating column:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const columnId = Number(id);

    if (Number.isNaN(columnId)) {
        return NextResponse.json({ error: "Invalid column id" }, { status: 400 });
    }

    try {
        await prisma.boardColumn.delete({
            where: { id: columnId },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting column:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
