import { supabase } from "@/integrations/supabase/client";
import type {
  CareEnvironment, NewAssessment, NewDiagnosis, NewEncounter, NewEvolution, NewPatient,
  NewPrescription, NewTrainingAttempt, NewTrainingSession,
} from "./types";

/**
 * Minimal typed access layer. Every query is scoped by environment so training
 * and clinical data never mix; RLS additionally restricts rows to auth.uid().
 * owner_id is never sent by the client (DB default auth.uid() + RLS check).
 */
function ok<D>(r: { data: D | null; error: { message: string } | null }): D {
  if (r.error) throw new Error(r.error.message);
  return r.data as D;
}

export const patients = {
  list: async (env: CareEnvironment) =>
    ok(await supabase.from("patient_records").select("*").eq("environment", env).eq("is_archived", false).order("created_at", { ascending: false }).limit(200)),
  get: async (env: CareEnvironment, id: string) =>
    ok(await supabase.from("patient_records").select("*").eq("environment", env).eq("id", id).maybeSingle()),
  create: async (p: NewPatient) => ok(await supabase.from("patient_records").insert(p).select().single()),
};

export const encounters = {
  listByPatient: async (env: CareEnvironment, patientId: string) =>
    ok(await supabase.from("clinical_encounters").select("*").eq("environment", env).eq("patient_id", patientId).order("started_at", { ascending: false })),
  create: async (e: NewEncounter) => ok(await supabase.from("clinical_encounters").insert(e).select().single()),
  close: async (env: CareEnvironment, id: string) =>
    ok(await supabase.from("clinical_encounters").update({ status: "closed", ended_at: new Date().toISOString() }).eq("environment", env).eq("id", id).select().single()),
};

type EncTable = "nursing_assessments" | "nursing_diagnoses" | "nursing_prescriptions" | "nursing_evolutions";
const byEncounter = (table: EncTable) =>
  async (env: CareEnvironment, encounterId: string) =>
    ok(await (supabase.from(table) as unknown as ReturnType<typeof supabase.from<"nursing_assessments">>).select("*").eq("environment", env).eq("encounter_id", encounterId).order("created_at"));

export const assessments = { list: byEncounter("nursing_assessments"), create: async (a: NewAssessment) => ok(await supabase.from("nursing_assessments").insert(a).select().single()) };
export const diagnoses = { list: byEncounter("nursing_diagnoses"), create: async (d: NewDiagnosis) => ok(await supabase.from("nursing_diagnoses").insert(d).select().single()) };
export const prescriptions = { list: byEncounter("nursing_prescriptions"), create: async (p: NewPrescription) => ok(await supabase.from("nursing_prescriptions").insert(p).select().single()) };
export const evolutions = { list: byEncounter("nursing_evolutions"), create: async (e: NewEvolution) => ok(await supabase.from("nursing_evolutions").insert(e).select().single()) };

export const training = {
  listSessions: async () => ok(await supabase.from("training_sessions").select("*").order("created_at", { ascending: false }).limit(100)),
  startSession: async (s: NewTrainingSession) => ok(await supabase.from("training_sessions").insert(s).select().single()),
  addAttempt: async (a: NewTrainingAttempt) => ok(await supabase.from("training_attempts").insert(a).select().single()),
  listAttempts: async (sessionId: string) => ok(await supabase.from("training_attempts").select("*").eq("session_id", sessionId).order("created_at")),
};
