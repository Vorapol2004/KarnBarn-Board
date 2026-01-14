"use client";

import React, { useState, useMemo } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";

// Inline SVG icons (small set from lucide-like shapes)
const Plus = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const MoreHorizontal = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="6" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="18" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

const Trash2 = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 6h18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
);

const Users = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const Settings = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const Star = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 17.3l-5.3 3.1 1.6-5.9L4 10.2l5.9-.5L12 4l2.1 5.7 5.9.5-4.3 4.3 1.6 5.9z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// --- MOCK DATA (จำลองข้อมูลจาก Database) ---
const INITIAL_BOARDS = [
  { id: "board-1", title: "โปรเจกต์จบการศึกษา", icon: "🎓" },
  { id: "board-2", title: "แผนพัฒนาตัวเอง (SE)", icon: "🚀" },
  { id: "board-3", title: "รายการซื้อของ", icon: "🛒" },
];

const INITIAL_COLUMNS = [
  { id: "col-1", boardId: "board-1", title: "สิ่งที่ต้องทำ (To Do)", order: 1 },
  { id: "col-2", boardId: "board-1", title: "กำลังทำ (In Progress)", order: 2 },
  { id: "col-3", boardId: "board-1", title: "เสร็จแล้ว (Done)", order: 3 },
  { id: "col-4", boardId: "board-2", title: "Backlog", order: 1 },
  { id: "col-5", boardId: "board-2", title: "Learning", order: 2 },
];

const INITIAL_CARDS = [
  { id: "card-1", columnId: "col-1", title: "ออกแบบ Database Schema", tag: "Backend" },
  { id: "card-2", columnId: "col-1", title: "เตรียม Environment (Node.js)", tag: "DevOps" },
  { id: "card-3", columnId: "col-2", title: "เขียนหน้า Login UI", tag: "Frontend" },
  { id: "card-4", columnId: "col-3", title: "หาหัวข้อโปรเจกต์", tag: "General" },
  { id: "card-5", columnId: "col-5", title: "เรียน React Hooks", tag: "React" },
];

