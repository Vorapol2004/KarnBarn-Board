"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

type BoardLite = { id: number; title: string };

export default function HomePage() {
  const router = useRouter();
  const pathname = usePathname();
  const [title, setTitle] = useState("");
  const [boards, setBoards] = useState<BoardLite[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  async function loadBoards() {
    try {
      // Add timestamp to prevent caching
      const res = await fetch(`/api/boards?t=${Date.now()}`, { 
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        }
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      setBoards(data);
    } catch (error: any) {
      console.error("Failed to load boards:", error);
      const errorMessage = error?.message || "Unknown error";
      console.error(`Error loading boards: ${errorMessage}`);
    }
  }

  useEffect(() => {
    // Load boards on mount and when returning to home page
    if (pathname === "/") {
      loadBoards();
    }
    
    // Reload when window gets focus
    const handleFocus = () => {
      if (pathname === "/") {
        loadBoards();
      }
    };
    
    window.addEventListener("focus", handleFocus);
    
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [pathname]);

  async function createBoard() {
    const t = title.trim();
    if (!t) {
      setIsCreating(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      // Add new board to state immediately
      setBoards([data, ...boards]);
      
      // Trigger custom event to notify Navbar to reload
      window.dispatchEvent(new CustomEvent('boardCreated'));
      
      // Then re-fetch all boards to ensure consistency
      try {
        await loadBoards();
      } catch (loadError: any) {
        console.error("Error reloading boards after creation:", loadError);
        // Continue even if reload fails, since we already added the board to state
      }
      
      setTitle("");
      setIsCreating(false);
      
      // Small delay to allow state updates to propagate
      setTimeout(() => {
        router.push(`/boards/${data.id}`);
      }, 100);
    } catch (error: any) {
      console.error("Error creating board:", error);
      const errorMessage = error?.message || "Unknown error";
      alert(`ไม่สามารถสร้างบอร์ดได้: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="home-page">
      <div className="home-header">
        <h1 className="home-title">Karnbarn Board</h1>
        <p className="home-subtitle">จัดการงานของคุณด้วย Kanban Board</p>
      </div>

      <div className="home-content">
        {!isCreating ? (
          <button
            onClick={() => setIsCreating(true)}
            className="home-create-btn"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>สร้างบอร์ดใหม่</span>
          </button>
        ) : (
          <div className="home-create-form">
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ชื่อบอร์ดใหม่..."
              className="home-create-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") createBoard();
                if (e.key === "Escape") {
                  setIsCreating(false);
                  setTitle("");
                }
              }}
            />
            <div className="home-create-actions">
              <button
                onClick={createBoard}
                disabled={loading || !title.trim()}
                className="home-create-submit"
              >
                {loading ? "กำลังสร้าง..." : "สร้าง"}
              </button>
              <button
                onClick={() => {
                  setIsCreating(false);
                  setTitle("");
                }}
                className="home-create-cancel"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        )}

        <div className="home-boards-section">
          <h2 className="home-boards-title">บอร์ดทั้งหมด</h2>
          {boards.length === 0 ? (
            <div className="home-empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              <p>ยังไม่มีบอร์ด</p>
              <p className="home-empty-hint">คลิกปุ่ม "สร้างบอร์ดใหม่" เพื่อเริ่มต้น</p>
            </div>
          ) : (
            <div className="home-boards-grid">
              {boards.map((board) => (
                <Link key={board.id} href={`/boards/${board.id}`} className="home-board-card">
                  <div className="home-board-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                      <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                      <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                      <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                  </div>
                  <h3 className="home-board-title">{board.title}</h3>
                  <div className="home-board-arrow">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
