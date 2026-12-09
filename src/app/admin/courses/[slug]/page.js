import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import SubmitButton from "@/components/SubmitButton";
import {
  updateCourse,
  addChapter,
  renameChapter,
  deleteChapter,
  addLesson,
} from "@/app/admin/actions";

export const metadata = { title: "Edit course", robots: { index: false } };

const field =
  "w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-foreground outline-none focus:border-accent";
const byPosition = (a, b) => a.position - b.position;

async function Editor({ params, searchParams }) {
  await connection();
  const { slug } = await params;
  const { saved } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: course, error } = await supabase
    .from("courses")
    .select(
      "id, slug, title, description, path, published, chapters(id, title, position, lessons(id, title, position, published))"
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error || !course) notFound();

  const chapters = [...course.chapters].sort(byPosition);

  return (
    <>
      <Link href="/admin" className="text-accent">
        ← All courses
      </Link>
      <h1 className="mt-3 text-4xl font-semibold">{course.title}</h1>

      {saved && (
        <p className="mt-4 rounded-xl border border-accent/50 bg-accent/15 px-4 py-3 text-accent">
          Saved.
        </p>
      )}

      <form action={updateCourse} className="hero-glass card-glass mt-8 rounded-3xl p-5 md:p-7">
        <div className="hero-glass-content grid gap-4">
          <input type="hidden" name="slug" value={course.slug} />

          <label className="grid gap-1 text-sm text-white">
            Title
            <input name="title" defaultValue={course.title} required className={field} />
          </label>

          <label className="grid gap-1 text-sm text-white">
            Description
            <input name="description" defaultValue={course.description} className={field} />
          </label>

          <label className="grid gap-1 text-sm text-white">
            Path (courses with the same path are numbered together)
            <input name="path" defaultValue={course.path} className={field} />
          </label>

          <label className="flex items-center gap-3 text-white">
            <input
              type="checkbox"
              name="published"
              defaultChecked={course.published}
              className="h-5 w-5 accent-[#2E9E4F]"
            />
            Published (visible to readers)
          </label>

          <div className="max-w-xs">
            <SubmitButton>Save course</SubmitButton>
          </div>
        </div>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Chapters</h2>

      <div className="mt-4 grid gap-5">
        {chapters.map((chapter) => {
          const lessons = [...chapter.lessons].sort(byPosition);

          return (
            <section key={chapter.id} className="hero-glass card-glass rounded-3xl p-5 md:p-7">
              <div className="hero-glass-content">
                <form action={renameChapter} className="flex flex-wrap gap-2">
                  <input type="hidden" name="id" value={chapter.id} />
                  <input type="hidden" name="courseSlug" value={course.slug} />
                  <input
                    name="title"
                    defaultValue={chapter.title}
                    required
                    aria-label="Chapter title"
                    className={`${field} min-w-0 flex-1`}
                  />
                  <SubmitButton>Rename</SubmitButton>
                </form>

                <ul className="mt-4 grid gap-1">
                  {lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/admin/lessons/${lesson.id}`}
                        className="flex justify-between gap-3 rounded-xl px-3 py-2 hover:bg-white/10"
                      >
                        <span>{lesson.title}</span>
                        {!lesson.published && <span className="text-sm text-muted">Hidden</span>}
                      </Link>
                    </li>
                  ))}
                  {lessons.length === 0 && <li className="px-3 py-2 text-muted">No lessons yet.</li>}
                </ul>

                <form action={addLesson} className="mt-4 flex flex-wrap gap-2">
                  <input type="hidden" name="courseSlug" value={course.slug} />
                  <input type="hidden" name="chapterId" value={chapter.id} />
                  <input
                    name="title"
                    required
                    placeholder="New lesson title"
                    aria-label="New lesson title"
                    className={`${field} min-w-0 flex-1`}
                  />
                  <SubmitButton pendingText="Adding...">Add lesson</SubmitButton>
                </form>

                <form action={deleteChapter} className="mt-4">
                  <input type="hidden" name="id" value={chapter.id} />
                  <input type="hidden" name="courseSlug" value={course.slug} />
                  <SubmitButton
                    pendingText="Deleting..."
                    confirm="Delete this chapter and all its lessons? This cannot be undone."
                    className="text-sm text-red-300 hover:text-red-200"
                  >
                    Delete chapter
                  </SubmitButton>
                </form>
              </div>
            </section>
          );
        })}

        <form action={addChapter} className="hero-glass card-glass rounded-3xl p-5 md:p-7">
          <div className="hero-glass-content flex flex-wrap gap-2">
            <input type="hidden" name="courseSlug" value={course.slug} />
            <input
              name="title"
              required
              placeholder="New chapter title"
              aria-label="New chapter title"
              className={`${field} min-w-0 flex-1`}
            />
            <SubmitButton pendingText="Adding...">Add chapter</SubmitButton>
          </div>
        </form>
      </div>
    </>
  );
}

export default function CourseAdminPage({ params, searchParams }) {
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
