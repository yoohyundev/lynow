import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GETLYNOW",
    short_name: "GETLYNOW",
    description: "나만의 AI에 오신 걸 환영합니다",
    lang: "ko",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#4c5ce6",
    theme_color: "#4c5ce6",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Works", url: "/works" },
      { name: "Prompt", url: "/prompt" },
      { name: "Feedback", url: "/feedback" },
    ],
  };
}
