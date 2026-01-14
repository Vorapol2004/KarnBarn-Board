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
        // Validate status if provided
        if (body.status && !["TODO", "PROGRESS", "FINISHED"].includes(body.status)) {
            return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
        }

        const card = await prisma.card.update({
            where: { id: cardId },
            data: body, // Allow updating title, description, position, columnId, status
        });

        return NextResponse.json(card);
    } catch (error: any) {
        console.error("Error updating card:", error);
        // Return more detailed error message
        return NextResponse.json({ 
            error: "Internal Server Error",
            details: error?.message || "Unknown error"
        }, { status: 500 });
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
