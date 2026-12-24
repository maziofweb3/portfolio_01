import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/server";

export interface AdminUserRecord {
  id: string;
  email: string;
  password_hash: string;
  role: "admin";
}

export async function findAdminByEmail(
  email: string
): Promise<AdminUserRecord | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("admin_users")
    .select("id, email, password_hash, role")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to look up admin user: ${error.message}`);
  }

  return (data as AdminUserRecord | null) ?? null;
}

export async function createAdminUser(
  email: string,
  passwordHash: string
): Promise<AdminUserRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("admin_users")
    .insert({
      email: email.toLowerCase(),
      password_hash: passwordHash,
      role: "admin",
    })
    .select("id, email, password_hash, role")
    .single();

  if (error) {
    throw new Error(`Failed to create admin user: ${error.message}`);
  }

  return data as AdminUserRecord;
}
