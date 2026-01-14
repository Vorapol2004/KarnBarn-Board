"use client";

import { useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult, DragStart } from "@hello-pangea/dnd";
import axios from "axios";
import { BoardColumn, Card } from "@prisma/client";
// simple check indicator without external icon dependency

type BoardData = {
    id: number;
    title: string;
    columns: (BoardColumn & { cards: Card[] })[];
};

export default function BoardArea({ initialBoard }: { initialBoard: BoardData }) {
    const [board, setBoard] = useState(initialBoard);
    const [originalBoard, setOriginalBoard] = useState(initialBoard);
    const [selectedCardIds, setSelectedCardIds] = useState<number[]>([]);
    const [isCreatingColumn, setIsCreatingColumn] = useState(false);
    const [newColumnTitle, setNewColumnTitle] = useState("");
    const [editingCardId, setEditingCardId] = useState<number | null>(null);
    const [editingColumnId, setEditingColumnId] = useState<number | null>(null);
    const [tempTitle, setTempTitle] = useState("");

    const createCard = async (columnId: number) => {
        const title = window.prompt("กรุณากรอกชื่อการ์ด:");
        if (!title) return;

        try {
            const res = await axios.post("/api/cards", {
                columnId,
                title,
            });
            const newCard = res.data;

            setBoard((prev) => ({
                ...prev,
                columns: prev.columns.map((col) =>
                    col.id === columnId ? { ...col, cards: [...col.cards, newCard] } : col
                ),
            }));
        } catch (error: any) {
            console.error("Error creating card:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถสร้างการ์ดได้: ${errorMessage}`);
        }
    };

    const createColumn = async () => {
        if (!newColumnTitle.trim()) return;
        try {
            const res = await axios.post("/api/columns", {
                boardId: board.id,
                title: newColumnTitle,
            });
            const newColumn = { ...res.data, cards: [] };

            setBoard((prev) => ({
                ...prev,
                columns: [...prev.columns, newColumn],
            }));
            setNewColumnTitle("");
            setIsCreatingColumn(false);
        } catch (error: any) {
            console.error("Error creating column:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถสร้างคอลัมน์ได้: ${errorMessage}`);
        }
    };

    const deleteCard = async (cardId: number, columnId: number) => {
        if (!confirm("คุณต้องการลบการ์ดนี้หรือไม่?")) return;
        try {
            await axios.delete(`/api/cards/${cardId}`);
            setBoard((prev) => ({
                ...prev,
                columns: prev.columns.map((col) =>
                    col.id === columnId
                        ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
                        : col
                ),
            }));
        } catch (error: any) {
            console.error("Error deleting card:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถลบการ์ดได้: ${errorMessage}`);
        }
    };

    const deleteColumn = async (columnId: number) => {
        if (!confirm("คุณต้องการลบคอลัมน์นี้และการ์ดทั้งหมดหรือไม่?")) return;
        try {
            await axios.delete(`/api/columns/${columnId}`);
            setBoard((prev) => ({
                ...prev,
                columns: prev.columns.filter((c) => c.id !== columnId),
            }));
        } catch (error: any) {
            console.error("Error deleting column:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถลบคอลัมน์ได้: ${errorMessage}`);
        }
    };

    const startEditingCard = (card: Card) => {
        setEditingCardId(card.id);
        setTempTitle(card.title);
    };

    const toggleSelect = (cardId: number, e: React.MouseEvent) => {
        if (e.ctrlKey || e.metaKey) {
            setSelectedCardIds((prev) => (prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]));
            return;
        }

        // default: single select
        setSelectedCardIds([cardId]);
    };

    const onDragStart = (start: DragStart) => {
        const draggedId = Number(start.draggableId);
        if (!selectedCardIds.includes(draggedId)) {
            setSelectedCardIds([draggedId]);
        }
    };

    const saveCardTitle = async (cardId: number, columnId: number) => {
        if (!tempTitle.trim()) {
            setEditingCardId(null);
            return;
        }

        // Optimistic update
        setBoard((prev) => ({
            ...prev,
            columns: prev.columns.map((col) =>
                col.id === columnId
                    ? {
                        ...col,
                        cards: col.cards.map((c) => (c.id === cardId ? { ...c, title: tempTitle } : c)),
                    }
                    : col
            ),
        }));
        setEditingCardId(null);

        try {
            await axios.put(`/api/cards/${cardId}`, { title: tempTitle });
        } catch (error: any) {
            console.error("Error updating card title:", error);
            // Revert optimistic update
            setBoard((prev) => ({
                ...prev,
                columns: prev.columns.map((col) =>
                    col.id === columnId
                        ? {
                              ...col,
                              cards: col.cards.map((c) => (c.id === cardId ? { ...c, title: board.columns.find(c => c.id === columnId)?.cards.find(c => c.id === cardId)?.title || c.title } : c)),
                          }
                        : col
                ),
            }));
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถอัปเดตชื่อการ์ดได้: ${errorMessage}`);
        }
    };

    const updateCardStatus = async (cardId: number, status: string) => {
        // Validate status value
        if (!["TODO", "PROGRESS", "FINISHED"].includes(status)) {
            console.error("Invalid status value:", status);
            return;
        }

        // Store current state for rollback
        const previousBoard = { ...board };

        // Optimistic update
        setBoard((prev) => ({
            ...prev,
            columns: prev.columns.map((col) => ({
                ...col,
                cards: col.cards.map((c) => (c.id === cardId ? { ...c, status: status as any } : c)),
            })),
        }));

        try {
            const res = await axios.put(`/api/cards/${cardId}`, {
                status,
            });
            // Update with server response
            setBoard((prev) => ({
                ...prev,
                columns: prev.columns.map((col) => ({
                    ...col,
                    cards: col.cards.map((c) => (c.id === cardId ? res.data : c)),
                })),
            }));
        } catch (error: any) {
            console.error("Error updating card status:", error);
            // Revert optimistic update on error
            setBoard(previousBoard);
            const errorMessage = error?.response?.data?.details || error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถอัพเดตสถานะได้: ${errorMessage}`);
        }
    };

    const startEditingColumn = (col: BoardColumn) => {
        setEditingColumnId(col.id);
        setTempTitle(col.title);
    };

    const saveColumnTitle = async (columnId: number) => {
        if (!tempTitle.trim()) {
            setEditingColumnId(null);
            return;
        }

        // Optimistic update
        setBoard((prev) => ({
            ...prev,
            columns: prev.columns.map((col) => (col.id === columnId ? { ...col, title: tempTitle } : col)),
        }));
        setEditingColumnId(null);

        try {
            await axios.put(`/api/columns/${columnId}`, { title: tempTitle });
        } catch (error: any) {
            console.error("Error updating column title:", error);
            // Revert optimistic update
            setBoard((prev) => ({
                ...prev,
                columns: prev.columns.map((col) => (col.id === columnId ? { ...col, title: board.columns.find(c => c.id === columnId)?.title || col.title } : col)),
            }));
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถอัปเดตชื่อคอลัมน์ได้: ${errorMessage}`);
        }
    };

    const onDragEnd = async (result: DropResult) => {
        const { destination, source, type } = result;

        if (!destination) return;
        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        if (type === "card") {
            try {
                const sourceColIndex = board.columns.findIndex(
                    (col) => col.id.toString() === source.droppableId
                );
                const destColIndex = board.columns.findIndex(
                    (col) => col.id.toString() === destination.droppableId
                );

                if (sourceColIndex === -1 || destColIndex === -1) {
                    console.error("Invalid column index");
                    return;
                }

                const sourceCol = board.columns[sourceColIndex];
                const destCol = board.columns[destColIndex];

                // Store original state for rollback
                const previousBoard = { ...board };

                // Deep copy to avoid mutating state directly
                const newColumns = [...board.columns];

                // Moving in same column
                if (sourceCol.id === destCol.id) {
                    const newCards = Array.from(sourceCol.cards);
                    const [movedCard] = newCards.splice(source.index, 1);
                    newCards.splice(destination.index, 0, movedCard);

                    newColumns[sourceColIndex] = { ...sourceCol, cards: newCards };

                    setBoard({ ...board, columns: newColumns });

                    try {
                        await axios.put(`/api/cards/${movedCard.id}`, {
                            position: destination.index + 1,
                            columnId: sourceCol.id,
                        });
                    } catch (error: any) {
                        console.error("Error updating card position:", error);
                        // Revert optimistic update
                        setBoard(previousBoard);
                        alert("ไม่สามารถอัพเดตตำแหน่งการ์ดได้");
                    }
                } else {
                    // Moving to different column
                    const sourceCards = Array.from(sourceCol.cards);
                    const destCards = Array.from(destCol.cards);
                    const [movedCard] = sourceCards.splice(source.index, 1);

                    // Insert into destination at correct index
                    destCards.splice(destination.index, 0, movedCard);

                    newColumns[sourceColIndex] = { ...sourceCol, cards: sourceCards };
                    newColumns[destColIndex] = { ...destCol, cards: destCards };

                    setBoard({ ...board, columns: newColumns });

                    try {
                        // Update server
                        await axios.put(`/api/cards/${movedCard.id}`, {
                            position: destination.index + 1,
                            columnId: destCol.id,
                        });
                    } catch (error: any) {
                        console.error("Error updating card position:", error);
                        // Revert optimistic update
                        setBoard(previousBoard);
                        alert("ไม่สามารถย้ายการ์ดได้");
                    }
                }
            } catch (error: any) {
                console.error("Error in onDragEnd:", error);
                alert("เกิดข้อผิดพลาดในการย้ายการ์ด");
            }
        }
    };

    return (
        <DragDropContext onDragEnd={onDragEnd} onDragStart={onDragStart}>
            <div className="board-area">
                {board.columns.map((col) => (
                    <div key={col.id} className="board-column">
                        {/* Column Header */}
                        <div className="board-column-header">
                            {editingColumnId === col.id ? (
                                <input
                                    autoFocus
                                    value={tempTitle}
                                    onChange={(e) => setTempTitle(e.target.value)}
                                    onBlur={() => saveColumnTitle(col.id)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") saveColumnTitle(col.id);
                                        if (e.key === "Escape") setEditingColumnId(null);
                                    }}
                                    className="board-column-input"
                                />
                            ) : (
                                <>
                                    <span
                                        onClick={() => startEditingColumn(col)}
                                        className="board-column-title"
                                    >
                                        {col.title}
                                    </span>
                                    <button
                                        onClick={() => deleteColumn(col.id)}
                                        className="board-column-delete-btn"
                                        title="ลบคอลัมน์"
                                    >
                                        ×
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Droppable Area */}
                        <Droppable droppableId={col.id.toString()} type="card">
                            {(provided) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className="board-column-dropzone"
                                >
                                    {col.cards.map((card, index) => (
                                        <Draggable key={card.id} draggableId={card.id.toString()} index={index}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className="board-card"
                                                    style={{
                                                        ...provided.draggableProps.style,
                                                        opacity: snapshot.isDragging ? 0.8 : 1,
                                                    }}
                                                >
                                                    {editingCardId === card.id ? (
                                                        <textarea
                                                            autoFocus
                                                            value={tempTitle}
                                                            onChange={(e) => setTempTitle(e.target.value)}
                                                            onBlur={() => saveCardTitle(card.id, col.id)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === "Enter" && !e.shiftKey) {
                                                                    e.preventDefault();
                                                                    saveCardTitle(card.id, col.id);
                                                                }
                                                                if (e.key === "Escape") setEditingCardId(null);
                                                            }}
                                                            className="board-card-textarea"
                                                        />
                                                    ) : (
                                                        <>
                                                            <div
                                                                className={`board-card-content ${selectedCardIds.includes(card.id) ? "card-selected" : ""}`}
                                                                onClick={(e) => toggleSelect(card.id, e)}
                                                                onDoubleClick={() => startEditingCard(card)}
                                                                title="คลิกเพื่อเลือก, คลิกสองครั้งเพื่อแก้ไข"
                                                            >
                                                                {card.title}
                                                            </div>
                                                            <div className="board-card-status">
                                                                <select
                                                                    value={(card as any).status || "TODO"}
                                                                    onChange={(e) => {
                                                                        e.stopPropagation();
                                                                        updateCardStatus(card.id, e.target.value);
                                                                    }}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    className={`board-card-status-select status-${((card as any).status || "TODO").toLowerCase()}`}
                                                                >
                                                                    <option value="TODO">📋 TODO</option>
                                                                    <option value="PROGRESS">🔄 Progress</option>
                                                                    <option value="FINISHED">✅ Finished</option>
                                                                </select>
                                                            </div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    deleteCard(card.id, col.id);
                                                                }}
                                                                className="board-card-delete-btn"
                                                                title="ลบการ์ด"
                                                            >
                                                                ×
                                                            </button>
                                                            {selectedCardIds.includes(card.id) && (
                                                                <div className="board-card-selected-indicator">
                                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                        <path d="M20 6L9 17l-5-5" stroke="#0079bf" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                                    </svg>
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>

                        <button
                            onClick={() => createCard(col.id)}
                            className="board-card-add-btn"
                        >
                            + เพิ่มการ์ด
                        </button>
                    </div>
                ))}

                {/* Create Column Input */}
                <div className="board-column-create">
                    {!isCreatingColumn ? (
                        <button
                            onClick={() => setIsCreatingColumn(true)}
                            className="board-column-create-btn"
                        >
                            + เพิ่มคอลัมน์ใหม่
                        </button>
                    ) : (
                        <div className="board-column-create-form">
                            <input
                                autoFocus
                                value={newColumnTitle}
                                onChange={(e) => setNewColumnTitle(e.target.value)}
                                placeholder="ชื่อคอลัมน์..."
                                className="board-column-create-input"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") createColumn();
                                    if (e.key === "Escape") {
                                        setIsCreatingColumn(false);
                                        setNewColumnTitle("");
                                    }
                                }}
                            />
                            <div className="board-column-create-actions">
                                <button
                                    onClick={createColumn}
                                    className="board-column-create-submit"
                                >
                                    เพิ่มคอลัมน์
                                </button>
                                <button
                                    onClick={() => {
                                        setIsCreatingColumn(false);
                                        setNewColumnTitle("");
                                    }}
                                    className="board-column-create-cancel"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DragDropContext>
    );
}
