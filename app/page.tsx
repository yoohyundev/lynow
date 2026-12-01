import Headline from "@/components/Headline";
import { getSite } from "@/lib/store";

export default async function Home() {
  const { design } = await getSite();
  return (
    <section className="hero page">
      {design.eyebrow && <p className="eyebrow">{design.eyebrow}</p>}
      <Headline text={design.headline} />
    </section>
  );
}
