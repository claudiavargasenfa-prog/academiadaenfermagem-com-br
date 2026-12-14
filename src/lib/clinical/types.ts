import type { Database } from "@/integrations/supabase/types";

type T = Database["public"]["Tables"];
export type CareEnvironment = Database["public"]["Enums"]["care_environment"];
export const CARE_ENVIRONMENTS: readonly CareEnvironment[] = ["training", "clinical"] as const;

export type PatientRecord = T["patient_records"]["Row"];
export type PatientHistoryEntry = T["patient_history_entries"]["Row"];
export type ClinicalEncounter = T["clinical_encounters"]["Row"];
export type NursingAssessment = T["nursing_assessments"]["Row"];
export type NursingDiagnosis = T["nursing_diagnoses"]["Row"];
export type NursingPlan = T["nursing_plans"]["Row"];
export type NursingPrescription = T["nursing_prescriptions"]["Row"];
export type NursingImplementationCheck = T["nursing_implementation_checks"]["Row"];
export type NursingEvolution = T["nursing_evolutions"]["Row"];
export type TrainingSession = T["training_sessions"]["Row"];
export type TrainingAttempt = T["training_attempts"]["Row"];

/** Inserts never carry owner_id/author_id: the database fills them from the session (auth.uid()). */
type Ins<K extends keyof T> = Omit<T[K]["Insert"], "owner_id" | "author_id" | "executor_id" | "id" | "created_at" | "updated_at">;
export type NewPatient = Ins<"patient_records">;
export type NewEncounter = Ins<"clinical_encounters">;
export type NewAssessment = Ins<"nursing_assessments">;
export type NewDiagnosis = Ins<"nursing_diagnoses">;
export type NewPrescription = Ins<"nursing_prescriptions">;
export type NewEvolution = Ins<"nursing_evolutions">;
export type NewTrainingSession = Ins<"training_sessions">;
export type NewTrainingAttempt = Ins<"training_attempts">;
