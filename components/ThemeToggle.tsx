"use client";

import { useState, useEffect } from "react";

export default function ThemeToggle({ compact }: { compact?: boolean }) {
    const [theme, setTheme] = useState("light");

    useEffect(() => {
        // Initialize theme from localStorage or system preference
        if (
            localStorage.theme === "dark" ||
            (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches)
        ) {
            document.documentElement.classList.add("dark");
            setTheme("dark");
        } else {
            document.documentElement.classList.remove("dark");
            setTheme("light");
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        setTheme(newTheme);

        if (newTheme === "dark") {
            document.documentElement.classList.add("dark");
            localStorage.theme = "dark";
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.theme = "light";
        }
    };

    if (compact) {
        // Render a smaller, compact toggle for narrow sidebar
        return (
            <button
                aria-label="Toggle theme"
                title="Toggle theme"
                onClick={toggleTheme}
                className="theme-switch compact"
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {theme === "dark" ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                )}
            </button>
        );
    }

    return (
        <label className="theme-switch" title="Toggle Theme">
            <input 
                type="checkbox" 
                className="theme-switch__checkbox" 
                onChange={toggleTheme}
                checked={theme === "dark"}
            />
            <div className="theme-switch__container">
                <div className="theme-switch__clouds"></div>
                <div className="theme-switch__stars-container">
                    <div className="theme-switch__stars-cluster">
                        <div className="star"></div>
                        <div className="star"></div>
                        <div className="star"></div>
                        <div className="star"></div>
                        <div className="star"></div>
                    </div>
                </div>
                <div className="theme-switch__aurora"></div>
                <div className="theme-switch__comets">
                    <div className="comet"></div>
                    <div className="comet"></div>
                </div>
                <div className="theme-switch__circle-container">
                    <div className="theme-switch__sun-moon-container">
                        <div className="theme-switch__moon">
                            <div className="theme-switch__spot"></div>
                            <div className="theme-switch__spot"></div>
                            <div className="theme-switch__spot"></div>
                        </div>
                    </div>
                </div>
                <div className="theme-switch__meteor"></div>
                <div className="theme-switch__shooting-star"></div>
                <div className="theme-switch__shooting-star-2"></div>
            </div>
        </label>
    );
}
