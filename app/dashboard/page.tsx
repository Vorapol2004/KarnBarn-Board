"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

type CardData = {
    id: number;
    title: string;
    description: string | null;
    status: string;
    boardId: number;
    boardTitle: string;
    columnId: number;
    columnTitle: string;
    createdAt: Date | null;
    updatedAt: Date | null;
};

type DashboardData = {
    total: number;
    stats: {
        TODO: {
            count: number;
            cards: CardData[];
        };
        PROGRESS: {
            count: number;
            cards: CardData[];
        };
        FINISHED: {
            count: number;
            cards: CardData[];
        };
    };
};

export default function DashboardPage() {
    const router = useRouter();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await axios.get("/api/dashboard");
            setData(res.data);
        } catch (error: any) {
            console.error("Error loading dashboard data:", error);
            const errorMessage = error?.response?.data?.error || error?.message || "Unknown error";
            setError(`ไม่สามารถโหลดข้อมูล Dashboard ได้: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-loading">
                    <div className="dashboard-spinner"></div>
                    <p>กำลังโหลดข้อมูล...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-error">
                    <p>{error}</p>
                    <button onClick={loadDashboardData} className="dashboard-retry-btn">
                        ลองอีกครั้ง
                    </button>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-error">
                    <p>ไม่พบข้อมูล</p>
                </div>
            </div>
        );
    }

    const { total, stats } = data;
    const todoPercentage = total > 0 ? Math.round((stats.TODO.count / total) * 100) : 0;
    const progressPercentage = total > 0 ? Math.round((stats.PROGRESS.count / total) * 100) : 0;
    const finishedPercentage = total > 0 ? Math.round((stats.FINISHED.count / total) * 100) : 0;

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Dashboard</h1>
                <p className="dashboard-subtitle">ภาพรวมสถานะการ์ดทั้งหมด</p>
            </div>

            <div className="dashboard-content">
                {/* Summary Cards */}
                <div className="dashboard-summary">
                    <div className="dashboard-summary-card total">
                        <div className="dashboard-summary-icon">📊</div>
                        <div className="dashboard-summary-info">
                            <div className="dashboard-summary-label">ทั้งหมด</div>
                            <div className="dashboard-summary-value">{total}</div>
                        </div>
                    </div>

                    <div className="dashboard-summary-card todo">
                        <div className="dashboard-summary-icon">📋</div>
                        <div className="dashboard-summary-info">
                            <div className="dashboard-summary-label">TODO</div>
                            <div className="dashboard-summary-value">{stats.TODO.count}</div>
                            <div className="dashboard-summary-percentage">{todoPercentage}%</div>
                        </div>
                    </div>

                    <div className="dashboard-summary-card progress">
                        <div className="dashboard-summary-icon">🔄</div>
                        <div className="dashboard-summary-info">
                            <div className="dashboard-summary-label">Progress</div>
                            <div className="dashboard-summary-value">{stats.PROGRESS.count}</div>
                            <div className="dashboard-summary-percentage">{progressPercentage}%</div>
                        </div>
                    </div>

                    <div className="dashboard-summary-card finished">
                        <div className="dashboard-summary-icon">✅</div>
                        <div className="dashboard-summary-info">
                            <div className="dashboard-summary-label">Finished</div>
                            <div className="dashboard-summary-value">{stats.FINISHED.count}</div>
                            <div className="dashboard-summary-percentage">{finishedPercentage}%</div>
                        </div>
                    </div>
                </div>

                {/* Status Sections */}
                <div className="dashboard-sections">
                    {/* TODO Section */}
                    <div className="dashboard-section todo-section">
                        <div className="dashboard-section-header">
                            <h2 className="dashboard-section-title">
                                <span className="dashboard-section-icon">📋</span>
                                TODO ({stats.TODO.count})
                            </h2>
                        </div>
                        <div className="dashboard-cards-list">
                            {stats.TODO.cards.length === 0 ? (
                                <div className="dashboard-empty-state">
                                    <p>ยังไม่มีการ์ดในสถานะ TODO</p>
                                </div>
                            ) : (
                                stats.TODO.cards.map((card) => (
                                    <Link
                                        key={card.id}
                                        href={`/boards/${card.boardId}`}
                                        className="dashboard-card-item"
                                    >
                                        <div className="dashboard-card-header">
                                            <h3 className="dashboard-card-title">{card.title}</h3>
                                            <span className="dashboard-card-status-badge todo">TODO</span>
                                        </div>
                                        {card.description && (
                                            <p className="dashboard-card-description">{card.description}</p>
                                        )}
                                        <div className="dashboard-card-meta">
                                            <span className="dashboard-card-board">
                                                📁 {card.boardTitle}
                                            </span>
                                            <span className="dashboard-card-column">
                                                📑 {card.columnTitle}
                                            </span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>

                    {/* PROGRESS Section */}
                    <div className="dashboard-section progress-section">
                        <div className="dashboard-section-header">
                            <h2 className="dashboard-section-title">
                                <span className="dashboard-section-icon">🔄</span>
                                Progress ({stats.PROGRESS.count})
                            </h2>
                        </div>
                        <div className="dashboard-cards-list">
                            {stats.PROGRESS.cards.length === 0 ? (
                                <div className="dashboard-empty-state">
                                    <p>ยังไม่มีการ์ดในสถานะ Progress</p>
                                </div>
                            ) : (
                                stats.PROGRESS.cards.map((card) => (
                                    <Link
                                        key={card.id}
                                        href={`/boards/${card.boardId}`}
                                        className="dashboard-card-item"
                                    >
                                        <div className="dashboard-card-header">
                                            <h3 className="dashboard-card-title">{card.title}</h3>
                                            <span className="dashboard-card-status-badge progress">Progress</span>
                                        </div>
                                        {card.description && (
                                            <p className="dashboard-card-description">{card.description}</p>
                                        )}
                                        <div className="dashboard-card-meta">
                                            <span className="dashboard-card-board">
                                                📁 {card.boardTitle}
                                            </span>
                                            <span className="dashboard-card-column">
                                                📑 {card.columnTitle}
                                            </span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>

                    {/* FINISHED Section */}
                    <div className="dashboard-section finished-section">
                        <div className="dashboard-section-header">
                            <h2 className="dashboard-section-title">
                                <span className="dashboard-section-icon">✅</span>
                                Finished ({stats.FINISHED.count})
                            </h2>
                        </div>
                        <div className="dashboard-cards-list">
                            {stats.FINISHED.cards.length === 0 ? (
                                <div className="dashboard-empty-state">
                                    <p>ยังไม่มีการ์ดในสถานะ Finished</p>
                                </div>
                            ) : (
                                stats.FINISHED.cards.map((card) => (
                                    <Link
                                        key={card.id}
                                        href={`/boards/${card.boardId}`}
                                        className="dashboard-card-item"
                                    >
                                        <div className="dashboard-card-header">
                                            <h3 className="dashboard-card-title">{card.title}</h3>
                                            <span className="dashboard-card-status-badge finished">Finished</span>
                                        </div>
                                        {card.description && (
                                            <p className="dashboard-card-description">{card.description}</p>
                                        )}
                                        <div className="dashboard-card-meta">
                                            <span className="dashboard-card-board">
                                                📁 {card.boardTitle}
                                            </span>
                                            <span className="dashboard-card-column">
                                                📑 {card.columnTitle}
                                            </span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

