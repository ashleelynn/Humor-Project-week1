"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

// The database checks the drop is yours and the caption belongs to it.
export async function pickCaption(formData: FormData) {
  const dropId = Number(formData.get("drop_id"));
  const captionId = Number(formData.get("caption_id"));
  if (!Number.isInteger(dropId) || !Number.isInteger(captionId)) return;

  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.rpc("pick_caption", { drop_id: dropId, caption_id: captionId });
  if (error) console.error("Picking a caption failed", error);

  revalidatePath("/my-posts");
  revalidatePath("/photo-booth");
}
