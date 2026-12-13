/**
 * Tipos de domínio do Assistente SAE.
 *
 * Estes tipos descrevem o modelo da aplicação, não o esquema efetivo do Supabase.
 * Não armazenar nem consultar dados reais de pacientes com base apenas nestes tipos.
 */

export type CareContext = "training" | "real_care";

export type ProfessionalCategory =
  | "nurse"
  | "nursing_technician"
  | "nursing_assistant";

export type LearnerCategory =
  | "nursing_student"
  | "technician_student";

export type CredentialStatus =
  | "not_submitted"
  | "pending_review"
  | "verified"
  | "rejected"
  | "expired"
  | "suspended";

export type InstitutionalLinkStatus =
  | "pending"
  | "active"
  | "suspended"
  | "ended";

export type NursingProcessStage =
  | "assessment"
  | "diagnosis"
  | "planning"
  | "implementation"
  | "evaluation";

export interface ProfessionalCredential {
  category: ProfessionalCategory;
  council: "COREN";
  state: string;
  registrationNumber: string;
  status: CredentialStatus;
  verifiedAt?: string;
  validUntil?: string;
}

export interface InstitutionalLink {
  institutionId: string;
  unitIds: string[];
  status: InstitutionalLinkStatus;
  startsAt: string;
  endsAt?: string;
}

export interface CareAssignment {
  patientId: string;
  encounterId: string;
  institutionId: string;
  unitId: string;
  teamId?: string;
  startsAt: string;
  endsAt?: string;
  active: boolean;
}

export interface CareIdentity {
  userId: string;
  context: CareContext;
  professionalCredential?: ProfessionalCredential;
  institutionalLink?: InstitutionalLink;
  assignment?: CareAssignment;
  supervisedByNurseUserId?: string;
}

export interface SimulationMetadata {
  isSynthetic: true;
  banner: "SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL";
  scenarioId: string;
}

export interface RealCareMetadata {
  isSynthetic: false;
  institutionId: string;
  unitId: string;
  encounterId: string;
}

export type CareRecordContext =
  | { mode: "training"; metadata: SimulationMetadata }
  | { mode: "real_care"; metadata: RealCareMetadata };

export const NURSING_PROCESS_STAGES: readonly NursingProcessStage[] = [
  "assessment",
  "diagnosis",
  "planning",
  "implementation",
  "evaluation",
] as const;

export const SIMULATION_WARNING =
  "SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL" as const;

export function isSimulationContext(
  context: CareRecordContext,
): context is Extract<CareRecordContext, { mode: "training" }> {
  return context.mode === "training" && context.metadata.isSynthetic === true;
}

/**
 * Validação defensiva de contexto para evitar que um registro de treinamento
 * seja enviado acidentalmente ao fluxo de atendimento real.
 */
export function assertRealCareContext(
  context: CareRecordContext,
): asserts context is Extract<CareRecordContext, { mode: "real_care" }> {
  if (context.mode !== "real_care" || context.metadata.isSynthetic !== false) {
    throw new Error(
      "Operação bloqueada: o contexto não está identificado como atendimento real.",
    );
  }
}

/** Dados sintéticos nunca podem ser apresentados como registro assistencial real. */
export function assertSimulationContext(
  context: CareRecordContext,
): asserts context is Extract<CareRecordContext, { mode: "training" }> {
  if (!isSimulationContext(context)) {
    throw new Error(
      "Operação bloqueada: o contexto não está identificado como simulação.",
    );
  }
}
