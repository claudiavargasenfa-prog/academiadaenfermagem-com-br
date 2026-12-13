# Assistente SAE — estratégia de design, UX e metodologia

**Status:** especificação inicial de produto — documentação apenas.  
**Base de referência:** branch `main` do repositório `claudiavargasenfa-prog/academiadaenfermagem-com-br`.  
**Objetivo:** orientar a reestruturação visual e funcional do Assistente SAE sem substituir componentes existentes, criar outro banco de dados ou alterar a aplicação publicada antes da validação.

---

## 1. Princípios de produto

1. **Uma plataforma, dois contextos claramente separados:** ambiente assistencial e Centro de Treinamento.
2. **Um único Centro de Treinamento:** estudantes e profissionais utilizam o mesmo motor de aprendizagem, os mesmos componentes e o mesmo catálogo de casos simulados. Trilhas, conteúdos e avaliações variam conforme o perfil.
3. **Identidade visual por categoria:** enfermeiros e estudantes de graduação usam verde; técnicos, auxiliares e estudantes de curso técnico usam azul.
4. **Competência profissional como regra de produto:** a interface e, principalmente, as permissões de servidor devem impedir ações não compatíveis com a categoria e o vínculo do usuário.
5. **ADEC como classificação autoral:** o Assistente SAE utiliza a Avaliação Diagnóstica de Enfermagem Clínica (ADEC), sem incorporar bases, descrições, códigos, listas ou conteúdos licenciados de NANDA-I, NIC ou NOC.
6. **Segurança por padrão:** dados de treinamento são fictícios e isolados; dados assistenciais são protegidos por controle de acesso, rastreabilidade e governança.
7. **Evolução incremental:** preservar o GitHub, a integração Lovable, o Supabase e as funcionalidades existentes sempre que tecnicamente viável.

## 2. Direção de arte e identidade visual

### 2.1 Marca principal

- Verde-floresta profundo como cor institucional.
- Dourado como acento de marca, usado com moderação em detalhes, indicadores e elementos de destaque.
- Fundo de trabalho claro, superfícies brancas, bordas discretas e tipografia de alta legibilidade.
- Evitar glassmorphism intenso, fundos decorativos e gradientes em formulários clínicos. O conteúdo e a leitura têm prioridade.

### 2.2 Tokens de categoria propostos

Os valores abaixo são uma proposta inicial de design; deverão ser conferidos em protótipo e testados quanto ao contraste antes da implementação.

| Token | Enfermeiro / Graduação | Técnico / Auxiliar / Técnico estudante |
|---|---|---|
| Cor principal | `#14583E` | `#1765A5` |
| Cor de interação | `#1F6B4A` | `#2478B8` |
| Fundo suave | `#EAF4EE` | `#EAF2FA` |
| Borda suave | `#C7DFD0` | `#C9DDF0` |
| Texto sobre cor principal | `#FFFFFF` | `#FFFFFF` |

A marca principal permanece verde-floresta e dourada. A cor de categoria controla menu lateral, item ativo, indicadores, botões contextuais e elementos de orientação do ambiente.

**Importante:** a folha de estilos atual já contém tokens `--track-academico-*`, `--track-tecnico-*` e `--track-enfermeiro-*`, mas o acadêmico está amarelo. A implementação futura deverá corrigir a associação: graduação = verde; técnico estudante = azul. Não manter amarelo como terceira identidade de categoria.

### 2.3 Tipografia e componentes

A base atual utiliza Manrope para títulos e Inter para interface. Preservar essas famílias, salvo evidência de problema de legibilidade.

Componentes a padronizar:
- Sidebar desktop e drawer mobile.
- Cabeçalho com identificação do ambiente, categoria e usuário.
- Breadcrumbs e títulos de página.
- Cards de resumo e de ação.
- Formulários clínicos com rótulos persistentes e ajuda contextual.
- Campos de busca, filtros e seleção.
- Tabelas responsivas e listas clínicas.
- Alertas de segurança, avisos de simulação e estados vazios.
- Linha do tempo de registros.
- Modais de confirmação para ações sensíveis.
- Feedback de salvamento, validação e falha.

