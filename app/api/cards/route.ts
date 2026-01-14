import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    const body = await req.json();
    const { columnId, title, description, status } = body;

    if (!columnId || !title) {
        return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find the last position in this column
    try {
        const lastCard = await prisma.card.findFirst({
            where: { columnId: Number(columnId) },
            orderBy: { position: "desc" },
        });

        const newPosition = (lastCard?.position ?? 0) + 1;

        const card = await prisma.card.create({
            data: {
                columnId: Number(columnId),
                title,
                description,
                status: status || "TODO",
                position: newPosition,
            },
        });

        return NextResponse.json(card, { status: 201 });
    } catch (error) {
        console.error("Error creating card:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
