import Deck from "@/components/Deck";
import projects from "../projects.json";

export default function Home() {
    return (
        <main className="w-full h-screen bg-[#F5F5F7]">
            <Deck projects={projects} />
        </main>
    );
}