## 3. Arquitetura de navegação

### 3.1 Ambiente assistencial

**Menu do enfermeiro (verde):**
1. Painel.
2. Pacientes.
3. Avaliação de Enfermagem.
   - Anamnese.
   - Exame físico.
   - Sinais e sintomas / evidências.
4. ADEC — hipóteses diagnósticas.
5. Planejamento de Enfermagem.
6. Prescrição de Enfermagem.
7. Implementação e acompanhamento.
8. Evolução e avaliação dos resultados.
9. Histórico e relatórios.
10. Biblioteca técnico-científica e legislação.

**Menu do técnico e auxiliar (azul):**
1. Painel.
2. Pacientes sob sua atribuição e acesso autorizado.
3. Registros e observações de enfermagem.
4. Cuidados atribuídos.
5. Execução e checagem de cuidados.
6. Sinais vitais e monitoramento.
7. Comunicação de intercorrências.
8. Histórico de atividades permitido.
9. Biblioteca técnico-científica e legislação.

A estrutura visual é compartilhada, mas os itens exibidos e as ações permitidas dependem do perfil, do vínculo e da autorização. Técnicos e auxiliares não recebem permissões para formular diagnóstico de enfermagem ou prescrição como atos próprios do enfermeiro. O enfermeiro mantém a responsabilidade pelos atos privativos e pela supervisão aplicável.

### 3.2 Centro de Treinamento único

Um único módulo, acessível a:
- Estudantes de graduação (trilha verde).
- Estudantes de curso técnico (trilha azul).
- Enfermeiros.
- Técnicos de enfermagem.
- Auxiliares de enfermagem.

Subáreas:
1. **Estudar:** aulas, conceitos, legislação, exemplos e materiais.
2. **Praticar:** formulários e fluxos simulados.
3. **Casos clínicos:** biblioteca de casos fictícios por área e complexidade.
4. **Avaliar:** exercícios, rubricas, correção comentada e desempenho.
5. **Meu progresso:** atividades iniciadas, concluídas, tentativas e pontos de revisão.

O motor de treinamento, os componentes de formulário, a biblioteca de casos e o sistema de feedback são compartilhados. O perfil seleciona a trilha pedagógica e os objetivos de aprendizagem; não se criam dois aplicativos de treinamento.

### 3.3 Fluxo didático de caso integrado

1. Selecionar caso fictício ou iniciar caso em branco explicitamente identificado como simulação.
2. Ler contexto e dados disponíveis.
3. Preencher anamnese conforme objetivo da atividade.
4. Registrar achados do exame físico.
5. Revisar evidências clínicas reunidas automaticamente.
6. Analisar hipóteses ADEC, quando a atividade e o perfil de aprendizagem incluírem essa etapa.
7. Elaborar plano educacional e discutir intervenções.
8. Construir registro/evolução simulada para fins de aprendizagem.
9. Receber feedback por critérios, justificativas e referências.
10. Salvar progresso e permitir retomar ou refazer.

A correção deve explicar o raciocínio e os dados que sustentam cada resposta; não deve apresentar o resultado automatizado como diagnóstico definitivo.

## 4. Matriz de permissões — diretriz funcional

| Ação | Enfermeiro | Técnico / Auxiliar | Estudante |
|---|---|---|---|
| Acessar pacientes reais | Conforme vínculo e autorização | Conforme vínculo e autorização | Não |
| Registrar avaliação de enfermagem | Conforme competência e contexto | Registros compatíveis com atribuições | Apenas em simulação |
| Formular/validar diagnóstico ADEC | Sim, com julgamento profissional | Não como ato próprio | Apenas atividade educacional |
| Planejar e prescrever cuidados de enfermagem | Conforme competência legal | Não como ato próprio | Apenas atividade educacional |
| Registrar execução/checagem | Conforme atividade realizada | Conforme atribuição e supervisão | Apenas em simulação |
| Elaborar evolução profissional | Conforme competência e atividade | Registro pertinente à execução e observações | Apenas em simulação |
| Acessar Centro de Treinamento | Sim | Sim | Sim |
| Consultar legislação | Conforme perfil e permissões | Conforme perfil e permissões | Sim |

