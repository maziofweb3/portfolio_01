import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables from .env FIRST, before any other imports
dotenv.config({ path: path.join(process.cwd(), ".env") });

// Now import other modules after environment variables are loaded
import dbConnect from "../lib/mongodb";
import { User } from "../lib/models/User";

async function setupAdmin() {
  await dbConnect();

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.error(
      "Please set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file"
    );
    process.exit(1);
  }

  try {
    // Type assertion to fix the TypeScript error
    const existingUser = await (User as any).findOne({ email: adminEmail });

    if (existingUser) {
      console.log("Admin user already exists");
      return;
    }

    const admin = new (User as any)({
      email: adminEmail,
      password: adminPassword,
      role: "admin",
    });

    await admin.save();
    console.log("Admin user created successfully");
  } catch (error) {
    console.error("Error creating admin user:", error);
  }
}

setupAdmin();
