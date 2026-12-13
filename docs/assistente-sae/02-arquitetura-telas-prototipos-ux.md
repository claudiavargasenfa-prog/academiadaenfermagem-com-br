# Assistente SAE — arquitetura de telas e protótipos UX

**Versão:** 0.1 — arquitetura inicial para validação  
**Branch:** `design/assistente-sae-ux-methodology`  
**Escopo:** experiência visual e navegação; não altera rotas de produção, autenticação, banco ou permissões.

## 1. Decisão central de UX

A Academia terá três experiências claramente identificadas:

1. **Ambiente assistencial — Enfermeiro:** ferramentas de avaliação, julgamento clínico, planejamento, prescrição e evolução, sempre condicionadas à autorização profissional e institucional.
2. **Ambiente assistencial — Técnico/Auxiliar:** tarefas, registros de execução, observações, sinais vitais e comunicação de intercorrências dentro das atribuições e autorizações aplicáveis.
3. **Centro de Treinamento — compartilhado:** um único ambiente de aprendizagem, com trilhas adaptadas a estudantes e profissionais, sem duplicar motor, casos ou componentes.

O Centro de Treinamento não é uma segunda aplicação. É uma área da mesma plataforma, com modo simulado visivelmente separado do ambiente assistencial.

## 2. Arquitetura global

### Desktop
- Barra superior institucional compacta: marca, nome do ambiente, busca contextual, notificações (se já suportadas), perfil.
- Navegação lateral fixa, com grupos recolhíveis.
- Área principal com breadcrumb, título, descrição curta e conteúdo.
- Painel contextual lateral opcional para orientações, pendências ou resumo; não deve competir com o conteúdo clínico.

### Mobile
- Barra superior compacta com marca reduzida, nome do ambiente e botão de menu.
- Navegação em drawer acessível por botão.
- Conteúdo em coluna única; ações primárias próximas do contexto.
- Barra inferior somente para até quatro destinos de uso frequente, se os testes de usabilidade confirmarem benefício.
- Formulários em etapas com progresso e salvamento de rascunho quando suportado.

### Padrão de página
1. Breadcrumb.
2. Título e propósito da tela.
3. Ação principal.
4. Conteúdo em seções/cards.
5. Ajuda contextual e estado do sistema.
6. Avisos de segurança/escopo quando pertinentes.

## 3. Protótipo A — Painel do Enfermeiro (verde)

### Objetivo
Dar visão rápida da jornada de trabalho e acesso às atividades clínicas autorizadas, sem transformar a tela inicial em um painel de indicadores excessivo.

### Wireframe desktop

```
┌────────────────────────────────────────────────────────────────────┐
│ ACADEMIA DA ENFERMAGEM     AMBIENTE ASSISTENCIAL      Perfil / Sair │
├──────────────────┬─────────────────────────────────────────────────┤
│ PAINEL           │ Bom dia, [nome]                                  │
│ Pacientes        │ Visão geral do seu ambiente de trabalho          │
│                  │                                                  │
│ ASSISTÊNCIA      │ ┌──────────────┐ ┌──────────────┐ ┌────────────┐ │
│ Avaliação        │ │ Avaliações   │ │ Planos       │ │ Evoluções  │ │
│ ADEC             │ │ pendentes    │ │ em revisão   │ │ recentes   │ │
│ Planejamento     │ └──────────────┘ └──────────────┘ └────────────┘ │
│ Prescrição       │                                                  │
│ Evolução         │ ┌────────────────────────────┐ ┌───────────────┐ │
│                  │ │ Atividades / fila de       │ │ Acesso rápido │ │
│ CONHECIMENTO     │ │ trabalho autorizada        │ │ Nova avaliação│ │
│ Centro de        │ │                            │ │ Consultar ADEC│ │
│ Treinamento      │ └────────────────────────────┘ │ Biblioteca    │ │
│ Biblioteca       │                                └───────────────┘ │
└──────────────────┴─────────────────────────────────────────────────┘
```

### Componentes
- Saudação neutra e contexto da unidade/serviço, se disponíveis.
- Indicadores somente de dados reais e autorizados; nunca inventar números ou preencher com dados demonstrativos sem rótulo.
- Lista de atividades pendentes com status, data/hora e prioridade atribuída.
- Atalhos para iniciar avaliação, consultar ADEC e abrir biblioteca.
- Estado vazio com orientação para primeiro uso.

### Regras
- Não exibir paciente sem autorização.
- Não sugerir prioridade clínica calculada sem regra validada e rastreável.
- Indicadores dependem de dados existentes; não criar tabela nova apenas para alimentar cards.
- ADEC aparece como apoio à decisão, nunca como diagnóstico autônomo.

## 4. Protótipo B — Painel do Técnico/Auxiliar (azul)

### Objetivo
Organizar o trabalho atribuído e facilitar registro de execução e comunicação, sem expor ferramentas de atos privativos do enfermeiro.