A matriz é uma diretriz inicial e deverá ser revisada com a legislação profissional vigente, regras institucionais e parecer jurídico quando necessário. A autorização final não pode depender somente de esconder botões na interface: deve ser aplicada no servidor, nas políticas de acesso e nas operações de dados.

## 5. ADEC — regras de conteúdo e propriedade intelectual

- ADEC significa **Avaliação Diagnóstica de Enfermagem Clínica** e é a classificação autoral do projeto.
- Preservar o banco mestre e o motor existente após auditoria de integridade e origem dos dados.
- Não copiar ou redistribuir conteúdo protegido, códigos, descrições ou listas licenciadas de NANDA-I, NIC ou NOC.
- Revisar os conteúdos legados do repositório que mencionem essas classificações, distinguindo explicação histórica/genérica de reprodução de conteúdo protegido. Corrigir ou retirar conteúdo inadequado antes de disponibilização comercial.
- Cada hipótese ADEC deve possuir identificador próprio, definição autoral, evidências, critérios, fundamentação bibliográfica, versão e data de revisão.
- Toda sugestão automatizada deve ser apresentada como apoio à análise do enfermeiro, com evidências visíveis, limitações e possibilidade de rejeição ou edição.
- Manter revisão científica, registro de autoria e controle de versões.

## 6. Biblioteca legislativa e técnico-científica

Construir uma central pesquisável, não apenas uma pasta de PDFs.

Categorias:
- Legislação geral do exercício profissional.
- Normas do enfermeiro.
- Normas do técnico e do auxiliar.
- SAE e Processo de Enfermagem.
- Registros, prontuário e documentação.
- Ética, sigilo e responsabilidade.
- Proteção de dados e saúde digital.
- Segurança do paciente e qualidade.
- Normas por especialidade e nível de atenção.

Cada item deverá registrar:
- Tipo de ato normativo, número, ano e órgão emissor.
- Ementa e resumo editorial.
- Fonte oficial e link para texto integral.
- Data de publicação, início de vigência e última verificação.
- Situação normativa: vigente, alterada, parcialmente revogada, revogada ou em análise.
- Ato que alterou ou revogou, quando aplicável.
- Categorias e assuntos relacionados.
- Histórico de revisão editorial.

Fontes prioritárias: Portal da Legislação/Planalto, Diário Oficial da União, Cofen, Coren e órgãos oficiais competentes. Não exibir documento como vigente sem conferência da fonte e do histórico normativo. Criar rotina editorial de atualização e sinalizar data da última conferência.

## 7. Segurança, privacidade e segregação de ambientes

- Separar logicamente o contexto assistencial do contexto de treinamento.
- Treinamento utiliza exclusivamente casos e identidades fictícias; não permitir importar dados de pacientes reais para simulação sem processo de anonimização formal e autorizado.
- Nenhuma evolução, prescrição, checagem ou documento simulado pode ser transmitido ao prontuário assistencial.
- Identificar visualmente todas as telas e documentos simulados com aviso permanente: **SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL**.
- Bloquear acesso por rota direta e validar permissões no servidor.
- Registrar autoria, data/hora e alterações em registros assistenciais.
- Aplicar menor privilégio, RLS, isolamento por instituição e proteção dos dados de saúde.
- Não colocar chaves secretas no cliente.
- Prever política de retenção, backup, recuperação e resposta a incidentes.

## 8. Metodologia de execução

### Fase 0 — auditoria e baseline
- Confirmar branch de produção/sincronização e diferenças entre `main` e `lovable-sync`.
- Mapear rotas, componentes, serviços, tabelas, RLS, funções e conteúdo existente.
- Identificar funcionalidades reutilizáveis e lacunas.
- Registrar baseline de build e testes.
- Nenhuma alteração em banco, pagamentos, autenticação ou publicação nesta fase.

