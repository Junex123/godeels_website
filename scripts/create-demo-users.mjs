import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.DEMO_ACCOUNT_PASSWORD;

if (process.env.ALLOW_DEMO_USERS !== "true") {
  throw new Error("Set ALLOW_DEMO_USERS=true only for a dedicated development/test Supabase project.");
}
if (!url || !serviceKey || !password || password.length < 12) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and DEMO_ACCOUNT_PASSWORD (12+ characters).");
}
if (!url.includes("supabase.co")) throw new Error("Unexpected Supabase URL.");

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const accounts = [
  { email: "demo.customer@godeels.test", name: "GoDeels Demo Customer", role: "user" },
  { email: "demo.agent@godeels.test", name: "GoDeels Demo Agent", role: "agent" },
  { email: "demo.admin@godeels.test", name: "GoDeels Demo Admin", role: "admin" },
];

for (const account of accounts) {
  const { data: listed, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) throw listError;
  const existing = listed.users.find((user) => user.email?.toLowerCase() === account.email);
  const payload = {
    email: account.email,
    password,
    email_confirm: true,
    user_metadata: { name: account.name, signup_type: account.role === "agent" ? "agent" : "customer" },
    app_metadata: { role: account.role },
  };

  const result = existing
    ? await supabase.auth.admin.updateUserById(existing.id, payload)
    : await supabase.auth.admin.createUser(payload);

  if (result.error) throw result.error;
  console.log(`Ready: ${account.email} (role: ${account.role})`);
}

console.log("Demo accounts created/updated. Use only in a non-production Supabase project.");
