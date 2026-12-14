# Núcleo clínico e Centro de Treinamento (etapa 1)

Migration: `drizzle/migrations/0004_clinical_training_foundation.sql` (fluxo único: Drizzle; `supabase/migrations` é histórico legado).

```text
patient_records (owner_id, environment)
 ├─ patient_history_entries
 └─ clinical_encounters
     ├─ nursing_assessments (draft/final/revised, revises_id)
     ├─ nursing_diagnoses (adec_code + snapshot)
     │   ├─ nursing_plans
     │   └─ nursing_prescriptions ─ nursing_implementation_checks
     ├─ nursing_prescriptions (diagnosis_id opcional)
     └─ nursing_evolutions (draft/signed/amended, revises_id)
training_sessions (encounter_id → só encounter 'training' do próprio usuário)
 └─ training_attempts
```

## Separação training / clinical
- Enum `care_environment`. Cada filho referencia o pai por FK composta `(id, owner_id, environment)`: é impossível um atendimento 'training' apontar para um paciente 'clinical', ou para dado de outro usuário.
- O repositório (`src/lib/clinical/repository.ts`) sempre filtra por `environment`.

## Segurança
- RLS em todas as 11 tabelas: SELECT/INSERT/UPDATE/DELETE só com `owner_id = auth.uid()`, apenas `authenticated`; `anon` sem acesso.
- `owner_id`/`author_id` têm default `auth.uid()`; o cliente não os envia.
- Sem SECURITY DEFINER. Triggers de guarda (`training_session_guard`, `training_attempt_guard`) com search_path fixo.
- `institution_id` reservado (sem FK) para instituições futuras.

## Reversão (manual, se necessário)
`DROP TABLE` das 11 tabelas na ordem inversa, as funções `training_session_guard`/`training_attempt_guard` e o tipo `care_environment`.
