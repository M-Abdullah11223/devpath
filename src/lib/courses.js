import { connection } from "next/server";
import { supabase } from "./supabase";

const byPosition = (a, b) => a.position - b.position;

const SELECT =
  "slug, title, description, path, position, chapters(title, position, lessons(slug, title, content, position))";

function shape(row) {
  const chapters = [...(row.chapters ?? [])].sort(byPosition).map((chapter) => ({
    title: chapter.title,
    lessons: [...(chapter.lessons ?? [])].sort(byPosition).map((lesson) => ({
      id: lesson.slug,
      title: lesson.title,
      text: lesson.content,
    })),
  }));

  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    path: row.path,
    chapters,
    lessons: chapters.flatMap((chapter) => chapter.lessons),
  };
}

export async function getCourses() {
  await connection();
  const { data, error } = await supabase.from("courses").select(SELECT).order("position");
  if (error) throw new Error(error.message);
  return data.map(shape);
}

export async function getCourse(slug) {
  await connection();
  const { data, error } = await supabase.from("courses").select(SELECT).eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? shape(data) : null;
}