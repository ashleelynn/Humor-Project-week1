import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Email confirmation links and Google sign-ins land here with a one-time code.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // A new account outside allowed_signup_domains / whitelisted_emails is refused by the database.
  if (/saving new user/i.test(searchParams.get("error_description") ?? "")) {
    return NextResponse.redirect(`${origin}/login?error=not-allowed`);
  }

  if (code) {
    const supabase = createClient(await cookies());
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
  }

  return NextResponse.redirect(`${origin}/login?error=confirm`);
}
