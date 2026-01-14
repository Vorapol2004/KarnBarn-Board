import { prisma } from "@/lib/prisma";
import BoardArea from "@/components/BoardArea";

export default async function BoardPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const boardId = Number(id);

    const board = await prisma.board.findUnique({
        where: { id: boardId },
        include: {
            columns: {
                orderBy: { position: "asc" },
                include: { cards: { orderBy: { position: "asc" } } },
            },
        },
    });

    if (!board) {
        return (
            <div className="board-not-found">
                <h1>ไม่พบบอร์ด</h1>
                <p>บอร์ดที่คุณกำลังหาไม่พบ</p>
            </div>
        );
    }

    return (
        <div className="board-page">
            <div className="board-header">
                <h1 className="board-title">{board.title}</h1>
            </div>
            <div className="board-content">
                <BoardArea initialBoard={board} />
            </div>
        </div>
    );
}
