import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const boards = await prisma.board.findMany({
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(boards);
    } catch (error) {
        console.error("Error fetching boards:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { title } = body;

        if (!title) {
            return NextResponse.json({ error: "Missing title" }, { status: 400 });
        }

        const board = await prisma.board.create({
            data: {
                title,
            },
        });

        return NextResponse.json(board, { status: 201 });
    } catch (error) {
        console.error("Error creating board:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
