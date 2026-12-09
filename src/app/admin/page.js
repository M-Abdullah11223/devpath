import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import SignOutButton from "@/components/SignOutButton";

export const metadata = { title: "Admin", robots: { index: false } };

async function Dashboard() {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    return (
      <div className="hero-glass card-glass rounded-3xl p-6">
        <div className="hero-glass-content">
          <p className="mb-5 text-white">This account is not an admin.</p>
          <SignOutButton />
        </div>
      </div>
    );
  }

  const { data: courses, error } = await supabase
    .from("courses")
    .select("slug, title, path, published, chapters(id, lessons(id))")
    .order("position");
  if (error) throw new Error(error.message);

  return (
    <>
      <p className="text-white">Signed in as {user.email}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => {
          const lessons = course.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);

          return (
            <Link
              key={course.slug}
              href={`/admin/courses/${course.slug}`}
              className="hero-glass card-glass block rounded-3xl p-5"
            >
              <div className="hero-glass-content">
                <p className="text-sm text-accent">
                  {course.path} · {course.published ? "Published" : "Hidden"}
                </p>
                <h2 className="mt-1 text-xl font-semibold">{course.title}</h2>
                <p className="mt-1 text-sm text-white">
                  {course.chapters.length} chapters · {lessons} lessons
                </p>
                <p className="mt-3 text-sm text-accent">Edit</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 max-w-xs">
        <SignOutButton />
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_80%_0%,rgba(46,158,79,0.25),transparent_55%)] px-4 py-10 md:px-12">
      <div className="w-full">
        <h1 className="text-4xl font-semibold">
          Admin <span className="text-accent">panel</span>
        </h1>
        <div className="mt-6">
          <Suspense fallback={<p className="text-white">Loading...</p>}>
            <Dashboard />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
