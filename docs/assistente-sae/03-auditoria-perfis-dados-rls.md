# Auditoria de perfis, dados e segurança — Assistente SAE

**Escopo:** leitura estática do código e dos tipos Supabase versionados no repositório.  
**Branch:** `design/assistente-sae-ux-methodology`  
**Objetivo:** identificar estruturas reutilizáveis e lacunas antes de qualquer implementação assistencial.

## 1. Limites desta auditoria

Esta etapa não executou consultas ao banco, não alterou tabelas, políticas, usuários ou dados e não aplicou migrações. A fonte principal foi `src/integrations/supabase/types.ts`, complementada pela leitura de `src/lib/access.ts`, `drizzle/schema.ts` e `supabase/config.toml`.

Os tipos TypeScript representam o esquema conhecido pelo código, mas **não comprovam, isoladamente, a configuração efetiva de RLS no banco**. A confirmação das políticas exige leitura das migrações SQL e/ou inspeção autorizada do catálogo do projeto Supabase.

## 2. Estruturas encontradas

O arquivo de tipos declara as seguintes tabelas no schema público:

- Administração e comunicação: `admin_actions`, `admin_message_recipients`, `admin_messages`.
- Catálogo e organização dos aplicativos: `apps`, `app_sections`, `mini_apps`, `mini_app_placements`, `mini_app_subtopics`, `app_texts`.
- Conteúdo ADEC atualmente representado no banco: `diagnosticos_aede`, `diagnosticos_condutas`.
- Usuários e perfil: `profiles`, `user_roles`, `legal_acceptances`.
- Assinaturas, compras e acesso: `orders`, `payment_webhooks`, `pending_purchases`, `plan_offers`, `subscription_plans`, `subscriptions`, `trial_fingerprints`, `user_app_access`, `user_subscriptions`.
- Aprendizagem e participação: `simulado_attempts`, `student_comments`, `user_certificates`, `user_feedbacks`, `relatorio_uses`, `vip_comments`, `vip_post_likes`, `vip_posts`.

Também são declaradas as funções RPC `consume_relatorio_open`, `get_mini_app_meta`, `has_app_access`, `has_role`, `internal_issue_certificate`, `issue_certificate`, `list_mini_apps_catalog`, `process_annual_payment`, `process_escala_payment`, `simulado_ranking` e `validar_certificado`.

## 3. Perfil e papéis

A tabela `profiles` contém os campos `id`, `full_name`, `email`, `phone`, `categoria`, `is_online`, `last_seen_at`, `meta_cr_sent_at`, `created_at` e `updated_at`.

A tabela `user_roles` relaciona `user_id` a um papel. O enum atualmente tipado é restrito a:

- `admin`
- `aluno`

**Implicação:** não há, no esquema tipado examinado, papéis profissionais distintos para enfermeiro, técnico de enfermagem, auxiliar ou estudante. O campo `profiles.categoria` é texto livre e não deve ser tratado, sozinho, como autorização segura para atos assistenciais.

O código `src/lib/access.ts` consulta o perfil pelo ID do usuário autenticado e consulta `user_roles` para verificar administração. Também contém uma exceção administrativa por endereço de e-mail no cliente. Essa exceção deve ser revisada: autorização privilegiada precisa ser validada no servidor/RLS ou em função segura, nunca depender apenas de uma condição no frontend.

## 4. Acesso aos conteúdos

O código já utiliza estruturas de assinatura e concessão individual de acesso:

- `subscriptions`
- `user_subscriptions`
- `user_app_access`
- `subscription_plans`
- `plan_offers`
- `mini_apps`
- `mini_app_placements`

Essas estruturas são úteis para controlar acesso comercial e educacional. Não equivalem a autorização para acessar pacientes ou prontuários.

A função `appTracks()` em `src/lib/access.ts` considera atualmente as flags `track_academico`, `track_tecnico`, `track_enfermeiro` e `track_uti_emergencia`. Embora o tipo `TrackSlug` também declare `tecnico-estudante`, essa função não mapeia uma flag específica para esse perfil. A divergência deve ser resolvida na camada de produto antes de usar a trilha como regra de acesso.

## 5. Dados assistenciais: lacuna identificada

Na lista de tabelas do schema público tipado, não foram identificadas estruturas específicas para:

- cadastro e identificação de pacientes;
- unidades, setores, leitos e vínculos de atendimento;
- episódios de atendimento ou internação;
- avaliação de enfermagem e exame físico vinculados a um atendimento;
- sinais vitais e registros clínicos longitudinais;
- diagnósticos/hipóteses individualizados por paciente e atendimento;
- planejamento, prescrição e checagem de cuidados;
- evolução de enfermagem assinada;
- autoria, revisão, retificação e trilha de auditoria de registros assistenciais.

