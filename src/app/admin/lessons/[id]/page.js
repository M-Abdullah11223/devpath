import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import LessonEditor from "@/components/LessonEditor";

export const metadata = { title: "Edit lesson", robots: { index: false } };

async function Editor({ params, searchParams }) {
  await connection();
  const { id } = await params;
  const { saved } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: lesson, error } = await supabase
    .from("lessons")
    .select("id, title, content, published, chapters(title, courses(slug, title))")
    .eq("id", id)
    .maybeSingle();
  if (error || !lesson) notFound();

  const course = lesson.chapters.courses;

  return (
    <>
      <Link href={`/admin/courses/${course.slug}`} className="text-accent">
        ← {course.title}
      </Link>
      <p className="mt-2 text-sm text-white">{lesson.chapters.title}</p>

      {saved && (
        <p className="mt-4 rounded-xl border border-accent/50 bg-accent/15 px-4 py-3 text-accent">
          Saved.
        </p>
      )}

      <LessonEditor
        lesson={{
          id: lesson.id,
          title: lesson.title,
          content: lesson.content,
          published: lesson.published,
        }}
        courseSlug={course.slug}
      />
    </>
  );
}

export default function LessonAdminPage({ params, searchParams }) {
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_80%_0%,rgba(46,158,79,0.25),transparent_55%)] px-4 py-10 md:px-12">
      <div className="w-full">
        <Suspense fallback={<p className="text-white">Loading...</p>}>
          <Editor params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
