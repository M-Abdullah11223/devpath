"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

const text = (formData, name) => String(formData.get(name) ?? "").trim();

function slugify(value) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "lesson"
  );
}

export async function updateCourse(formData) {
  const { supabase } = await requireAdmin();
  const slug = text(formData, "slug");

  const { error } = await supabase
    .from("courses")
    .update({
      title: text(formData, "title"),
      description: text(formData, "description"),
      path: text(formData, "path") || "Core path",
      published: formData.get("published") === "on",
    })
    .eq("slug", slug);
  if (error) throw new Error(error.message);

  redirect(`/admin/courses/${slug}?saved=1`);
}

export async function addChapter(formData) {
  const { supabase } = await requireAdmin();
  const courseSlug = text(formData, "courseSlug");
  const title = text(formData, "title");
  const back = `/admin/courses/${courseSlug}`;
  if (!title) redirect(back);

  const { data: course } = await supabase
    .from("courses")
    .select("id")
    .eq("slug", courseSlug)
    .single();

  const { data: last } = await supabase
    .from("chapters")
    .select("position")
    .eq("course_id", course.id)
    .order("position", { ascending: false })
    .limit(1);

  const { error } = await supabase.from("chapters").insert({
    course_id: course.id,
    title,
    position: (last?.[0]?.position ?? 0) + 1,
  });
  if (error) throw new Error(error.message);

  redirect(back);
}

export async function renameChapter(formData) {
  const { supabase } = await requireAdmin();
  const title = text(formData, "title");

  if (title) {
    const { error } = await supabase
      .from("chapters")
      .update({ title })
      .eq("id", text(formData, "id"));
    if (error) throw new Error(error.message);
  }

  redirect(`/admin/courses/${text(formData, "courseSlug")}?saved=1`);
}

export async function deleteChapter(formData) {
  const { supabase } = await requireAdmin();

  const { error } = await supabase.from("chapters").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(error.message);

  redirect(`/admin/courses/${text(formData, "courseSlug")}`);
}

export async function addLesson(formData) {
  const { supabase } = await requireAdmin();
  const courseSlug = text(formData, "courseSlug");
  const chapterId = text(formData, "chapterId");
  const title = text(formData, "title");
  if (!title) redirect(`/admin/courses/${courseSlug}`);

  // A lesson address must be unique inside the whole course
  const { data: course } = await supabase
    .from("courses")
    .select("id, chapters(id)")
    .eq("slug", courseSlug)
    .single();

  const { data: existing } = await supabase
    .from("lessons")
    .select("slug")
    .in("chapter_id", course.chapters.map((chapter) => chapter.id));

  const used = new Set((existing ?? []).map((lesson) => lesson.slug));
  const base = slugify(title);
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;

  const { data: last } = await supabase
    .from("lessons")
    .select("position")
    .eq("chapter_id", chapterId)
    .order("position", { ascending: false })
    .limit(1);

  const { data: lesson, error } = await supabase
    .from("lessons")
    .insert({
      chapter_id: chapterId,
      slug,
      title,
      content: "",
      position: (last?.[0]?.position ?? 0) + 1,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  redirect(`/admin/lessons/${lesson.id}`);
}

export async function updateLesson(formData) {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");

  const { error } = await supabase
    .from("lessons")
    .update({
      title: text(formData, "title"),
      content: String(formData.get("content") ?? ""),
      published: formData.get("published") === "on",
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  redirect(`/admin/lessons/${id}?saved=1`);
}

export async function deleteLesson(formData) {
  const { supabase } = await requireAdmin();

  const { error } = await supabase.from("lessons").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(error.message);

  redirect(`/admin/courses/${text(formData, "courseSlug")}`);
}