### Fase 1 — design system
- Aprovar tokens institucionais e de categoria.
- Definir sidebar, cabeçalho, cards, formulários, tabelas, alertas e responsividade.
- Validar contraste e acessibilidade.
- Criar protótipo de painel e navegação para os ambientes verde e azul.

### Fase 2 — arquitetura UX e protótipos
- Mapear jornadas de enfermeiro, técnico/auxiliar e estudante.
- Prototipar painel, pacientes, avaliação, ADEC, prescrição, evolução, biblioteca e Centro de Treinamento.
- Validar fluxos com casos de uso e critérios de aceite.

### Fase 3 — especificação funcional e segurança
- Fechar matriz de permissões.
- Definir fronteiras entre treinamento e assistência.
- Mapear dados existentes antes de propor qualquer migração.
- Produzir testes de autorização e segregação.

### Fase 4 — implementação incremental
- Reutilizar componentes e serviços existentes.
- Implementar por módulo e em branch de trabalho.
- Não alterar o banco sem migração versionada, justificativa, revisão e plano de rollback.
- Não substituir o banco Supabase existente.

### Fase 5 — validação
- Testes unitários, integração, navegação e responsividade.
- Testes negativos de permissões e acesso direto a rotas.
- Testes de isolamento entre dados simulados e assistenciais.
- Revisão técnico-científica e normativa.
- Teste de build antes de qualquer merge/publicação.

### Fase 6 — homologação e publicação
- Revisar a branch e o diff.
- Validar na prévia Lovable.
- Confirmar autenticação, domínio, banco, pagamentos e acessos.
- Publicar somente após aprovação explícita e plano de reversão.

## 9. Critérios de aceite do design

- O usuário identifica imediatamente se está no ambiente assistencial ou no Centro de Treinamento.
- Enfermeiro e estudante de graduação reconhecem a identidade verde; técnico, auxiliar e estudante técnico reconhecem a identidade azul.
- A navegação lateral funciona no desktop e em dispositivos móveis.
- Formulários clínicos são legíveis, objetivos e adequados a uso prolongado.
- Os estados de carregamento, erro, vazio, sucesso e salvamento estão desenhados.
- Componentes mantêm consistência visual entre módulos.
- A interface não confunde conteúdo educacional com documentação assistencial.
- Contraste, foco, navegação por teclado e rótulos acessíveis são verificados.

## 10. Inventário inicial encontrado no repositório

Itens identificados na branch `main`:
- `src/styles.css`: identidade verde/dourada, fontes Manrope/Inter e tokens antigos de trilhas.
- `src/components/AppShell.tsx`: estrutura compartilhada de navegação.
- `src/lib/sae-engine.ts`: motor de busca de hipóteses ADEC.
- `src/data/sae-banco.json`: banco mestre de hipóteses.
- `src/routes/diagnosticos-aede.tsx`: treinamento em seis etapas com ADEC.
- `src/components/sae/TreinamentoFeedback.tsx`: feedback pedagógico.
- `src/data/simulacoes-reais.ts` e `src/routes/simulacoes-reais.tsx`: casos e simulações existentes.
- `src/routes/prescricao.tsx`: ferramenta de prescrição existente, cuja adequação ao fluxo assistencial deverá ser auditada.
- `supabase/migrations/`: histórico extenso de migrações; deve ser preservado e revisado antes de qualquer mudança.
- `drizzle/migrations/`: há migrações Drizzle; não executar DDL diretamente fora do fluxo versionado.

**Observação de auditoria:** o arquivo `src/data/mini-apps-export/SAE_E_PE_DESCOMPLICADOS___IMPLICAÇÕES_LEGAIS.md` contém referências explícitas a NANDA-I, NOC e NIC. Esse conteúdo deve ser revisado antes de uso comercial, conforme a diretriz de propriedade intelectual da ADEC.

---

**Próxima entrega técnica:** inventário detalhado das rotas, componentes, tabelas, políticas RLS e funcionalidades reaproveitáveis; depois, protótipo visual das telas principais. Este documento não altera a aplicação publicada nem o banco de dados.
