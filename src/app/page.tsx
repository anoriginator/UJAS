"use client";
import dynamic from "next/dynamic";

const UjasApp = dynamic(() => import("./UjasApp"), { ssr: false });

export default function Home() {
  return <UjasApp />;
}
