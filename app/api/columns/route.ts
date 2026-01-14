import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { boardId, title } = body;

        if (!boardId || !title) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Find the last position
        const lastColumn = await prisma.boardColumn.findFirst({
            where: { boardId: Number(boardId) },
            orderBy: { position: "desc" },
        });

        const newPosition = (lastColumn?.position ?? 0) + 1;

        const column = await prisma.boardColumn.create({
            data: {
                boardId: Number(boardId),
                title: String(title).trim(),
                position: newPosition,
            },
        });

        return NextResponse.json(column, { status: 201 });
    } catch (error: any) {
        console.error("Error creating column:", error);
        const errorMessage = error?.message || "Internal Server Error";
        return NextResponse.json(
            { error: "Failed to create column", details: errorMessage },
            { status: 500 }
        );
    }
}
