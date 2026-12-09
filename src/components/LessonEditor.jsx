"use client";

import { Fragment, useRef, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { updateLesson, deleteLesson } from "@/app/admin/actions";
import SubmitButton from "@/components/SubmitButton";

const FENCE = "`".repeat(3);

let counter = 0;
const uid = () => ++counter;

/* The lesson is saved as normal text. Here we turn that text into blocks
   (text / diagram / image) for editing, and back into text when saving. */
function parse(markdown) {
  const lines = markdown.split("\n");
  const blocks = [];
  let buffer = [];

  const flush = () => {
    const text = buffer.join("\n").trim();
    if (text) blocks.push({ id: uid(), type: "text", text });
    buffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const fence = line.match(/^(```|~~~)(.*)$/);
    if (fence) {
      flush();
      const mark = fence[1];
      const body = [];
      i++;
      while (i < lines.length && !lines[i].startsWith(mark)) {
        body.push(lines[i]);
        i++;
      }
      blocks.push({ id: uid(), type: "diagram", lang: fence[2].trim(), text: body.join("\n") });
      continue;
    }

    const image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/);
    if (image) {
      flush();
      blocks.push({ id: uid(), type: "image", alt: image[1], url: image[2] });
      continue;
    }

    buffer.push(line);
  }

  flush();
  return blocks;
}

function serialize(blocks) {
  return blocks
    .map((block) => {
      if (block.type === "text") return block.text.trim();
      if (block.type === "diagram") {
        if (!block.text.trim()) return "";
        return FENCE + (block.lang || "text") + "\n" + block.text.replace(/\s+$/, "") + "\n" + FENCE;
      }
      return block.url ? `![${block.alt || ""}](${block.url})` : "";
    })
    .filter(Boolean)
    .join("\n\n");
}

const field =
  "w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-foreground outline-none focus:border-accent";
const small =
  "rounded-lg border border-white/20 bg-black/40 px-3 py-1.5 text-sm text-white hover:border-accent disabled:opacity-50";
const LABEL = { text: "Text", diagram: "Diagram", image: "Image" };

export default function LessonEditor({ lesson, courseSlug }) {
  const [blocks, setBlocks] = useState(() => parse(lesson.content ?? ""));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef(null);
  const insertAt = useRef(0);

  const patch = (id, change) =>
    setBlocks((list) => list.map((block) => (block.id === id ? { ...block, ...change } : block)));

  const insert = (index, block) =>
    setBlocks((list) => [...list.slice(0, index), { id: uid(), ...block }, ...list.slice(index)]);

  const move = (index, step) =>
    setBlocks((list) => {
      const to = index + step;
      if (to < 0 || to >= list.length) return list;
      const copy = [...list];
      [copy[index], copy[to]] = [copy[to], copy[index]];
      return copy;
    });

  const remove = (block, index) => {
    if (block.type !== "image" && block.text?.trim() && !window.confirm("Remove this block?")) return;
    setBlocks((list) => list.filter((_, i) => i !== index));
  };

  function add(index, type) {
    if (type === "image") {
      insertAt.current = index;
      fileRef.current?.click();
    } else if (type === "text") {
      insert(index, { type: "text", text: "" });
    } else {
      insert(index, { type: "diagram", lang: "text", text: "" });
    }
  }

  async function upload(file, index) {
    if (!file.type.startsWith("image/")) {
      setMessage("That file is not an image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("That image is over 5 MB. Please use a smaller one.");
      return;
    }

    setBusy(true);
    setMessage("Uploading image...");

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    );

    const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    const path = `${lesson.id}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("lesson-images")
      .upload(path, file, { contentType: file.type, cacheControl: "31536000" });

    setBusy(false);

    if (error) {
      setMessage("Upload failed: " + error.message);
      return;
    }

    const { data } = supabase.storage.from("lesson-images").getPublicUrl(path);
    insert(index, { type: "image", alt: "", url: data.publicUrl });
    setMessage("");
  }

  // The "+ Text  + Diagram  + Image" row that sits between blocks
  const addRow = (index) => (
    <div className="flex flex-wrap gap-2 py-2">
      <button type="button" className={small} onClick={() => add(index, "text")}>
        + Text
      </button>
      <button type="button" className={small} onClick={() => add(index, "diagram")}>
        + Diagram
      </button>
      <button type="button" className={small} disabled={busy} onClick={() => add(index, "image")}>
        {busy ? "Uploading..." : "+ Image"}
      </button>
    </div>
  );

  return (
    <>
      <form action={updateLesson} className="mt-6 grid gap-4">
        <input type="hidden" name="id" value={lesson.id} />
        <input type="hidden" name="content" value={serialize(blocks)} />

        <label className="grid gap-1 text-sm text-white">
          Lesson title
          <input name="title" defaultValue={lesson.title} required className={field} />
        </label>

        <label className="flex items-center gap-3 text-white">
          <input
            type="checkbox"
            name="published"
            defaultChecked={lesson.published}
            className="h-5 w-5 accent-[#2E9E4F]"
          />
          Published (visible to readers)
        </label>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload(file, insertAt.current);
            event.target.value = "";
          }}
        />

        <div>
          <p className="text-sm text-white">Lesson content</p>
          <p className="mt-1 text-sm text-muted">
            Add blocks in the order readers should see them. In a text block, start a line with “## ” to
            make a heading.
          </p>

          {message && (
            <p role="status" className="mt-2 text-sm text-accent">
              {message}
            </p>
          )}

          <div className="mt-2">
            {addRow(0)}

            {blocks.map((block, i) => (
              <Fragment key={block.id}>
                <div className="rounded-2xl border border-white/15 bg-black/40 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-accent">{LABEL[block.type]}</p>
                    <div className="flex gap-1">
                      <button type="button" aria-label="Move up" className={small} onClick={() => move(i, -1)}>
                        ↑
                      </button>
                      <button type="button" aria-label="Move down" className={small} onClick={() => move(i, 1)}>
                        ↓
                      </button>
                      <button
                        type="button"
                        aria-label="Remove block"
                        className="rounded-lg border border-white/20 px-3 py-1.5 text-sm text-red-300 hover:border-red-300"
                        onClick={() => remove(block, i)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {block.type === "text" && (
                    <textarea
                      value={block.text}
                      placeholder="Write here..."
                      rows={Math.max(4, block.text.split("\n").length + 1)}
                      onChange={(event) => patch(block.id, { text: event.target.value })}
                      onPaste={(event) => {
                        const file = Array.from(event.clipboardData.files).find((f) =>
                          f.type.startsWith("image/")
                        );
                        if (file) {
                          event.preventDefault();
                          upload(file, i + 1);
                        }
                      }}
                      className={`${field} leading-7`}
                    />
                  )}

                  {block.type === "diagram" && (
                    <textarea
                      value={block.text}
                      placeholder="Paste or type your diagram here"
                      rows={Math.max(6, block.text.split("\n").length + 1)}
                      wrap="off"
                      spellCheck={false}
                      onChange={(event) => patch(block.id, { text: event.target.value })}
                      className={`${field} overflow-x-auto font-mono text-sm leading-6`}
                    />
                  )}

                  {block.type === "image" && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={block.url}
                      alt=""
                      className="mx-auto max-h-80 max-w-full rounded-xl border border-white/15"
                    />
                  )}
                </div>

                {addRow(i + 1)}
              </Fragment>
            ))}
          </div>
        </div>

        <div className="max-w-xs">
          <SubmitButton>Save lesson</SubmitButton>
        </div>
      </form>

      <form action={deleteLesson} className="mt-8">
        <input type="hidden" name="id" value={lesson.id} />
        <input type="hidden" name="courseSlug" value={courseSlug} />
        <SubmitButton
          pendingText="Deleting..."
          confirm="Delete this lesson? This cannot be undone."
          className="text-sm text-red-300 hover:text-red-200"
        >
          Delete this lesson
        </SubmitButton>
      </form>
    </>
  );
}
