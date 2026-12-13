import { describe, expect, it } from "vitest";
import {
  assertRealCareContext,
  assertSimulationContext,
  isSimulationContext,
  SIMULATION_WARNING,
  type CareRecordContext,
} from "./sae-care-model";

describe("SAE care context", () => {
  const training: CareRecordContext = {
    mode: "training",
    metadata: {
      isSynthetic: true,
      banner: SIMULATION_WARNING,
      scenarioId: "scenario-demo-001",
    },
  };

  const realCare: CareRecordContext = {
    mode: "real_care",
    metadata: {
      isSynthetic: false,
      institutionId: "institution-id",
      unitId: "unit-id",
      encounterId: "encounter-id",
    },
  };

  it("recognizes a synthetic training context", () => {
    expect(isSimulationContext(training)).toBe(true);
  });

  it("accepts real care only when explicitly marked non-synthetic", () => {
    expect(() => assertRealCareContext(realCare)).not.toThrow();
  });

  it("blocks simulation from the real-care flow", () => {
    expect(() => assertRealCareContext(training)).toThrow(
      /contexto não está identificado como atendimento real/,
    );
  });

  it("blocks real care from the simulation-only assertion", () => {
    expect(() => assertSimulationContext(realCare)).toThrow(
      /contexto não está identificado como simulação/,
    );
  });

  it("keeps the mandatory warning text stable", () => {
    expect(SIMULATION_WARNING).toBe("SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL");
  });
});
