import * as dotenv from "dotenv";
import * as path from "path";
import nodemailer from "nodemailer";

dotenv.config({ path: path.join(process.cwd(), ".env") });

async function main() {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;

  if (!user || !pass) {
    console.error("MAIL_USER and MAIL_PASS must be set in .env");
    process.exitCode = 1;
    return;
  }

  const normalizedPass = pass.replace(/\s+/g, "");
  console.log(`MAIL_USER: ${user}`);
  console.log(
    `MAIL_PASS: ${normalizedPass.length} characters${
      /\s/.test(pass) ? " (contains whitespace)" : ""
    }`
  );

  if (pass !== normalizedPass) {
    console.warn(
      "Warning: MAIL_PASS contains spaces. Gmail App Passwords should be 16 characters with no spaces."
    );
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: normalizedPass },
  });

  try {
    await transporter.verify();
    console.log("SMTP connection verified. Gmail credentials are accepted.");
  } catch (error) {
    const err = error as {
      code?: string;
      responseCode?: number;
      message?: string;
      response?: string;
    };
    const detail = [err.message, err.response].filter(Boolean).join(" | ");
    console.error("SMTP verification failed:", detail || error);

    const authFailed =
      err.code === "EAUTH" ||
      err.responseCode === 535 ||
      /535|5\.7\.8|Username and Password not accepted/i.test(detail);

    if (authFailed) {
      console.error(`
Gmail rejected the login (535-5.7.8 Username and Password not accepted).
This is almost always an invalid or expired Gmail App Password, not a code bug.

Fix it:
  1. Confirm 2-Step Verification is enabled for ${user}: https://myaccount.google.com/security
  2. Create a new App Password: https://myaccount.google.com/apppasswords
     (choose "Mail" and your device; copy the 16-character password).
  3. Put the new value in .env as MAIL_PASS=<16-char-app-password>
     with no spaces and no quotes around it, then run: npm run test-mail
  4. Update the production variable too:
     Vercel Dashboard -> Project -> Settings -> Environment Variables ->
     MAIL_PASS (Production) -> paste the same App Password -> Redeploy.
     Also confirm MAIL_USER is set in Vercel Production to ${user}.
  5. Re-test: npm run test-mail, then submit the contact form on the live site.
`);
    } else if (err.code === "ECONNECTION" || err.code === "ETIMEDOUT") {
      console.error(
        "Could not reach Gmail SMTP. Check your network/firewall and try again."
      );
    }
    process.exitCode = 1;
  }
}

main();