### Wireframe desktop

```
┌────────────────────────────────────────────────────────────────────┐
│ ACADEMIA DA ENFERMAGEM     AMBIENTE ASSISTENCIAL      Perfil / Sair │
├──────────────────┬─────────────────────────────────────────────────┤
│ PAINEL           │ Olá, [nome]                                      │
│ Minhas atividades│ Atividades atribuídas e registros               │
│                  │                                                  │
│ ROTINA           │ ┌──────────────┐ ┌──────────────┐ ┌────────────┐ │
│ Sinais vitais    │ │ Cuidados     │ │ Registros    │ │ Alertas /  │ │
│ Execução         │ │ atribuídos   │ │ realizados   │ │ pendências │ │
│ Observações      │ └──────────────┘ └──────────────┘ └────────────┘ │
│ Intercorrências  │                                                  │
│                  │ ┌────────────────────────────┐ ┌───────────────┐ │
│ CONHECIMENTO     │ │ Lista de atividades       │ │ Acesso rápido │ │
│ Centro de        │ │ autorizadas                │ │ Registrar SV │ │
│ Treinamento      │ │                            │ │ Comunicar     │ │
│ Biblioteca       │ └────────────────────────────┘ │ intercorrência│ │
│                  │                                └───────────────┘ │
└──────────────────┴─────────────────────────────────────────────────┘
```

### Componentes
- Atividades efetivamente atribuídas.
- Ação de registrar execução/checagem quando permitida.
- Registro de observações pertinentes.
- Comunicação de intercorrência para fluxo de supervisão.
- Atalho para consulta técnico-científica e Centro de Treinamento.

### Regras
- Não apresentar botão de formular/validar diagnóstico de enfermagem ou prescrever como ato próprio.
- Não permitir editar prescrição do enfermeiro.
- Registrar autoria e horário nas operações assistenciais, conforme arquitetura existente.
- O perfil técnico não deve ser tratado como estudante técnico: são categorias distintas.

## 5. Protótipo C — Centro de Treinamento (único)

### Objetivo
Reunir aprendizagem, prática simulada, casos, avaliações e progresso em uma experiência comum. O conteúdo e o nível de complexidade são adaptados à trilha do usuário.

### Wireframe

```
┌────────────────────────────────────────────────────────────────────┐
│ ACADEMIA DA ENFERMAGEM     CENTRO DE TREINAMENTO        Meu perfil  │
├──────────────────┬─────────────────────────────────────────────────┤
│ VISÃO GERAL      │ Centro de Treinamento                            │
│ Estudar          │ [Trilha: Graduação / Técnico / Profissional]      │
│ Praticar         │                                                  │
│ Casos clínicos   │ ┌──────────────────────────────────────────────┐ │
│ Avaliar          │ │ Continue de onde parou                       │ │
│ Meu progresso    │ │ Módulo / atividade / progresso               │ │
│                  │ └──────────────────────────────────────────────┘ │
│ BIBLIOTECA       │                                                  │
│ Materiais        │ ┌────────────┐ ┌────────────┐ ┌────────────────┐ │
│ Legislação       │ │ ESTUDAR    │ │ PRATICAR   │ │ CASOS CLÍNICOS │ │
│                  │ │ Conteúdos  │ │ Simulação  │ │ Por área       │ │
│                  │ └────────────┘ └────────────┘ └────────────────┘ │
│                  │ ┌────────────┐ ┌───────────────────────────────┐ │
│                  │ │ AVALIAR    │ │ MEU PROGRESSO                 │ │
│                  │ │ Exercícios │ │ Histórico e pontos de revisão │ │
│                  │ └────────────┘ └───────────────────────────────┘ │
└──────────────────┴─────────────────────────────────────────────────┘
```

### Regras de experiência
- Um só catálogo de casos e motor de simulação.
- Filtros por área, complexidade e objetivo de aprendizagem.
- A trilha define objetivos, pré-requisitos, materiais e avaliação.
- O usuário sempre sabe que está em ambiente educacional.
- Qualquer caso preenchido como exercício recebe rótulo persistente: **SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL**.
- Não enviar dados do treinamento ao prontuário.
- O progresso deve usar mecanismo existente após auditoria; não criar tabela sem necessidade demonstrada.

## 6. Protótipo D — Avaliação de Enfermagem e ADEC

### Fluxo clínico do enfermeiro
1. Selecionar paciente autorizado.
2. Conferir identificação e contexto.
3. Registrar anamnese e histórico.
4. Registrar exame físico e sinais vitais.
5. Conferir evidências reunidas.
6. Consultar hipóteses ADEC e respectivas evidências.
7. Revisar e selecionar hipóteses fundamentadas.
8. Planejar resultados e intervenções.
9. Revisar prescrição.
10. Registrar evolução e avaliação.

