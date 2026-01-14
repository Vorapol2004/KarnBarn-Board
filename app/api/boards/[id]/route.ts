import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const boardId = Number(id);

    if (Number.isNaN(boardId)) {
        return NextResponse.json({ error: "Invalid board id" }, { status: 400 });
    }

    try {
        const board = await prisma.board.findUnique({
            where: { id: boardId },
            include: {
                columns: {
                    orderBy: { position: "asc" },
                    include: {
                        cards: { orderBy: { position: "asc" } },
                    },
                },
            },
        });

        if (!board) {
            return NextResponse.json({ error: "Board not found" }, { status: 404 });
        }

        return NextResponse.json(board);
    } catch (error) {
        console.error("Error fetching board:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const boardId = Number(id);

    if (Number.isNaN(boardId)) {
        return NextResponse.json({ error: "Invalid board id" }, { status: 400 });
    }

    try {
        await prisma.board.delete({
            where: { id: boardId },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting board:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const boardId = Number(id);
    const body = await request.json();
    const { title } = body;

    if (Number.isNaN(boardId)) {
        return NextResponse.json({ error: "Invalid board id" }, { status: 400 });
    }

    try {
        const board = await prisma.board.update({
            where: { id: boardId },
            data: { title },
        });

        return NextResponse.json(board);
    } catch (error) {
        console.error("Error updating board:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
