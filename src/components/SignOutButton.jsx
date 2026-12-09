"use client";

import { createClient } from "@/lib/supabase-browser";

export default function SignOutButton() {
  async function signOut() {
    await createClient().auth.signOut();
    window.location.assign("/admin/login");
  }

  return (
    <button type="button" onClick={signOut} className="btn">
      Sign out
    </button>
  );
}
