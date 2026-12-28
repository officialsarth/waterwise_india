import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SourceList } from "@/components/content/Cite";
import { ContentPage, Note } from "@/components/content/ContentPage";
import { GUIDES, findGuide } from "@/content/guides";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return {};
  return { title: guide.title, description: guide.summary, alternates: { canonical: `/guides/${guide.slug}` } };
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  return (
    <ContentPage title={guide.title} intro={guide.summary} back={{ href: "/guides", label: "All guides" }}>
      {guide.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
          {s.list ? <ul>{s.list.map((i) => <li key={i}>{i}</li>)}</ul> : null}
          {s.ordered ? <ol>{s.ordered.map((i) => <li key={i}>{i}</li>)}</ol> : null}
        </section>
      ))}
      <Note title="General information only">
        This guide explains water chemistry in general terms. It does not diagnose any condition. Confirm
        important results at an NABL accredited laboratory.
      </Note>
      <SourceList ids={guide.sources} />
    </ContentPage>
  );
}
