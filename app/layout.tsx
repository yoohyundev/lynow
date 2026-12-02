import type { Metadata, Viewport } from "next";
import "./globals.css";
import Field from "@/components/Field";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { isAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const { design } = await getSite();
  return {
    title: { default: design.headline, template: `%s — ${design.siteName}` },
    description: design.headline,
    applicationName: "GETLYNOW",
    appleWebApp: { capable: true, title: "GETLYNOW", statusBarStyle: "black-translucent" },
    openGraph: { title: design.headline, description: design.headline, type: "website" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#10143a" },
  ],
};

/* Applies the visitor's own light/dark choice before the first paint. */
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [site, admin] = await Promise.all([getSite(), isAdmin()]);
  const { design } = site;

  return (
    <html
      lang="ko"
      data-theme={design.theme}
      data-default-theme={design.theme}
      data-font={design.font}
      data-size={design.headlineSize}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap" />
        {design.font === "serif" && (
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap"
          />
        )}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Field mode={design.background} />
        <div className="prog" aria-hidden="true" />
        <div className="shell" id="top">
          <Header siteName={design.siteName} admin={admin} />
          <main>{children}</main>
          <Footer sns={site.sns} text={design.footer} siteName={design.siteName} />
        </div>
      </body>
    </html>
  );
}
