import { describe, expect, it } from "vitest";
import {
  authorizeSaeAction,
  SAE_SIMULATION_BANNER,
  type SaeAuthorizationContext,
} from "./sae-authorization";

const realNurse: SaeAuthorizationContext = {
  role: "nurse",
  context: "real_care",
  authenticated: true,
  professionalRegistrationVerified: true,
  institutionalLinkActive: true,
  assignedToPatient: true,
};

describe("authorizeSaeAction", () => {
  it("denies unauthenticated requests", () => {
    expect(
      authorizeSaeAction("view_educational_content", {
        role: "nurse",
        context: "training",
        authenticated: false,
      }).reason,
    ).toBe("unauthenticated");
  });

  it("allows a verified nurse to issue a prescription for an assigned patient", () => {
    expect(authorizeSaeAction("issue_nursing_prescription", realNurse).allowed).toBe(true);
  });

  it("denies a technician from issuing a nursing prescription", () => {
    expect(
      authorizeSaeAction("issue_nursing_prescription", {
        ...realNurse,
        role: "nursing_technician",
      }).reason,
    ).toBe("role_not_permitted");
  });

  it("denies real-care access without an institutional link", () => {
    expect(
      authorizeSaeAction("view_patient_record", {
        ...realNurse,
        institutionalLinkActive: false,
      }).reason,
    ).toBe("institutional_link_required");
  });

  it("denies patient access without assignment", () => {
    expect(
      authorizeSaeAction("view_patient_record", {
        ...realNurse,
        assignedToPatient: false,
      }).reason,
    ).toBe("patient_assignment_required");
  });

  it("keeps students in the simulation context in this initial implementation", () => {
    expect(
      authorizeSaeAction("record_vital_signs", {
        role: "nursing_student",
        context: "real_care",
        authenticated: true,
        supervisedByVerifiedNurse: true,
      }).reason,
    ).toBe("role_not_permitted");
  });

  it("requires a marked simulation dataset for training actions", () => {
    expect(
      authorizeSaeAction("establish_nursing_diagnosis", {
        role: "nursing_student",
        context: "training",
        authenticated: true,
        simulationDataset: false,
      }).reason,
    ).toBe("simulation_only");
  });

  it("exposes the mandatory simulation warning", () => {
    expect(SAE_SIMULATION_BANNER).toContain("SEM VALIDADE ASSISTENCIAL");
  });
});
