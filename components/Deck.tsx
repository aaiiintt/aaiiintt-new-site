"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import BrowserFrame from "./BrowserFrame";
import { Project } from "../types";

// Utility to force clean-up of body overflow on unmount
const useBodyScrollLock = () => {
    useEffect(() => {
        document.body.style.overflow = "hidden";
        document.body.style.overscrollBehavior = "none";
        return () => {
            document.body.style.overflow = "";
            document.body.style.overscrollBehavior = "";
        }
    }, [])
}

interface DeckProps {
    projects: Project[];
}

export default function Deck({ projects }: DeckProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0); // 1 = down, -1 = up
    const isTransitioning = useRef(false);

    useBodyScrollLock();

    const paginate = useCallback((newDirection: number) => {
        if (isTransitioning.current) return;

        const nextIndex = currentIndex + newDirection;
        if (nextIndex >= 0 && nextIndex < projects.length) {
            setDirection(newDirection);
            setCurrentIndex(nextIndex);
            isTransitioning.current = true;

            // Lock transitions
            setTimeout(() => {
                isTransitioning.current = false;
            }, 800);
        }
    }, [currentIndex, projects.length]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowDown") paginate(1);
            if (e.key === "ArrowUp") paginate(-1);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [paginate]);


    // Sync theme color with browser chrome (Safari status bars)
    useEffect(() => {
        const color = projects[currentIndex].themeColor;

        // 1. Update body background (for overscroll/rubber-banding)
        document.body.style.backgroundColor = color;

        // 2. Update meta theme-color
        let metaThemeColor = document.querySelector("meta[name='theme-color']");
        if (!metaThemeColor) {
            metaThemeColor = document.createElement("meta");
            metaThemeColor.setAttribute("name", "theme-color");
            document.head.appendChild(metaThemeColor);
        }
        metaThemeColor.setAttribute("content", color);

    }, [currentIndex, projects]);

    // Mouse wheel navigation with debounce
    useEffect(() => {
        let timeout: NodeJS.Timeout;
        const handleWheel = (e: WheelEvent) => {
            if (Math.abs(e.deltaY) < 30) return;

            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (e.deltaY > 0) paginate(1);
                else paginate(-1);
            }, 50);
        };

        window.addEventListener("wheel", handleWheel, { passive: true });
        return () => window.removeEventListener("wheel", handleWheel);
    }, [paginate]);


    const variants = {
        enter: (direction: number) => ({
            y: direction > 0 ? "100%" : "-100%",
            zIndex: 10
        }),
        center: {
            y: 0,
            zIndex: 10,
            transition: {
                // "Elegant" ease matching the premium feel
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1] // Custom easeOutExpo-like curve
            }
        },
        exit: (direction: number) => ({
            y: direction > 0 ? "-100%" : "100%", // Slide out completely
            zIndex: 0,
            transition: {
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1]
            }
        }),
    };

    const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, { offset }: PanInfo) => {
        const swipeConfidenceThreshold = 50;
        if (offset.y < -swipeConfidenceThreshold) {
            paginate(1);
        } else if (offset.y > swipeConfidenceThreshold) {
            paginate(-1);
        }
    };

    const currentProject = projects[currentIndex];

    return (
        <div
            className="fixed inset-0 w-full h-full overflow-hidden flex flex-col items-center justify-center transition-colors duration-700 ease-in-out"
            style={{ backgroundColor: currentProject.themeColor }}
        >
            <NavButton
                direction="up"
                onClick={() => paginate(-1)}
                visible={currentIndex > 0}
                color={currentProject.textColor}
            />

            <div className="w-full h-full relative flex items-center justify-center">
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                        key={currentIndex}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        drag="y"
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={0.2}
                        onDragEnd={handleDragEnd}
                        className="absolute w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
                    >
                        <div className="w-full max-w-[1400px] px-8 md:px-16">
                            <BrowserFrame
                                {...projects[currentIndex]}
                                isActive={true}
                                priority={true}
                            />
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            <NavButton
                direction="down"
                onClick={() => paginate(1)}
                visible={currentIndex < projects.length - 1}
                color={currentProject.textColor}
            />
        </div>
    );
}

// Extracted for cleanliness
function NavButton({ direction, onClick, visible, color }: { direction: 'up' | 'down', onClick: () => void, visible: boolean, color: string }) {
    const isUp = direction === 'up';
    return (
        <button
            onClick={onClick}
            className={`fixed ${isUp ? 'top-8' : 'bottom-8'} left-1/2 -translate-x-1/2 z-50 p-4 transition-all duration-300 hover:opacity-100 ${visible ? 'opacity-50 cursor-pointer' : 'opacity-0 pointer-events-none'}`}
            style={{ color }}
            aria-label={isUp ? "Previous Project" : "Next Project"}
        >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {isUp ? <path d="M12 19V5M5 12l7-7 7 7" /> : <path d="M12 5v14M19 12l-7 7-7-7" />}
            </svg>
        </button>
    );
}
