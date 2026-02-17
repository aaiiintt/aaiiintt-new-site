import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Project } from "../types";

interface BrowserFrameProps extends Project {
    isActive: boolean;
    priority?: boolean;
}

export default function BrowserFrame({
    imagePath,
    title,
    description,
    liveUrl,
    repoUrl,
    textColor,
    isActive,
    priority = false,
}: BrowserFrameProps) {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center">
            {/* Project Image - No Shadow, Natural Aspect */}
            <div className="w-full max-w-4xl relative mb-12">
                <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full aspect-[16/10] relative transition-transform duration-700 hover:scale-[1.01]"
                >
                    <Image
                        src={imagePath}
                        alt={title}
                        fill
                        className="object-cover object-top"
                        priority={priority}
                        sizes="(max-width: 768px) 100vw, 1200px"
                    />
                </a>
            </div>

            {/* Swiss Grid Typography - Left Aligned */}
            <div
                className={`w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-4 px-[3.5%] transition-all duration-700 delay-200 ${isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                    }`}
                style={{ color: textColor }}
            >
                {/* Title & Description Column */}
                <div className="md:col-span-8 flex flex-col items-start text-left">
                    <h2
                        className="mb-4 tracking-tight"
                        style={{
                            fontWeight: 600,
                            fontSize: '24px',
                            lineHeight: '29px',
                            color: textColor
                        }}
                    >
                        {title}
                    </h2>
                    <p
                        className="text-lg font-light leading-relaxed max-w-md"
                        style={{ color: textColor, opacity: 0.9 }}
                    >
                        {description}
                    </p>
                </div>

                {/* Links Column */}
                <div className="md:col-span-4 flex flex-col items-start md:items-end justify-start space-y-3 pt-1">
                    <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-medium hover:opacity-60 transition-opacity flex items-center gap-2 group"
                        style={{ color: textColor }}
                    >
                        <span style={{ borderBottom: `1px solid ${textColor}` }} className="pb-0.5">{liveUrl.replace(/^https?:\/\//, "")}</span>
                        <ArrowUpRight className="w-4 h-4 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>

                    <a
                        href={repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-medium hover:opacity-60 transition-opacity flex items-center gap-2"
                        style={{ color: textColor }}
                    >
                        <span style={{ borderBottom: `1px solid ${textColor}` }} className="pb-0.5">Github Repo</span>
                        <ArrowUpRight className="w-4 h-4 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                </div>
            </div>
        </div>
    );
}
