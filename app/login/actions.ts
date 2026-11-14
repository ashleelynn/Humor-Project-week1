"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type AuthState = { error: string | null; message: string | null; email?: string };

export async function authenticate(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const intent = formData.get("intent");

  if (!email || !password) return { error: "Email and password, please.", message: null, email };

  const supabase = createClient(await cookies());

  if (intent === "signup") {
    const origin = (await headers()).get("origin") ?? "";
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    if (error) {
      // The database refuses addresses outside allowed_signup_domains / whitelisted_emails.
      const notAllowed = /saving new user/i.test(error.message);
      return { error: notAllowed ? "The booth is invite-only for now. Sign up with your school email." : error.message, message: null, email };
    }
    if (!data.session) {
      return { error: null, message: "Check your inbox to confirm your email, then come back and sign in.", email };
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message, message: null, email };
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signInWithGoogle() {
  const origin = (await headers()).get("origin") ?? "";
  const supabase = createClient(await cookies());
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}
