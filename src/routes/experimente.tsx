import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import {
  Activity, ArrowRight, BadgeCheck, BookOpen, Check, CheckCircle2,
  ClipboardList, Copy, FileCheck2, HeartPulse, LockKeyhole, RotateCcw,
  ShieldCheck, Sparkles, Stethoscope, Target, Workflow
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/experimente")({
  head: () => ({
    meta: [
      { title: "Experimente a SAE e a Prescrição | Academia da Enfermagem" },
      { name: "description", content: "Experimente uma demonstração interativa do Processo de Enfermagem e da prescrição de enfermagem na Academia da Enfermagem." },
      { property: "og:title", content: "Experimente a SAE e a Prescrição | Academia da Enfermagem" },
      { property: "og:description", content: "Conheça na prática como avaliação, raciocínio clínico, planejamento e prescrição se conectam." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://academiadaenfermagem.com.br/experimente" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://academiadaenfermagem.com.br/experimente" }],
  }),
  component: ExperimentePage,
});

type Finding = { id: string; label: string; detail: string; need: string };
type Care = { id: string; label: string; detail: string; frequency: string };

const findings: Finding[] = [
  { id: "pain", label: "Relata dor na região operada", detail: "Dor referida: 6/10 na escala numérica.", need: "Conforto e controle da dor" },
  { id: "mobility", label: "Apresenta mobilidade reduzida", detail: "Necessita de auxílio para sair do leito.", need: "Mobilidade e segurança" },
  { id: "dressing", label: "Curativo íntegro e sem sujidade visível", detail: "Curativo seco no momento da avaliação.", need: "Integridade da pele e acompanhamento" },
  { id: "nausea", label: "Refere náusea leve", detail: "Relato espontâneo durante a avaliação.", need: "Conforto gastrointestinal" },
];

const careOptions: Care[] = [
  { id: "vitals", label: "Verificar e registrar sinais vitais", detail: "Registrar valores, horário e alterações observadas.", frequency: "Conforme rotina institucional" },
  { id: "pain", label: "Avaliar e registrar intensidade da dor", detail: "Utilizar escala validada e reavaliar após intervenções.", frequency: "A cada 4 horas e se necessário" },
  { id: "mobility", label: "Auxiliar na mobilização segura", detail: "Observar tolerância, equilíbrio e necessidade de apoio.", frequency: "Conforme tolerância e plano assistencial" },
  { id: "dressing", label: "Observar condições do curativo", detail: "Registrar aspecto, integridade e intercorrências.", frequency: "A cada turno e se necessário" },
  { id: "comfort", label: "Promover medidas de conforto", detail: "Ajustar posicionamento e ambiente conforme necessidade.", frequency: "Durante o turno" },
  { id: "nausea", label: "Investigar e registrar náuseas", detail: "Caracterizar frequência, intensidade e fatores associados.", frequency: "A cada turno e se necessário" },
];

function ExperimentePage() {
  const [mode, setMode] = useState<"sae" | "prescricao">("sae");
  const [selected, setSelected] = useState<string[]>(["pain", "mobility", "dressing"]);
  const [step, setStep] = useState(0);
  const [patientName, setPatientName] = useState("Paciente demonstrativo");
  const [selectedCare, setSelectedCare] = useState<string[]>(["vitals", "pain", "mobility", "dressing"]);
  const [generated, setGenerated] = useState(false);
  const [evolutionNote, setEvolutionNote] = useState("Paciente permanece em observação. Reavaliar achados e resposta aos cuidados conforme plano assistencial.");

  const selectedFindings = useMemo(() => findings.filter((f) => selected.includes(f.id)), [selected]);
  const selectedNeeds = useMemo(() => Array.from(new Set(selectedFindings.map((f) => f.need))), [selectedFindings]);
  const prescription = useMemo(() => careOptions.filter((c) => selectedCare.includes(c.id)), [selectedCare]);

  function toggleFinding(id: string) {
    setSelected((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
    setGenerated(false);
  }

  function toggleCare(id: string) {
    setSelectedCare((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
    setGenerated(false);
  }

  function resetDemo() {
    setSelected(["pain", "mobility", "dressing"]);
    setSelectedCare(["vitals", "pain", "mobility", "dressing"]);
    setStep(0);
    setGenerated(false);
    setPatientName("Paciente demonstrativo");
  }

  const summary = [
    "DEMONSTRAÇÃO EDUCACIONAL — CASO FICTÍCIO",
    "Identificação: " + patientName,
    "",
    "AVALIAÇÃO DE ENFERMAGEM",
    ...selectedFindings.map((f) => "• " + f.label + " — " + f.detail),
    "",
    "NECESSIDADES IDENTIFICADAS PARA ANÁLISE",
    ...selectedNeeds.map((n) => "• " + n),
    "",
    "PLANEJAMENTO E PRESCRIÇÃO DEMONSTRATIVA",
    ...prescription.map((c, i) => (i + 1) + ". " + c.label + " — " + c.frequency + ". " + c.detail),
    "",
    "EVOLUÇÃO DEMONSTRATIVA",
    evolutionNote,
    "",
    "Nota: conteúdo ilustrativo. A avaliação, os julgamentos clínicos e as condutas devem ser definidos e validados pelo enfermeiro responsável, considerando o paciente real e os protocolos institucionais.",
  ].join("\n");

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("Resumo demonstrativo copiado.");
    } catch {
      toast.error("Não foi possível copiar automaticamente neste dispositivo.");
    }
  }

  return (
    <AppShell publicRoute hideReferences>
      <main className="academia-experience relative -mx-4 -mt-6 min-h-screen overflow-hidden bg-[#06130F] text-white md:-mx-8 lg:-mx-12">
        <style>{`
          .academia-experience { isolation:isolate; background-image:radial-gradient(ellipse at 8% 15%,rgba(22,163,104,.13),transparent 34%),radial-gradient(ellipse at 92% 48%,rgba(217,167,73,.08),transparent 30%),linear-gradient(180deg,#06130f 0%,#071710 48%,#06130f 100%); }
          .academia-experience:before { content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.17;background-image:linear-gradient(rgba(196,225,207,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(196,225,207,.07) 1px,transparent 1px);background-size:58px 58px;mask-image:linear-gradient(to bottom,black,transparent 72%); }
          .academia-experience > section { position:relative; }
          .academia-experience > section:first-of-type { min-height:640px;display:flex;align-items:center;border:0;border-radius:0 0 42px 42px;box-shadow:0 35px 90px rgba(0,0,0,.26); }
          .academia-experience > section:first-of-type:after { content:"";position:absolute;inset:auto 8% -1px;height:1px;background:linear-gradient(90deg,transparent,rgba(235,196,111,.55),rgba(75,190,135,.45),transparent); }
          .academia-experience h1,.academia-experience h2 { text-wrap:balance; }
          .academia-experience a,.academia-experience button { -webkit-tap-highlight-color:transparent; }
          .academia-experience a:focus-visible,.academia-experience button:focus-visible,.academia-experience input:focus-visible,.academia-experience textarea:focus-visible { outline:2px solid #f2d28c;outline-offset:3px; }
          .academia-experience .rounded-3xl.border { box-shadow:0 24px 70px rgba(0,0,0,.18); }
          .academia-experience .rounded-2xl.border { transition:transform .25s ease,border-color .25s ease,background-color .25s ease,box-shadow .25s ease; }
          .academia-experience .rounded-2xl.border:hover { transform:translateY(-3px);border-color:rgba(179,225,195,.32);box-shadow:0 15px 32px rgba(0,0,0,.16); }
          .academia-experience #demonstracao { scroll-margin-top:100px; }
          .academia-experience #demonstracao > div { box-shadow:0 35px 100px rgba(0,0,0,.38),0 0 0 1px rgba(176,222,191,.05); }
          .academia-experience footer { background:linear-gradient(180deg,rgba(8,27,19,.1),rgba(2,10,7,.8)); }
          @media(max-width:767px){.academia-experience > section:first-of-type{min-height:auto;border-radius:0 0 28px 28px}.academia-experience:before{background-size:36px 36px}.academia-experience #demonstracao{scroll-margin-top:80px}}
          @media(prefers-reduced-motion:reduce){.academia-experience *{scroll-behavior:auto!important;transition:none!important}}
        `}</style>
        <section className="relative isolate overflow-hidden border-b border-emerald-300/15 bg-[radial-gradient(ellipse_at_75%_20%,rgba(30,112,79,.35),transparent_45%),linear-gradient(135deg,#06130F_0%,#0B211A_55%,#102B22_100%)]">
          <div className="pointer-events-none absolute -right-24 -top-20 h-96 w-96 rounded-full border border-emerald-200/10" />
          <div className="pointer-events-none absolute -right-10 top-8 h-72 w-72 rounded-full border border-amber-300/15" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.08fr_.92fr] md:py-20">
            <div className="relative z-10">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-200/10 px-3 py-2 text-[10px] font-black uppercase tracking-[.18em] text-amber-200 sm:text-xs">
                <Sparkles className="h-4 w-4" /> Conheça a experiência Academia da Enfermagem
              </div>
              <h1 className="max-w-3xl font-display text-4xl font-black leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
                O cuidado começa na avaliação. <span className="text-emerald-300">O plano nasce do raciocínio clínico.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-emerald-50/80 sm:text-lg">
                Experimente como as etapas do Processo de Enfermagem podem se conectar: da coleta de dados à organização das necessidades, do planejamento à prescrição e à evolução.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#demonstracao" onClick={() => setMode("sae")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-200 to-yellow-400 px-6 py-4 text-sm font-black text-emerald-950 shadow-lg shadow-amber-900/20 transition hover:-translate-y-0.5">
                  Experimentar a SAE <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#demonstracao" onClick={() => setMode("prescricao")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200/40 bg-white/5 px-6 py-4 text-sm font-bold text-white transition hover:bg-white/10">
                  Testar a prescrição
                </a>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-emerald-100/70">
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-300" /> Demonstração gratuita</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300" /> Caso totalmente fictício</span>
                <span className="inline-flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-emerald-300" /> Sem cadastro para experimentar</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute inset-8 rounded-full bg-emerald-400/20 blur-3xl" />
              <div className="relative rounded-[2rem] border border-emerald-200/20 bg-[#0B1D17]/90 p-4 shadow-2xl shadow-black/40 backdrop-blur">
                <div className="flex items-center justify-between border-b border-white/10 px-2 pb-4">
                  <div><p className="text-xs font-bold text-amber-200">ACADEMIA DA ENFERMAGEM</p><p className="mt-1 text-[10px] text-emerald-100/50">Processo de Enfermagem integrado</p></div>
                  <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[10px] font-bold text-emerald-200">DEMONSTRAÇÃO</span>
                </div>
                <div className="mt-4 rounded-2xl border border-emerald-200/15 bg-emerald-950/50 p-4">
                  <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-300/15 text-emerald-200"><Stethoscope className="h-6 w-6"/></div><div><p className="text-sm font-bold">Caso demonstrativo</p><p className="text-xs text-emerald-100/50">Paciente adulto · pós-operatório</p></div></div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    {[
                      ["01","Avaliação","Dados e achados"],
                      ["02","Raciocínio","Necessidades"],
                      ["03","Planejamento","Resultados esperados"],
                      ["04","Prescrição","Cuidados organizados"],
                    ].map(([n,t,d]) => <div key={n} className="rounded-xl border border-white/10 bg-white/[.04] p-3"><span className="text-[10px] font-black text-amber-200">{n}</span><p className="mt-1 text-sm font-bold">{t}</p><p className="text-[10px] text-emerald-100/50">{d}</p></div>)}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-300/10 px-4 py-3"><span className="text-xs text-emerald-100/80">Etapas conectadas em uma única experiência</span><Workflow className="h-5 w-5 text-amber-200"/></div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-10 mx-auto -mt-2 max-w-7xl px-4 sm:px-6">
          <div className="grid overflow-hidden rounded-2xl border border-emerald-100/10 bg-[#0C2118]/95 shadow-2xl shadow-black/30 sm:grid-cols-3">
            <div className="flex items-center gap-4 border-b border-white/10 px-5 py-5 sm:border-b-0 sm:border-r"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-300/10 text-emerald-200"><ClipboardList className="h-5 w-5"/></span><div><p className="text-sm font-black text-white">Processo integrado</p><p className="mt-1 text-xs text-emerald-50/55">As etapas se conectam</p></div></div>
            <div className="flex items-center gap-4 border-b border-white/10 px-5 py-5 sm:border-b-0 sm:border-r"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-200/10 text-amber-200"><Stethoscope className="h-5 w-5"/></span><div><p className="text-sm font-black text-white">Raciocínio clínico</p><p className="mt-1 text-xs text-emerald-50/55">Organização dos achados</p></div></div>
            <div className="flex items-center gap-4 px-5 py-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-200/10 text-sky-200"><FileCheck2 className="h-5 w-5"/></span><div><p className="text-sm font-black text-white">Prescrição estruturada</p><p className="mt-1 text-xs text-emerald-50/55">Prévia visual dos cuidados</p></div></div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-black uppercase tracking-[.2em] text-amber-200">Uma experiência, duas formas de conhecer</p>
            <h2 className="mt-3 font-display text-3xl font-black sm:text-4xl">Não fique apenas na apresentação. <span className="text-emerald-300">Experimente.</span></h2>
            <p className="mt-4 text-sm leading-7 text-emerald-50/65 sm:text-base">Escolha por onde deseja começar. Você poderá interagir com dados fictícios, visualizar informações organizadas e entender a proposta da plataforma.</p>
          </div>

          <div id="demonstracao" className="scroll-mt-24 pt-10">
            <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-emerald-200/15 bg-[#0B1D17] shadow-2xl shadow-black/30">
              <div className="border-b border-white/10 bg-[#102A21] p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-200">Laboratório interativo</p><h2 className="mt-1 text-xl font-black sm:text-2xl">Escolha sua demonstração</h2></div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-black/20 p-1">
                    <button onClick={() => { setMode("sae"); setGenerated(false); }} className={"rounded-lg px-4 py-3 text-xs font-black transition " + (mode === "sae" ? "bg-amber-200 text-emerald-950" : "text-emerald-50/70 hover:bg-white/5")}> <ClipboardList className="mr-1 inline h-4 w-4"/> Testar SAE</button>
                    <button onClick={() => { setMode("prescricao"); setGenerated(false); }} className={"rounded-lg px-4 py-3 text-xs font-black transition " + (mode === "prescricao" ? "bg-amber-200 text-emerald-950" : "text-emerald-50/70 hover:bg-white/5")}> <FileCheck2 className="mr-1 inline h-4 w-4"/> Prescrição</button>
                  </div>
                </div>
              </div>

              <div className="grid gap-0 lg:grid-cols-[.95fr_1.05fr]">
                <div className="border-b border-white/10 p-4 sm:p-6 lg:border-b-0 lg:border-r">
                  <div className="mb-5 flex items-center justify-between">
                    <div><p className="text-xs font-bold text-amber-200">CASO FICTÍCIO</p><p className="mt-1 text-sm font-bold">Adulto em pós-operatório</p></div>
                    <span className="rounded-full border border-emerald-200/20 px-2.5 py-1 text-[10px] text-emerald-100/60">Sem dados reais</span>
                  </div>
                  <label className="mb-5 block text-xs font-bold text-emerald-50/80">Identificação demonstrativa
                    <input value={patientName} onChange={(e) => setPatientName(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none transition focus:border-amber-200/70" />
                  </label>

                  {mode === "sae" ? (
                    <>
                      <div className="mb-4 flex items-center justify-between"><h3 className="font-bold">1. Avaliação de enfermagem</h3><span className="text-[10px] text-emerald-100/50">{selected.length} achados selecionados</span></div>
                      <p className="mb-4 text-xs leading-6 text-emerald-50/55">Selecione os achados observados no caso fictício para acompanhar como eles podem orientar a análise das necessidades.</p>
                      <div className="space-y-2">
                        {findings.map((f) => <button key={f.id} onClick={() => toggleFinding(f.id)} className={"flex w-full items-start gap-3 rounded-xl border p-3 text-left transition " + (selected.includes(f.id) ? "border-emerald-300/60 bg-emerald-300/10" : "border-white/10 bg-white/[.025] hover:border-white/25")}>
                          <span className={"mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border " + (selected.includes(f.id) ? "border-emerald-300 bg-emerald-300 text-emerald-950" : "border-white/25 text-transparent")}><Check className="h-3.5 w-3.5"/></span>
                          <span><span className="block text-xs font-bold">{f.label}</span><span className="mt-1 block text-[11px] leading-5 text-emerald-50/50">{f.detail}</span></span>
                        </button>)}
                      </div>
                      {step === 1 ? (
                        <div className="mt-4 rounded-xl border border-amber-200/20 bg-amber-200/5 p-4">
                          <p className="text-xs font-black text-amber-100">2. Análise das informações</p>
                          <p className="mt-2 text-[11px] leading-5 text-emerald-50/60">Revise as necessidades que emergem dos dados selecionados. A relação abaixo é ilustrativa e exige validação do enfermeiro.</p>
                          <div className="mt-3 flex flex-wrap gap-2">{selectedNeeds.map((n) => <span key={n} className="rounded-full bg-amber-200/10 px-3 py-2 text-[10px] font-semibold text-amber-100">{n}</span>)}</div>
                        </div>
                      ) : null}
                      {step === 2 ? (
                        <div className="mt-4 rounded-xl border border-sky-200/20 bg-sky-200/5 p-4">
                          <p className="text-xs font-black text-sky-100">3. Planejamento dos cuidados</p>
                          <p className="mt-2 text-[11px] leading-5 text-emerald-50/60">Selecione exemplos de cuidados para compor o plano demonstrativo. A seleção não equivale a uma prescrição clínica válida.</p>
                          <div className="mt-3 space-y-2">{careOptions.map((care) => <button key={care.id} onClick={() => toggleCare(care.id)} className={"flex w-full items-center gap-2 rounded-lg border p-2 text-left text-[10px] " + (selectedCare.includes(care.id) ? "border-emerald-300/50 bg-emerald-300/10 text-emerald-50" : "border-white/10 text-emerald-50/60")}><span className="w-4">{selectedCare.includes(care.id) ? "✓" : "○"}</span>{care.label}</button>)}</div>
                        </div>
                      ) : null}
                      {step === 3 ? (
                        <label className="mt-4 block rounded-xl border border-violet-200/20 bg-violet-200/5 p-4 text-xs font-black text-violet-100">4. Evolução e reavaliação
                          <textarea value={evolutionNote} onChange={(e) => setEvolutionNote(e.target.value)} rows={4} className="mt-3 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-xs font-normal leading-5 text-white outline-none focus:border-violet-200/60" />
                          <span className="mt-2 block text-[10px] font-normal leading-5 text-emerald-50/50">Campo livre apenas para este exemplo fictício. A evolução real deve refletir os achados e respostas efetivamente observados.</span>
                        </label>
                      ) : null}
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button onClick={() => setStep(Math.min(step + 1, 3))} disabled={selected.length === 0} className="rounded-xl bg-amber-200 px-4 py-3 text-xs font-black text-emerald-950 transition hover:bg-amber-100 disabled:opacity-40">Avançar etapa <ArrowRight className="ml-1 inline h-4 w-4"/></button>
                        <button onClick={resetDemo} className="rounded-xl border border-white/15 px-4 py-3 text-xs font-bold text-emerald-50/70 hover:bg-white/5"><RotateCcw className="mr-1 inline h-3.5 w-3.5"/> Reiniciar</button>
                      </div>
                      <div className="mt-5 grid grid-cols-4 gap-1.5">
                        {["Avaliar","Analisar","Planejar","Evoluir"].map((label,i)=><button key={label} onClick={() => setStep(i)} className={"rounded-lg px-1 py-2 text-[9px] font-bold " + (step === i ? "bg-emerald-300 text-emerald-950" : "bg-white/5 text-emerald-50/50")}>{String(i+1).padStart(2,"0")} · {label}</button>)}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mb-4 flex items-center justify-between"><h3 className="font-bold">Monte uma prescrição demonstrativa</h3><span className="text-[10px] text-emerald-100/50">{selectedCare.length} cuidados</span></div>
                      <p className="mb-4 text-xs leading-6 text-emerald-50/55">Marque os cuidados que deseja visualizar. Os itens são exemplos educacionais e não constituem prescrição para paciente real.</p>
                      <div className="space-y-2">
                        {careOptions.map((c) => <button key={c.id} onClick={() => toggleCare(c.id)} className={"flex w-full items-start gap-3 rounded-xl border p-3 text-left transition " + (selectedCare.includes(c.id) ? "border-emerald-300/60 bg-emerald-300/10" : "border-white/10 bg-white/[.025] hover:border-white/25")}>
                          <span className={"mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border " + (selectedCare.includes(c.id) ? "border-emerald-300 bg-emerald-300 text-emerald-950" : "border-white/25 text-transparent")}><Check className="h-3.5 w-3.5"/></span>
                          <span><span className="block text-xs font-bold">{c.label}</span><span className="mt-1 block text-[11px] leading-5 text-emerald-50/50">{c.frequency}</span></span>
                        </button>)}
                      </div>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button onClick={() => setGenerated(true)} disabled={selectedCare.length === 0} className="rounded-xl bg-amber-200 px-4 py-3 text-xs font-black text-emerald-950 transition hover:bg-amber-100 disabled:opacity-40">Visualizar prescrição <ArrowRight className="ml-1 inline h-4 w-4"/></button>
                        <button onClick={resetDemo} className="rounded-xl border border-white/15 px-4 py-3 text-xs font-bold text-emerald-50/70 hover:bg-white/5"><RotateCcw className="mr-1 inline h-3.5 w-3.5"/> Reiniciar</button>
                      </div>
                    </>
                  )}
                </div>

                <div className="bg-[#081811] p-4 sm:p-6">
                  <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-amber-200">Prévia em tempo real</p><h3 className="mt-1 font-bold">{mode === "sae" ? "Construção do Processo de Enfermagem" : "Prescrição de Enfermagem"}</h3></div><Activity className="h-5 w-5 text-emerald-300"/></div>
                  {mode === "sae" ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-white/10 bg-white/[.035] p-4">
                        <div className="flex items-center gap-2 text-emerald-200"><ClipboardList className="h-4 w-4"/><p className="text-xs font-black">AVALIAÇÃO</p></div>
                        {selectedFindings.length ? <ul className="mt-3 space-y-2">{selectedFindings.map((f)=><li key={f.id} className="text-xs leading-5 text-emerald-50/75"><span className="mr-2 text-emerald-300">•</span>{f.detail}</li>)}</ul> : <p className="mt-3 text-xs text-emerald-50/45">Selecione os achados ao lado para compor a avaliação.</p>}
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[.035] p-4">
                        <div className="flex items-center gap-2 text-amber-200"><Target className="h-4 w-4"/><p className="text-xs font-black">NECESSIDADES PARA ANÁLISE</p></div>
                        {selectedNeeds.length ? <div className="mt-3 flex flex-wrap gap-2">{selectedNeeds.map((n)=><span key={n} className="rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1.5 text-[10px] font-semibold text-amber-100">{n}</span>)}</div> : <p className="mt-3 text-xs text-emerald-50/45">As necessidades serão organizadas a partir dos achados selecionados.</p>}
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[.035] p-4">
                        <div className="flex items-center gap-2 text-sky-200"><Workflow className="h-4 w-4"/><p className="text-xs font-black">CONTINUIDADE DO PROCESSO</p></div>
                        <div className="mt-3 grid grid-cols-2 gap-2">{[["Planejamento","Resultados esperados e prioridades"],["Implementação","Cuidados definidos pelo enfermeiro"],["Evolução","Reavaliação e resposta apresentada"],["Registro","Documentação organizada e rastreável"]].map(([t,d])=><div key={t} className="rounded-lg bg-black/20 p-3"><p className="text-[11px] font-bold text-white">{t}</p><p className="mt-1 text-[10px] leading-4 text-emerald-50/45">{d}</p></div>)}</div>
                      </div>
                      <p className="rounded-xl border border-emerald-300/15 bg-emerald-300/5 p-3 text-[10px] leading-5 text-emerald-50/55">A demonstração organiza exemplos para fins de aprendizagem. Não realiza diagnóstico automático nem substitui a avaliação e a decisão do enfermeiro.</p>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-white/10 bg-[#F8FAF7] p-4 text-slate-800 shadow-xl sm:p-5">
                      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3"><div><p className="text-[9px] font-black tracking-[.16em] text-emerald-800">ACADEMIA DA ENFERMAGEM</p><h4 className="mt-1 text-base font-black">Prescrição de Enfermagem</h4><p className="mt-1 text-[10px] text-slate-500">Modelo demonstrativo · Caso fictício</p></div><FileCheck2 className="h-7 w-7 text-emerald-700"/></div>
                      <p className="mt-3 text-xs font-bold">{patientName || "Paciente demonstrativo"}</p>
                      <ol className="mt-4 space-y-3">{prescription.map((c,i)=><li key={c.id} className="flex gap-3 border-b border-slate-100 pb-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-[10px] font-black text-emerald-900">{i+1}</span><div><p className="text-xs font-bold">{c.label}</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{c.detail}</p><p className="mt-1 text-[10px] font-semibold text-emerald-800">{c.frequency}</p></div></li>)}</ol>
                      {!prescription.length && <p className="mt-4 text-xs text-slate-500">Selecione os cuidados ao lado para visualizar a prescrição.</p>}
                      <div className="mt-4 border-t border-slate-200 pt-3 text-[9px] leading-4 text-slate-400">Exemplo educacional. A prescrição válida deve ser elaborada e assinada pelo enfermeiro responsável, individualizada e adequada ao contexto assistencial.</div>
                    </div>
                  )}
                  {generated && mode === "prescricao" ? <div className="mb-3 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-[10px] font-semibold text-emerald-100">Prévia atualizada: {prescription.length} cuidados selecionados para este exemplo.</div> : null}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[10px] text-emerald-50/45">Conteúdo temporário nesta demonstração.</p>
                    <button onClick={copySummary} className="inline-flex items-center gap-2 rounded-lg border border-emerald-200/20 px-3 py-2 text-[10px] font-bold text-emerald-100/80 transition hover:bg-white/5"><Copy className="h-3.5 w-3.5"/> Copiar resumo</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-emerald-200/10 bg-[#0A1C15] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center"><p className="text-xs font-black uppercase tracking-[.2em] text-amber-200">O diferencial da plataforma</p><h2 className="mt-3 font-display text-3xl font-black sm:text-4xl">Etapas que conversam entre si.</h2><p className="mt-4 text-sm leading-7 text-emerald-50/60">A proposta da Academia é apoiar a organização do Processo de Enfermagem de forma integrada, preservando o julgamento clínico e a responsabilidade profissional.</p></div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                [ClipboardList,"Avaliação","Coleta de dados, anamnese e exame físico."],
                [Activity,"Diagnóstico","Análise das evidências e necessidades identificadas."],
                [Target,"Planejamento","Definição de prioridades e resultados esperados."],
                [FileCheck2,"Implementação","Organização e registro dos cuidados prescritos."],
                [BookOpen,"Evolução","Acompanhamento e avaliação das respostas."],
              ].map(([Icon,title,desc]: any,i)=><div key={title} className="rounded-2xl border border-emerald-200/15 bg-white/[.035] p-5"><div className="flex items-center justify-between"><Icon className="h-6 w-6 text-amber-200"/><span className="text-xs font-black text-emerald-200/40">0{i+1}</span></div><h3 className="mt-5 font-black">{title}</h3><p className="mt-2 text-xs leading-6 text-emerald-50/55">{desc}</p></div>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_1fr]">
            <div><p className="text-xs font-black uppercase tracking-[.2em] text-amber-200">Conheça a plataforma completa</p><h2 className="mt-3 font-display text-3xl font-black sm:text-4xl">Mais do que preencher campos: compreender o Processo de Enfermagem.</h2><p className="mt-4 text-sm leading-7 text-emerald-50/60">A Academia da Enfermagem reúne recursos de apoio à formação e à prática profissional. Conheça as soluções, os conteúdos e os módulos disponíveis para seu perfil.</p><Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-200 to-yellow-400 px-6 py-4 text-sm font-black text-emerald-950 transition hover:-translate-y-0.5">Conhecer as Academias <ArrowRight className="h-4 w-4"/></Link></div>
            <div className="rounded-3xl border border-emerald-200/15 bg-[#0B1D17] p-6">
              <div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-300/10 text-emerald-200"><HeartPulse className="h-6 w-6"/></div><div><p className="font-black">Academia da Enfermagem</p><p className="text-xs text-emerald-50/50">Conhecimento, método e apoio à prática</p></div></div>
              <div className="mt-5 space-y-3">{["Recursos para avaliação e exame físico","Organização das etapas do Processo de Enfermagem","Apoio à elaboração de planos e prescrições","Conteúdos de estudo e treinamento"].map((item)=><div key={item} className="flex items-start gap-3 rounded-xl bg-white/[.035] p-3"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-200"/><p className="text-xs leading-5 text-emerald-50/75">{item}</p></div>)}</div>
            </div>
          </div>
        </section>

        <section className="px-4 pb-14 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-3xl border border-amber-200/25 bg-gradient-to-br from-[#15372A] to-[#0B1D17] p-7 text-center shadow-2xl sm:p-10">
            <p className="text-xs font-black uppercase tracking-[.2em] text-amber-200">Sua próxima etapa começa aqui</p>
            <h2 className="mt-3 font-display text-3xl font-black sm:text-4xl">Conheça a Academia da Enfermagem por dentro.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-emerald-50/65">Explore as soluções disponíveis e encontre os recursos adequados à sua formação ou atuação profissional.</p>
            <Link to="/" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-amber-200 px-7 py-4 text-sm font-black text-emerald-950 transition hover:bg-amber-100">Ver planos e soluções <ArrowRight className="h-4 w-4"/></Link>
          </div>
        </section>

        <footer className="border-t border-emerald-200/10 px-4 py-7 text-center text-[10px] leading-5 text-emerald-50/40">
          © Academia da Enfermagem. Demonstração educacional com dados fictícios. Não utilize esta experiência para registrar atendimento real ou orientar condutas sem avaliação profissional. O enfermeiro mantém a responsabilidade pelo Processo de Enfermagem e pela prescrição, conforme legislação e protocolos aplicáveis.
        </footer>
      </main>
    </AppShell>
  );
}
