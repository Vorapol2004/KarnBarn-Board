import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const cardId = Number(id);
    const body = await request.json();

    if (Number.isNaN(cardId)) {
        return NextResponse.json({ error: "Invalid card id" }, { status: 400 });
    }

    try {
        const card = await prisma.card.update({
            where: { id: cardId },
            data: body, // Allow updating title, description, position, columnId
        });

        return NextResponse.json(card);
    } catch (error) {
        console.error("Error updating card:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const cardId = Number(id);

    if (Number.isNaN(cardId)) {
        return NextResponse.json({ error: "Invalid card id" }, { status: 400 });
    }

    try {
        await prisma.card.delete({
            where: { id: cardId },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting card:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
