import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        // Get all cards with their columns and boards
        const cards = await prisma.card.findMany({
            include: {
                column: {
                    include: {
                        board: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        // Group cards by status
        const stats = {
            TODO: cards.filter((card) => card.status === "TODO"),
            PROGRESS: cards.filter((card) => card.status === "PROGRESS"),
            FINISHED: cards.filter((card) => card.status === "FINISHED"),
        };

        // Calculate totals
        const total = cards.length;
        const todoCount = stats.TODO.length;
        const progressCount = stats.PROGRESS.length;
        const finishedCount = stats.FINISHED.length;

        return NextResponse.json({
            total,
            stats: {
                TODO: {
                    count: todoCount,
                    cards: stats.TODO.map((card) => ({
                        id: card.id,
                        title: card.title,
                        description: card.description,
                        status: card.status,
                        boardId: card.column.board.id,
                        boardTitle: card.column.board.title,
                        columnId: card.column.id,
                        columnTitle: card.column.title,
                        createdAt: card.createdAt,
                        updatedAt: card.updatedAt,
                    })),
                },
                PROGRESS: {
                    count: progressCount,
                    cards: stats.PROGRESS.map((card) => ({
                        id: card.id,
                        title: card.title,
                        description: card.description,
                        status: card.status,
                        boardId: card.column.board.id,
                        boardTitle: card.column.board.title,
                        columnId: card.column.id,
                        columnTitle: card.column.title,
                        createdAt: card.createdAt,
                        updatedAt: card.updatedAt,
                    })),
                },
                FINISHED: {
                    count: finishedCount,
                    cards: stats.FINISHED.map((card) => ({
                        id: card.id,
                        title: card.title,
                        description: card.description,
                        status: card.status,
                        boardId: card.column.board.id,
                        boardTitle: card.column.board.title,
                        columnId: card.column.id,
                        columnTitle: card.column.title,
                        createdAt: card.createdAt,
                        updatedAt: card.updatedAt,
                    })),
                },
            },
        });
    } catch (error: any) {
        console.error("Error fetching dashboard data:", error);
        return NextResponse.json(
            { error: "Internal Server Error", details: error?.message || "Unknown error" },
            { status: 500 }
        );
    }
}

