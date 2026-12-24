import * as dotenv from "dotenv";
import * as path from "path";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";

// Load environment variables from .env before reading any of them.
dotenv.config({ path: path.join(process.cwd(), ".env") });

async function setupAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!adminEmail || !adminPassword) {
    console.error(
      "Please set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file"
    );
    process.exit(1);
  }

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env file"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const email = adminEmail.trim().toLowerCase();

    const { data: existingUser, error: lookupError } = await supabase
      .from("admin_users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    if (existingUser) {
      console.log("Admin user already exists");
      return;
    }

    const passwordHash = await bcrypt.hash(adminPassword, 12);

    const { error: insertError } = await supabase.from("admin_users").insert({
      email,
      password_hash: passwordHash,
      role: "admin",
    });

    if (insertError) {
      throw new Error(insertError.message);
    }

    console.log("Admin user created successfully");
  } catch (error) {
    console.error("Error creating admin user:", error);
    process.exitCode = 1;
  }
}

setupAdmin();
