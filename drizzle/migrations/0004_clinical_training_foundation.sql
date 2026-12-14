CREATE TYPE public.care_environment AS ENUM ('training','clinical');

CREATE TABLE public.patient_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 200),
  birth_date date,
  sex text CHECK (sex IN ('F','M','I','NI')),
  external_ref text,
  institution_id uuid,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id, environment)
);
COMMENT ON COLUMN public.patient_records.institution_id IS 'Reserved for future institutions; no FK yet, optional.';

CREATE TABLE public.patient_history_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  patient_id uuid NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  entry_type text NOT NULL CHECK (entry_type IN ('antecedente','alergia','medicacao_uso','cirurgia','internacao','habito','familiar','outro')),
  content jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(content)='object'),
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (patient_id, owner_id, environment) REFERENCES public.patient_records(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.clinical_encounters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  patient_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','cancelled')),
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  sector text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ended_at IS NULL OR ended_at >= started_at),
  UNIQUE (id, owner_id, environment),
  FOREIGN KEY (patient_id, owner_id, environment) REFERENCES public.patient_records(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.nursing_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  encounter_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','final','revised')),
  anamnesis jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(anamnesis)='object'),
  physical_exam jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(physical_exam)='object'),
  vital_signs jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(vital_signs)='object'),
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(evidence)='array'),
  revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
  revises_id uuid REFERENCES public.nursing_assessments(id) ON DELETE SET NULL,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  assessed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (encounter_id, owner_id, environment) REFERENCES public.clinical_encounters(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.nursing_diagnoses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  encounter_id uuid NOT NULL,
  adec_code text NOT NULL CHECK (length(btrim(adec_code)) > 0),
  snapshot jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(snapshot)='object'),
  kind text NOT NULL DEFAULT 'hypothesis' CHECK (kind IN ('hypothesis','confirmed','discarded')),
  priority smallint CHECK (priority BETWEEN 1 AND 5),
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id, environment),
  FOREIGN KEY (encounter_id, owner_id, environment) REFERENCES public.clinical_encounters(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.nursing_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  encounter_id uuid NOT NULL,
  diagnosis_id uuid NOT NULL,
  goals jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(goals)='array'),
  expected_results text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','achieved','partially','not_achieved','cancelled')),
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (encounter_id, owner_id, environment) REFERENCES public.clinical_encounters(id, owner_id, environment) ON DELETE CASCADE,
  FOREIGN KEY (diagnosis_id, owner_id, environment) REFERENCES public.nursing_diagnoses(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.nursing_prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  encounter_id uuid NOT NULL,
  diagnosis_id uuid,
  intervention text NOT NULL CHECK (length(btrim(intervention)) > 0),
  schedule jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(schedule)='array'),
  frequency text,
  priority text NOT NULL DEFAULT 'routine' CHECK (priority IN ('routine','high','urgent')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','completed','cancelled')),
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id, environment),
  FOREIGN KEY (encounter_id, owner_id, environment) REFERENCES public.clinical_encounters(id, owner_id, environment) ON DELETE CASCADE,
  FOREIGN KEY (diagnosis_id, owner_id, environment) REFERENCES public.nursing_diagnoses(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.nursing_implementation_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  prescription_id uuid NOT NULL,
  scheduled_for timestamptz,
  performed_at timestamptz NOT NULL DEFAULT now(),
  outcome text NOT NULL DEFAULT 'done' CHECK (outcome IN ('done','not_done','refused','delayed')),
  notes text,
  executor_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (prescription_id, owner_id, environment) REFERENCES public.nursing_prescriptions(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.nursing_evolutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  environment public.care_environment NOT NULL,
  encounter_id uuid NOT NULL,
  content text NOT NULL CHECK (length(btrim(content)) > 0),
  structured jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(structured)='object'),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','signed','amended')),
  revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
  revises_id uuid REFERENCES public.nursing_evolutions(id) ON DELETE SET NULL,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (encounter_id, owner_id, environment) REFERENCES public.clinical_encounters(id, owner_id, environment) ON DELETE CASCADE
);

CREATE TABLE public.training_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  scenario_slug text,
  patient_template_id uuid,
  encounter_id uuid REFERENCES public.clinical_encounters(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed','abandoned')),
  score numeric(6,2) CHECK (score IS NULL OR score >= 0),
  max_score numeric(6,2) CHECK (max_score IS NULL OR max_score >= 0),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (finished_at IS NULL OR finished_at >= started_at)
);
COMMENT ON COLUMN public.training_sessions.patient_template_id IS 'Future FK to shared fictional patient catalog (later stage).';

CREATE TABLE public.training_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES public.training_sessions(id) ON DELETE CASCADE,
  step text NOT NULL CHECK (length(btrim(step)) > 0),
  answer jsonb NOT NULL DEFAULT '{}'::jsonb,
  evaluation jsonb NOT NULL DEFAULT '{}'::jsonb,
  score numeric(6,2) CHECK (score IS NULL OR score >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- training encounters only for training sessions
CREATE OR REPLACE FUNCTION public.training_session_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.encounter_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.clinical_encounters e WHERE e.id = NEW.encounter_id AND e.owner_id = NEW.owner_id AND e.environment = 'training') THEN
    RAISE EXCEPTION 'training_session_requires_own_training_encounter';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_training_session_guard BEFORE INSERT OR UPDATE ON public.training_sessions FOR EACH ROW EXECUTE FUNCTION public.training_session_guard();

