import { createClient } from "@supabase/supabase-js";
import fs from "fs";

// Baca .env.local secara manual
const envFile = fs.readFileSync(".env.local", "utf-8");
const env = Object.fromEntries(
  envFile.split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split("=").map(s => s.trim()))
);

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

async function createDemoAccount({ email, password, username, fullName, role, teacherId }) {
  const { data: userData, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, username }
  });
  if (error) {
    console.error(`Gagal membuat ${email}:`, error.message);
    return;
  }
  const uid = userData.user.id;
  await supabase.from("profiles").upsert({ id: uid, username, email, full_name: fullName, is_active: true });
  await supabase.from("user_roles").upsert({ user_id: uid, role });
  if (teacherId) {
    await supabase.from("teachers").update({ user_id: uid }).eq("id", teacherId);
  }
  console.log(`Berhasil membuat akun ${role}: ${email} / ${password}`);
}

async function main() {
  await createDemoAccount({
    email: "admin@alkholily.sch.id",
    password: "ChangeMeAdmin123!",
    username: "superadmin",
    fullName: "Administrator Yayasan Al-Kholily",
    role: "super_admin"
  });
  await createDemoAccount({
    email: "guru.demo@alkholily.sch.id",
    password: "ChangeMeGuru123!",
    username: "ustadz.rahman",
    fullName: "Ust. Abdul Rahman, S.Pd.I (Demo)",
    role: "guru",
    teacherId: "77777777-7777-7777-7777-777777777701"
  });
}

main();