A existência de tabelas de conteúdo ADEC (`diagnosticos_aede` e `diagnosticos_condutas`) não significa que já exista prontuário. Elas representam conteúdo/classificação e condutas de referência, não registros individualizados de pacientes.

**Conclusão parcial:** o Assistente SAE não deve gravar dados identificáveis de pacientes nas tabelas educacionais, em campos genéricos de perfil, comentários, simulados ou conteúdo dos mini aplicativos.

## 6. Requisitos mínimos antes de armazenar dados reais

Se o produto avançar para uso assistencial com dados reais, o desenho deverá contemplar, no mínimo:

1. Separação inequívoca entre ambiente de treinamento e ambiente assistencial.
2. Identificação de organização/instituição, unidade e equipe, com vínculo de acesso explícito.
3. Autorização no servidor e políticas RLS por usuário, vínculo assistencial e contexto institucional.
4. Privilégios profissionais validados por perfil e escopo; o técnico/auxiliar não deve receber funções de diagnóstico ou prescrição de enfermagem como atos próprios do enfermeiro.
5. Registro de autoria, data/hora, origem, versão, revisão e trilha de auditoria não destrutiva.
6. Proteção de dados pessoais e dados pessoais sensíveis, minimização, retenção, controle de acesso e procedimentos de resposta a incidentes, conforme LGPD e normas profissionais aplicáveis.
7. Testes negativos de autorização: usuário sem vínculo, profissional de outra unidade, estudante, técnico e usuário administrativo sem necessidade assistencial não podem acessar registros fora do escopo permitido.

Os requisitos acima são critérios de projeto, não confirmação de que já estejam implementados.

## 7. RLS e migrações: situação da evidência

O arquivo `drizzle/schema.ts` está vazio e informa que foi deixado intencionalmente em branco. O arquivo `supabase/config.toml` identifica o projeto Supabase pelo ID de configuração, mas não descreve políticas de acesso.

A leitura do arquivo de tipos não permite concluir quais tabelas têm RLS habilitada, quais políticas estão ativas, nem se existem políticas permissivas conflitantes. As migrações SQL e o catálogo real do banco ainda precisam ser examinados. Portanto, este relatório não declara a segurança RLS como aprovada.

## 8. Decisões recomendadas para a próxima etapa

- Manter o projeto Supabase atual como banco único.
- Não criar tabelas assistenciais até concluir o inventário das migrações e das estruturas efetivamente existentes no banco.
- Não reutilizar tabelas de aprendizagem ou comercial para prontuário.
- Definir uma matriz de permissões por função profissional e vínculo institucional antes de desenhar operações de leitura/escrita.
- Projetar o Centro de Treinamento com dados fictícios segregados e aviso persistente: **SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL**.
- Revisar a exceção administrativa por e-mail no frontend e transferir a decisão de autorização para mecanismos confiáveis no servidor.
- Resolver a divergência da trilha `tecnico-estudante` sem ampliar privilégios assistenciais.

## 9. Pendências objetivas para fechar a auditoria

1. Obter o inventário completo de `supabase/migrations/*.sql` na branch de referência.
2. Confirmar no projeto Supabase as tabelas, colunas, chaves estrangeiras, índices e políticas RLS efetivamente implantadas.
3. Revisar funções SQL/RPC e Edge Functions que concedem acesso ou manipulam dados de usuários.
4. Comparar o esquema implantado com `src/integrations/supabase/types.ts` e registrar divergências.
5. Só então elaborar a proposta de evolução do banco existente, com migrações incrementais e reversíveis, sujeitas a revisão antes da aplicação.

---
**Status:** auditoria estática parcial concluída; segurança RLS e esquema implantado ainda não certificados.


## 10. Complemento — leitura de migrações SQL

Foram examinadas migrações iniciais de criação de tabelas e políticas, migrações de evolução de assinaturas/trilhas e migrações finais de setembro/outubro de 2026. Esta leitura é amostral e direcionada; o diretório contém 128 arquivos SQL na branch consultada. Não representa revisão linha a linha de todas as migrações nem comprova que todas tenham sido aplicadas ao projeto Supabase ativo.

### 10.1 Controles positivos identificados no código de migração

