"use client";
import dynamic from "next/dynamic";
const Landing = dynamic(() => import("../components/AnvayaaOne"), { ssr: false });
export default function Page() { return <Landing />; }