export default function DemoBoard() {
  const [activeBoardId, setActiveBoardId] = useState("board-1");
  const [columns, setColumns] = useState(INITIAL_COLUMNS);
  const [cards, setCards] = useState(INITIAL_CARDS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [query, setQuery] = useState("");

  const activeColumns = useMemo(() =>
    columns.filter((col) => col.boardId === activeBoardId).sort((a, b) => a.order - b.order),
    [columns, activeBoardId]
  );

  const activeBoard = INITIAL_BOARDS.find((b) => b.id === activeBoardId);

  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    setDraggedCardId(cardId);
    setIsDragging(true);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", cardId);
  };

  const reorder = (list: any[], startIndex: number, endIndex: number) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
  };

  const onDragEnd = (result: DropResult) => {
    setIsDragging(false);
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (!source) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    setCards((prev) => {
      const movingId = draggableId;
      if (source.droppableId === destination.droppableId) {
        const colId = source.droppableId;
        const colCards = prev.filter((c) => c.columnId === colId);
        const ordered = reorder(colCards, source.index, destination.index);
        const others = prev.filter((c) => c.columnId !== colId);
        return [...others, ...ordered];
      } else {
        const sourceCards = prev.filter((c) => c.columnId === source.droppableId && c.id !== movingId);
        const destCards = prev.filter((c) => c.columnId === destination.droppableId);
        const moving = prev.find((c) => c.id === movingId)!;
        const newDest = Array.from(destCards);
        newDest.splice(destination.index, 0, { ...moving, columnId: destination.droppableId });
        const others = prev.filter((c) => c.columnId !== source.droppableId && c.columnId !== destination.droppableId);
        return [...others, ...sourceCards, ...newDest];
      }
    });
  };

  const toggleSelect = (e: React.MouseEvent, cardId: string) => {
    e.stopPropagation();
    const isMulti = e.metaKey || e.ctrlKey;
    setSelectedIds((prev) => {
      if (isMulti) {
        if (prev.includes(cardId)) return prev.filter((id) => id !== cardId);
        return [...prev, cardId];
      }
      return prev.includes(cardId) && prev.length === 1 ? [] : [cardId];
    });
  };

  const bulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`ลบ ${selectedIds.length} การ์ดที่เลือก?`)) return;
    setCards((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
    setSelectedIds([]);
  };

  const bulkMoveTo = () => {
    if (selectedIds.length === 0) return;
    const target = prompt("ย้ายการ์ดที่เลือกไปยังคอลัมน์ (ใส่ column id):", "col-1");
    if (!target) return;
    setCards((prev) => prev.map((c) => (selectedIds.includes(c.id) ? { ...c, columnId: target } : c)));
    setSelectedIds([]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetColumnId: string) => {
    e.preventDefault();
    setIsDragging(false);
    if (!draggedCardId) return;

    setCards((prev) => prev.map((card) => (card.id === draggedCardId ? { ...card, columnId: targetColumnId } : card)));
    setDraggedCardId(null);
  };

  const handleAddCard = (columnId: string) => {
    const title = window.prompt("ใส่ชื่อการ์ดใหม่:");
    if (!title) return;
    const newCard = { id: `new-${Date.now()}`, columnId, title, tag: "New" };
    setCards((prev) => [...prev, newCard]);
  };

  const handleDeleteCard = (cardId: string) => {
    if (!confirm("ต้องการลบการ์ดนี้ใช่ไหม?")) return;
    setCards((prev) => prev.filter((c) => c.id !== cardId));
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl flex-shrink-0 z-20">
        <div className="p-5 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">K</div>
          <h1 className="font-bold text-white text-lg tracking-tight">Kanban Pro</h1>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Your Boards</div>
          <ul className="space-y-1">
            {INITIAL_BOARDS.map((board) => (
              <li key={board.id}>
                <button
                  onClick={() => setActiveBoardId(board.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 ${
                    activeBoardId === board.id ? "bg-blue-600 text-white shadow-md" : "hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="text-lg">{board.icon}</span>
                  <span className="font-medium truncate">{board.title}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-8 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Settings</div>
          <ul className="space-y-1">
            <li className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md cursor-pointer transition-colors">
              <Users />
              <span>Members</span>
            </li>
            <li className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md cursor-pointer transition-colors">
              <Settings />
              <span>Preferences</span>
            </li>
          </ul>
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500" />
            <div className="text-sm">
              <p className="text-white font-medium">Lookplub</p>
              <p className="text-xs text-slate-500">Software Engineer</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm flex-shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              {activeBoard?.title}
              <Star className="text-slate-400 hover:text-yellow-400 cursor-pointer transition-colors" />
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">U{i}</div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400">+2</div>
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm">Share</button>
          </div>
        </header>

        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <div className="h-full p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="text-sm text-slate-500">{selectedIds.length} selected</div>
                <div className="flex items-center gap-2">
                  <button onClick={() => bulkMoveTo()} className="text-sm px-3 py-1 bg-slate-100 rounded-md hover:bg-slate-200">Move</button>
                  <button onClick={() => bulkDelete()} className="text-sm px-3 py-1 bg-red-50 text-red-600 rounded-md hover:bg-red-100">Delete</button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cards..." className="px-3 py-2 rounded-md border border-slate-200 text-sm bg-white" />
                <button onClick={() => { const name = prompt("New column name:"); if (name) setColumns((s) => [...s, { id: `col-${Date.now()}`, boardId: activeBoardId, title: name, order: s.length + 1 }]); }} className="px-3 py-2 bg-blue-600 text-white rounded-md text-sm">Add Column</button>
              </div>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
              <div className="flex items-start gap-6">
                {activeColumns.map((column) => {
                  const columnCards = cards.filter((c) => c.columnId === column.id && c.title.toLowerCase().includes(query.toLowerCase()));
                  return (
                    <Droppable droppableId={column.id} key={column.id}>
                      {(provided, snapshot) => (
                        <div ref={provided.innerRef} {...provided.droppableProps} className={`w-80 flex-shrink-0 flex flex-col max-h-full bg-slate-100 rounded-xl shadow-sm border border-slate-200 ${snapshot.isDraggingOver ? "ring-2 ring-blue-200" : ""}`}>
                          <div className="p-4 flex items-center justify-between cursor-move">
                            <h3 className="font-bold text-slate-700 flex items-center gap-2">
                              {column.title}
                              <span className="bg-slate-200 text-slate-500 text-xs px-2 py-0.5 rounded-full">{columnCards.length}</span>
                            </h3>
                            <MoreHorizontal />
                          </div>

                          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3 custom-scrollbar">
                            {columnCards.map((card, index) => (
                              <Draggable draggableId={card.id} index={index} key={card.id}>
                                {(prov, snap) => (
                                  <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps} onClick={(e) => toggleSelect(e, card.id)} className={`group relative bg-white p-4 rounded-lg shadow-sm border transition-all ${selectedIds.includes(card.id) ? "ring-2 ring-blue-300 bg-blue-50" : "hover:shadow-md hover:border-blue-300"}`}>
                                    <div className="flex justify-between items-start mb-2">
                                      <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${card.tag === "Backend" ? "bg-purple-100 text-purple-700" : card.tag === "Frontend" ? "bg-blue-100 text-blue-700" : card.tag === "DevOps" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{card.tag}</span>
                                      <button onClick={() => handleDeleteCard(card.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 /></button>
                                    </div>
                                    <p className="text-slate-800 font-medium text-sm leading-snug">{card.title}</p>
                                    <div className="mt-3 flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-orange-200" /></div>
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}

                            {columnCards.length === 0 && isDragging && (
                              <div className="h-24 border-2 border-dashed border-blue-200 rounded-lg bg-blue-50/50 flex items-center justify-center text-blue-400 text-sm">Drop Here</div>
                            )}
                          </div>

                          <div className="p-3">
                            <button onClick={() => handleAddCard(column.id)} className="w-full py-2 flex items-center justify-center gap-2 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium">
                              <Plus /> Add Card
                            </button>
                          </div>
                        </div>
                      )}
                    </Droppable>
                  );
                })}

                <div className="w-80 flex-shrink-0 h-12 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center text-slate-500 hover:border-slate-400 hover:text-slate-600 hover:bg-slate-50 cursor-pointer transition-all"><Plus /> Add New Column</div>
              </div>
            </DragDropContext>
          </div>
        </div>
      </main>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 20px; }
      `}</style>
    </div>
  );
}