### Organização visual da tela
- Cabeçalho do paciente com identificadores mínimos necessários e contexto.
- Etapas em trilha horizontal no desktop e vertical no celular.
- Coluna principal para preenchimento.
- Coluna secundária para orientações e resumo, recolhível.
- Evidências identificadas como observadas, relatadas ou importadas de registro autorizado.
- Campo de texto livre sempre disponível, sem converter automaticamente texto livre em evidência validada.
- Sugestões ADEC mostram critérios e achados correspondentes, grau de correspondência e limitações.
- Confirmação humana obrigatória antes de incorporar qualquer sugestão ao plano.

### Salvamento e rastreabilidade
- Mostrar estado: não salvo, salvando, salvo ou falha.
- Não informar "salvo" antes da confirmação do serviço.
- Preservar autoria, data/hora e histórico de alteração conforme requisitos legais e técnicos.
- Evitar autosave de texto clínico em armazenamento local sem avaliação de privacidade e risco.

## 7. Protótipo E — Biblioteca legislativa e técnico-científica

### Tela de entrada
- Busca por número, órgão, assunto e palavra-chave.
- Filtros: órgão emissor, categoria profissional, tema e situação normativa.
- Cards com título, tipo de ato, órgão, situação, última verificação e fonte oficial.
- Página de detalhe com ementa, resumo editorial, vigência, histórico e link oficial.

### Regras editoriais
- A situação normativa depende de verificação da fonte oficial.
- Exibir data da última conferência.
- Distinguir texto oficial de resumo produzido pela Academia.
- Não apresentar resumo editorial como substituto do ato normativo.
- Permitir sinalizar revisão pendente quando a atualização não foi confirmada.

## 8. Direção visual — tokens para validação

| Token | Institucional | Enfermeiro / graduação | Técnico / técnico estudante |
|---|---|---|---|
| Principal | `#14583E` | `#14583E` | `#1765A5` |
| Hover | `#1F6B4A` | `#1F6B4A` | `#2478B8` |
| Fundo suave | `#F4F8F5` | `#EAF4EE` | `#EAF2FA` |
| Borda | `#D8E5DC` | `#C7DFD0` | `#C9DDF0` |
| Acento | Dourado `#D4A84B` | Dourado discreto | Dourado discreto |

O técnico profissional e o estudante de técnico compartilham a família azul, mas não compartilham permissões, rotas nem objetivos de aprendizagem. O acadêmico e o enfermeiro compartilham a família verde, sem equivalência de competências ou acesso assistencial.

### Hierarquia visual
- Título: Manrope, peso 700–800.
- Texto de interface: Inter, 14–16 px.
- Rótulos de formulário: Inter, 13–14 px, peso 600.
- Ajuda: 12–13 px, contraste adequado.
- Botões: altura mínima confortável de 44 px em touch.
- Campos: rótulos persistentes, estado de erro textual e foco visível.
- Cor nunca deve ser o único meio de comunicar estado.

## 9. Ajustes de auditoria que precedem implementação

1. Corrigir a associação de cor acadêmico/amarelo para verde, sem alterar a identidade institucional.
2. Revisar o tipo TrackSlug e as trilhas para distinguir técnico profissional de estudante técnico.
3. Verificar como o perfil é obtido, validado e persistido no Supabase; não confiar em metadados editáveis pelo cliente.
4. Auditar a navegação atual em AppShell e o comportamento das rotas protegidas.
5. Confirmar o que já existe para atribuição de pacientes, execução, observações, treinamento e histórico.
6. Conferir RLS e funções de servidor antes de exibir qualquer dado em dashboards.
7. Não adicionar rota de produção ou migração nesta etapa.

## 10. Critérios de validação com a responsável pelo produto

- [ ] A hierarquia dos três ambientes está correta.
- [ ] O painel do enfermeiro apresenta somente ações autorizadas.
- [ ] O painel técnico apresenta somente tarefas e registros compatíveis.
- [ ] O Centro de Treinamento é único e compartilhado.
- [ ] Graduação/enfermeiro usam identidade verde.
- [ ] Técnico/estudante técnico usam identidade azul.
- [ ] A biblioteca identifica fonte oficial e data de verificação.
- [ ] O modo simulado não se mistura ao ambiente assistencial.
- [ ] A experiência é utilizável em celular e computador.

## 11. Próxima etapa técnica

Após validação desta arquitetura:
1. Mapear tabelas e campos de perfil, vínculo, acesso, paciente e histórico.
2. Mapear as políticas RLS e funções relevantes.
3. Produzir matriz de acesso vinculada aos dados e operações reais.
4. Implementar primeiro o design system e a navegação em branch isolada.
5. Só depois conectar os painéis aos dados reais.

**Este documento é protótipo de arquitetura, não autorização para realizar atos clínicos nem especificação final de permissões.**