CREATE OR REPLACE FUNCTION public.training_attempt_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.training_sessions s WHERE s.id = NEW.session_id AND s.owner_id = NEW.owner_id) THEN
    RAISE EXCEPTION 'attempt_session_owner_mismatch';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_training_attempt_guard BEFORE INSERT OR UPDATE ON public.training_attempts FOR EACH ROW EXECUTE FUNCTION public.training_attempt_guard();

-- updated_at triggers, grants, RLS, indexes, policies
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['patient_records','patient_history_entries','clinical_encounters','nursing_assessments','nursing_diagnoses','nursing_plans','nursing_prescriptions','nursing_evolutions','training_sessions'] LOOP
    EXECUTE format('CREATE TRIGGER trg_%1$s_updated BEFORE UPDATE ON public.%1$I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['patient_records','patient_history_entries','clinical_encounters','nursing_assessments','nursing_diagnoses','nursing_plans','nursing_prescriptions','nursing_implementation_checks','nursing_evolutions','training_sessions','training_attempts'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "%1$s_owner_select" ON public.%1$I FOR SELECT TO authenticated USING (owner_id = (select auth.uid()))', t);
    EXECUTE format('CREATE POLICY "%1$s_owner_insert" ON public.%1$I FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()))', t);
    EXECUTE format('CREATE POLICY "%1$s_owner_update" ON public.%1$I FOR UPDATE TO authenticated USING (owner_id = (select auth.uid())) WITH CHECK (owner_id = (select auth.uid()))', t);
    EXECUTE format('CREATE POLICY "%1$s_owner_delete" ON public.%1$I FOR DELETE TO authenticated USING (owner_id = (select auth.uid()))', t);
  END LOOP;
END $$;

CREATE INDEX patient_records_owner_env_idx ON public.patient_records (owner_id, environment, created_at DESC);
CREATE INDEX patient_history_owner_env_idx ON public.patient_history_entries (owner_id, environment);
CREATE INDEX patient_history_patient_idx ON public.patient_history_entries (patient_id, occurred_at DESC);
CREATE INDEX patient_history_author_idx ON public.patient_history_entries (author_id);
CREATE INDEX encounters_owner_env_idx ON public.clinical_encounters (owner_id, environment, started_at DESC);
CREATE INDEX encounters_patient_idx ON public.clinical_encounters (patient_id);
CREATE INDEX assessments_owner_env_idx ON public.nursing_assessments (owner_id, environment);
CREATE INDEX assessments_encounter_idx ON public.nursing_assessments (encounter_id);
CREATE INDEX assessments_author_idx ON public.nursing_assessments (author_id);
CREATE INDEX assessments_revises_idx ON public.nursing_assessments (revises_id);
CREATE INDEX diagnoses_owner_env_idx ON public.nursing_diagnoses (owner_id, environment);
CREATE INDEX diagnoses_encounter_idx ON public.nursing_diagnoses (encounter_id);
CREATE INDEX diagnoses_author_idx ON public.nursing_diagnoses (author_id);
CREATE INDEX diagnoses_adec_idx ON public.nursing_diagnoses (adec_code);
CREATE INDEX plans_owner_env_idx ON public.nursing_plans (owner_id, environment);
CREATE INDEX plans_encounter_idx ON public.nursing_plans (encounter_id);
CREATE INDEX plans_diagnosis_idx ON public.nursing_plans (diagnosis_id);
CREATE INDEX plans_author_idx ON public.nursing_plans (author_id);
CREATE INDEX prescriptions_owner_env_idx ON public.nursing_prescriptions (owner_id, environment);
CREATE INDEX prescriptions_encounter_idx ON public.nursing_prescriptions (encounter_id);
CREATE INDEX prescriptions_diagnosis_idx ON public.nursing_prescriptions (diagnosis_id);
CREATE INDEX prescriptions_author_idx ON public.nursing_prescriptions (author_id);
CREATE INDEX checks_owner_env_idx ON public.nursing_implementation_checks (owner_id, environment);
CREATE INDEX checks_prescription_idx ON public.nursing_implementation_checks (prescription_id, performed_at DESC);
CREATE INDEX checks_executor_idx ON public.nursing_implementation_checks (executor_id);
CREATE INDEX evolutions_owner_env_idx ON public.nursing_evolutions (owner_id, environment);
CREATE INDEX evolutions_encounter_idx ON public.nursing_evolutions (encounter_id, recorded_at DESC);
CREATE INDEX evolutions_author_idx ON public.nursing_evolutions (author_id);
CREATE INDEX evolutions_revises_idx ON public.nursing_evolutions (revises_id);
CREATE INDEX training_sessions_owner_idx ON public.training_sessions (owner_id, created_at DESC);
CREATE INDEX training_sessions_encounter_idx ON public.training_sessions (encounter_id);
CREATE INDEX training_attempts_owner_idx ON public.training_attempts (owner_id);
CREATE INDEX training_attempts_session_idx ON public.training_attempts (session_id, created_at);