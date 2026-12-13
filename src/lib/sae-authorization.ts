/**
 * Matriz de autorização do Assistente SAE.
 *
 * ATENÇÃO: este módulo é uma barreira de interface/UX, NÃO é controle de segurança.
 * Toda operação assistencial deverá ser validada também no servidor e no Supabase (RLS/RPC).
 * Não usar profiles.categoria, TrackSlug ou metadados enviados pelo cliente como prova
 * de habilitação profissional, vínculo institucional ou supervisão.
 */

export type SaeRole =
  | "nurse"
  | "nursing_technician"
  | "nursing_assistant"
  | "nursing_student"
  | "technician_student"
  | "platform_admin";

export type SaeContext = "training" | "real_care";

export type SaeAction =
  | "view_educational_content"
  | "view_simulation"
  | "create_simulation"
  | "view_patient_record"
  | "record_vital_signs"
  | "record_nursing_note"
  | "execute_prescribed_care"
  | "check_executed_care"
  | "consult_adec"
  | "establish_nursing_diagnosis"
  | "create_nursing_plan"
  | "issue_nursing_prescription"
  | "record_nursing_evolution"
  | "sign_own_professional_record"
  | "supervise_team"
  | "amend_signed_record"
  | "manage_platform_users";

export interface SaeAuthorizationContext {
  /** Papel atribuído por fonte institucional confiável; nunca derivado do formulário do usuário. */
  role: SaeRole;
  context: SaeContext;
  authenticated: boolean;
  professionalRegistrationVerified?: boolean;
  institutionalLinkActive?: boolean;
  assignedToPatient?: boolean;
  supervisedByVerifiedNurse?: boolean;
  simulationDataset?: boolean;
}

export interface SaeAuthorizationDecision {
  allowed: boolean;
  reason:
    | "unauthenticated"
    | "simulation_only"
    | "real_care_requires_professional_verification"
    | "institutional_link_required"
    | "patient_assignment_required"
    | "verified_nurse_supervision_required"
    | "role_not_permitted"
    | "training_context_required"
    | "allowed";
}

const STUDENT_ROLES: SaeRole[] = ["nursing_student", "technician_student"];
const LICENSED_ROLES: SaeRole[] = ["nurse", "nursing_technician", "nursing_assistant"];

const EDUCATIONAL_ACTIONS: SaeAction[] = [
  "view_educational_content",
  "view_simulation",
  "create_simulation",
];

const NURSE_ONLY_ACTIONS: SaeAction[] = [
  "establish_nursing_diagnosis",
  "create_nursing_plan",
  "issue_nursing_prescription",
  "record_nursing_evolution",
  "supervise_team",
  "amend_signed_record",
];

const TECHNICIAN_AND_ASSISTANT_ACTIONS: SaeAction[] = [
  "record_vital_signs",
  "record_nursing_note",
  "execute_prescribed_care",
  "check_executed_care",
  "consult_adec",
];

const STUDENT_TRAINING_ACTIONS: SaeAction[] = [
  "view_educational_content",
  "view_simulation",
  "create_simulation",
  "record_vital_signs",
  "record_nursing_note",
  "execute_prescribed_care",
  "check_executed_care",
  "consult_adec",
  "establish_nursing_diagnosis",
  "create_nursing_plan",
  "issue_nursing_prescription",
  "record_nursing_evolution",
];

function deny(
  reason: SaeAuthorizationDecision["reason"],
): SaeAuthorizationDecision {
  return { allowed: false, reason };
}

/**
 * Avalia somente a política preliminar de interface.
 * O servidor deve repetir e reforçar todas as verificações com dados confiáveis.
 */
export function authorizeSaeAction(
  action: SaeAction,
  ctx: SaeAuthorizationContext,
): SaeAuthorizationDecision {
  if (!ctx.authenticated) return deny("unauthenticated");

  if (EDUCATIONAL_ACTIONS.includes(action)) {
    if (ctx.context === "training") {
      if (ctx.role === "platform_admin" || STUDENT_ROLES.includes(ctx.role) || LICENSED_ROLES.includes(ctx.role)) {
        return { allowed: true, reason: "allowed" };
      }
    }
    if (ctx.context === "real_care" && action === "view_educational_content") {
      return { allowed: true, reason: "allowed" };
    }
    return deny("training_context_required");
  }

  if (action === "manage_platform_users") {
    return ctx.role === "platform_admin"
      ? { allowed: true, reason: "allowed" }
      : deny("role_not_permitted");
  }

  if (ctx.context === "training") {
    if (ctx.simulationDataset !== true) return deny("simulation_only");
    if (STUDENT_ROLES.includes(ctx.role)) {
      return STUDENT_TRAINING_ACTIONS.includes(action)
        ? { allowed: true, reason: "allowed" }
        : deny("role_not_permitted");
    }
    if (ctx.role === "platform_admin") {
      return action === "view_patient_record"
        ? deny("role_not_permitted")
        : { allowed: true, reason: "allowed" };
    }
    if (ctx.role === "nurse") {
      return { allowed: true, reason: "allowed" };
    }
    if (ctx.role === "nursing_technician" || ctx.role === "nursing_assistant") {
      return NURSE_ONLY_ACTIONS.includes(action) || action === "sign_own_professional_record"
        ? deny("role_not_permitted")
        : { allowed: true, reason: "allowed" };
    }
    return deny("role_not_permitted");
  }

  if (ctx.role === "platform_admin" || STUDENT_ROLES.includes(ctx.role)) {
    return deny("role_not_permitted");
  }

  if (!LICENSED_ROLES.includes(ctx.role)) return deny("role_not_permitted");
  if (ctx.professionalRegistrationVerified !== true) {
    return deny("real_care_requires_professional_verification");
  }
  if (ctx.institutionalLinkActive !== true) {
    return deny("institutional_link_required");
  }
  if (action === "view_patient_record" && ctx.assignedToPatient !== true) {
    return deny("patient_assignment_required");
  }
  if (ctx.assignedToPatient !== true) {
    return deny("patient_assignment_required");
  }

  if (ctx.role === "nurse") {
    return { allowed: true, reason: "allowed" };
  }

  if (NURSE_ONLY_ACTIONS.includes(action) || action === "sign_own_professional_record") {
    return deny("role_not_permitted");
  }

  if (TECHNICIAN_AND_ASSISTANT_ACTIONS.includes(action) || action === "view_patient_record") {
    return { allowed: true, reason: "allowed" };
  }

  return deny("role_not_permitted");
}

/** Aviso obrigatório em qualquer tela do ambiente de treinamento. */
export const SAE_SIMULATION_BANNER =
  "SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL";
