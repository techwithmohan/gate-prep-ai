import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import TestRunner from "./TestRunner";

export const dynamic = "force-dynamic";

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  const { data: paper } = await admin.from("papers").select("*").eq("id", id).eq("user_id", user.id).single();
  if (!paper) notFound();

  const { data: questions } = await admin
    .from("questions")
    .select("id, q_number, prompt, question_type, options, marks, topic")
    .eq("paper_id", id)
    .eq("user_id", user.id)
    .order("q_number");

  const { data: attempt } = await admin
    .from("attempts")
    .insert({ user_id: user.id, paper_id: id })
    .select("id")
    .single();

  return <TestRunner paperTitle={paper.title} attemptId={attempt!.id} questions={questions ?? []} />;
}
