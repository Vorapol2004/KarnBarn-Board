"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import ThemeToggle from "./ThemeToggle";

function Icon({ children }: { children: React.ReactNode }) {
    return (
        <span style={{ width: 20, height: 20, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            {children}
        </span>
    );
}

type Board = { id: number; title: string };

export default function Navbar() {
    const [collapsed, setCollapsed] = useState(false);
    const [boards, setBoards] = useState<Board[]>([]);
    const [isCreatingBoard, setIsCreatingBoard] = useState(false);
    const [newBoardTitle, setNewBoardTitle] = useState("");
    const [editingBoardId, setEditingBoardId] = useState<number | null>(null);
    const [editingTitle, setEditingTitle] = useState("");
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        let mounted = true;
        const fetchBoards = async () => {
            try {
                const res = await axios.get(`/api/boards?t=${Date.now()}`);
                if (mounted) {
                    setBoards(res.data);
                }
            } catch (error: any) {
                console.error("Failed to load boards:", error);
                const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
                // Only show alert if component is still mounted
                if (mounted) {
                    console.error(`Error loading boards: ${errorMessage}`);
                }
            }
        };
        fetchBoards();
        
        // Reload boards when pathname changes or board is created
        const handleFocus = () => {
            if (mounted) {
                fetchBoards();
            }
        };
        
        const handleBoardCreated = () => {
            if (mounted) {
                fetchBoards();
            }
        };
        
        window.addEventListener("focus", handleFocus);
        window.addEventListener("boardCreated", handleBoardCreated);
        
        return () => {
            mounted = false;
            window.removeEventListener("focus", handleFocus);
            window.removeEventListener("boardCreated", handleBoardCreated);
        };
    }, [pathname]);

    const createBoard = async () => {
        if (!newBoardTitle.trim()) {
            setIsCreatingBoard(false);
            return;
        }
        try {
            const res = await axios.post("/api/boards", { title: newBoardTitle.trim() });
            setBoards([res.data, ...boards]);
            setNewBoardTitle("");
            setIsCreatingBoard(false);
            router.push(`/boards/${res.data.id}`);
        } catch (error: any) {
            console.error("Failed to create board:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถสร้างบอร์ดได้: ${errorMessage}`);
        }
    };

    const deleteBoard = async (boardId: number, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm("คุณต้องการลบบอร์ดนี้หรือไม่?")) return;
        try {
            await axios.delete(`/api/boards/${boardId}`);
            setBoards(boards.filter((b) => b.id !== boardId));
            if (pathname === `/boards/${boardId}`) {
                router.push("/");
            }
        } catch (error: any) {
            console.error("Failed to delete board:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถลบบอร์ดได้: ${errorMessage}`);
        }
    };

    const startEditingBoard = (board: Board, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setEditingBoardId(board.id);
        setEditingTitle(board.title);
    };

    const saveBoardTitle = async (boardId: number) => {
        if (!editingTitle.trim()) {
            setEditingBoardId(null);
            return;
        }
        try {
            const res = await axios.put(`/api/boards/${boardId}`, { title: editingTitle.trim() });
            setBoards(boards.map((b) => (b.id === boardId ? res.data : b)));
            setEditingBoardId(null);
        } catch (error: any) {
            console.error("Failed to update board:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            alert(`ไม่สามารถแก้ไขชื่อบอร์ดได้: ${errorMessage}`);
        }
    };

    const isActive = (boardId: number) => pathname === `/boards/${boardId}`;

    return (
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`} aria-label="Sidebar">
            <div className="sidebar-top">
                {!collapsed ? (
                    <button
                        aria-label="Collapse sidebar"
                        className="sidebar-collapse"
                        onClick={() => setCollapsed(true)}
                        title="Collapse"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </button>
                ) : (
                    <button
                        aria-label="Expand sidebar"
                        className="sidebar-collapse"
                        onClick={() => setCollapsed(false)}
                        title="Expand"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transform: "rotate(180deg)" }}>
                            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </button>
                )}

                <Link href="/" className="sidebar-logo" title="Home">
                    <Icon>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M3 9.5L12 3l9 6.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V9.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </Icon>
                </Link>
            </div>

            <nav className="sidebar-nav">
                {!collapsed && (
                    <>
                        <Link 
                            href="/dashboard" 
                            className={`sidebar-link ${pathname === "/dashboard" ? "active" : ""}`}
                            title="Dashboard"
                        >
                            <Icon>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                    <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                    <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                    <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                </svg>
                            </Icon>
                            <span>Dashboard</span>
                        </Link>
                        <div className="sidebar-section-title">บอร์ดทั้งหมด</div>
                        <div className="sidebar-boards-list">
                            {boards.map((board) => (
                                <div key={board.id} className={`sidebar-board-item ${isActive(board.id) ? "active" : ""}`}>
                                    {editingBoardId === board.id ? (
                                        <input
                                            autoFocus
                                            value={editingTitle}
                                            onChange={(e) => setEditingTitle(e.target.value)}
                                            onBlur={() => saveBoardTitle(board.id)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") saveBoardTitle(board.id);
                                                if (e.key === "Escape") setEditingBoardId(null);
                                            }}
                                            className="sidebar-board-input"
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    ) : (
                                        <>
                                            <Link href={`/boards/${board.id}`} className="sidebar-board-link">
                                                <Icon>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                                        <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                                        <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                                        <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                                    </svg>
                                                </Icon>
                                                <span className="sidebar-board-title">{board.title}</span>
                                            </Link>
                                            <div className="sidebar-board-actions">
                                                <button
                                                    onClick={(e) => startEditingBoard(board, e)}
                                                    className="sidebar-board-action-btn"
                                                    title="แก้ไข"
                                                >
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={(e) => deleteBoard(board.id, e)}
                                                    className="sidebar-board-action-btn delete"
                                                    title="ลบ"
                                                >
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                    </svg>
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>

                        {isCreatingBoard ? (
                            <div className="sidebar-create-board">
                                <input
                                    autoFocus
                                    value={newBoardTitle}
                                    onChange={(e) => setNewBoardTitle(e.target.value)}
                                    placeholder="ชื่อบอร์ดใหม่..."
                                    className="sidebar-board-input"
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") createBoard();
                                        if (e.key === "Escape") {
                                            setIsCreatingBoard(false);
                                            setNewBoardTitle("");
                                        }
                                    }}
                                />
                                <div className="sidebar-create-actions">
                                    <button onClick={createBoard} className="sidebar-create-btn">สร้าง</button>
                                    <button
                                        onClick={() => {
                                            setIsCreatingBoard(false);
                                            setNewBoardTitle("");
                                        }}
                                        className="sidebar-cancel-btn"
                                    >
                                        ยกเลิก
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsCreatingBoard(true)}
                                className="sidebar-new-board-btn"
                            >
                                <Icon>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </Icon>
                                <span>สร้างบอร์ดใหม่</span>
                            </button>
                        )}
                    </>
                )}

            </nav>

            <div className="sidebar-footer">
                {/* compact prop makes ThemeToggle small inside sidebar */}
                <ThemeToggle compact={collapsed} />
            </div>
        </aside>
    );
}