- `user_roles`: RLS habilitada; política de leitura do próprio papel e leitura administrativa condicionada a `has_role`.
- `profiles`: RLS habilitada; leitura, inserção e atualização do próprio perfil; leitura administrativa condicionada a papel.
- `subscriptions` e `user_app_access`: políticas de leitura pelo titular e leitura administrativa; não foi identificada concessão geral de escrita ao usuário nas migrações iniciais examinadas.
- `user_subscriptions`: leitura pelo titular ou administrador e escrita administrativa condicionada a `has_role`.
- `admin_actions`: políticas de leitura e inserção condicionadas ao papel de administrador.
- Migrações posteriores restringem execução de funções `SECURITY DEFINER` e movem funções auxiliares de autorização para o schema `private`, mantendo wrappers públicos com privilégios explicitamente definidos.

### 10.2 Achado prioritário — atualização ampla em relatorio_uses

Na migração `20260615185325_30e449fb-37d0-4f15-bc7a-52634f7c773a.sql`, há concessão de `SELECT, INSERT, UPDATE, DELETE` para `authenticated` em `relatorio_uses`. A política de UPDATE exige que `auth.uid() = user_id`, mas não apresenta `WITH CHECK` nem restringe as colunas atualizáveis. O mesmo conjunto de migrações cria a função `consume_relatorio_open` como `SECURITY DEFINER`, com atualização atômica do saldo.

**Risco a validar:** se a política e os grants estiverem ativos como descritos, o titular poderá tentar atualizar diretamente campos como `opens_left` e `total_opens`, contornando o consumo previsto pela função. A política de linha limita quais registros são atingidos, mas não limita quais colunas o usuário pode alterar.

**Correção a projetar, não aplicada:** retirar o UPDATE direto do papel `authenticated` e manter a alteração de saldo exclusivamente por função controlada, ou adotar mecanismo equivalente com privilégios por coluna e validação robusta. Antes de alterar, verificar todas as telas e fluxos que hoje atualizam essa tabela.

### 10.3 Achado prioritário — categoria editável no perfil

A migração inicial permite ao titular atualizar sua própria linha em `profiles`. Migração posterior adiciona `categoria` com valores acadêmico, técnico ou enfermeiro. A política de linha não restringe quais colunas podem ser alteradas.

**Risco a validar:** um usuário pode tentar modificar a própria categoria, se os privilégios de coluna e a política implantada permitirem. O campo não pode autorizar diagnóstico, prescrição ou qualquer ato profissional. Categoria de cadastro é atributo de produto, não credencial profissional.

**Correção a projetar:** separar preferências/trilha educacional de credenciais e permissões profissionais; validar atribuições privilegiadas no servidor e manter alterações de papel profissional sob processo administrativo controlado e auditável.

### 10.4 Funções privilegiadas e RPCs públicas

As migrações mostram uma sequência de ajustes de privilégios em funções `SECURITY DEFINER`, inclusive `has_role` e `has_app_access`, com transferência de implementações internas para o schema `private` e wrappers públicos `SECURITY INVOKER`. Também há função `get_manual_estagio_content` definida como `SECURITY DEFINER` e liberada para `anon`, aparentemente para conteúdo público de um mini aplicativo.

Essas decisões não são automaticamente vulnerabilidades. É necessário revisar o corpo de cada função, o `search_path`, os privilégios por papel e se os dados retornados são de fato públicos. O conteúdo educacional público deve ser separado de qualquer dado assistencial.

### 10.5 Cadastro de leads

A migração `20261016165101_368531d6-39ab-4b9f-8025-0dfed5c338a7.sql` cria `manual_leads`, permite INSERT anônimo/autenticado e condiciona SELECT/DELETE ao papel administrativo. A inserção pública é compatível com um formulário de captação, mas exige proteção contra abuso, retenção definida e tratamento adequado dos dados pessoais coletados.

### 10.6 Limites e próximos testes

Não foi possível confirmar, somente pelo GitHub, se as migrações foram todas aplicadas no banco ativo, se existem alterações manuais no Supabase ou se os grants efetivos correspondem ao histórico versionado. Também não foi concluída a revisão de todas as 128 migrações, Edge Functions e funções SQL.

Antes de declarar RLS aprovada, executar testes com contas separadas (anônimo, aluno, administrador e perfis de teste), incluindo tentativas de alterar categoria, papel, assinatura, saldo de uso e dados pertencentes a outro usuário. Os testes devem ocorrer em ambiente de desenvolvimento/homologação, sem dados reais de pacientes.

**Classificação provisória:** revisão de segurança parcial; dois controles de autorização/colunas merecem correção ou validação prioritária. Nenhuma alteração foi aplicada ao Supabase.
