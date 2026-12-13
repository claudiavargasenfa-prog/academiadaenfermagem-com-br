# 05 — Modelo inicial do atendimento e limites funcionais

**Status:** especificação de implementação — não implantada no banco  
**Branch:** `design/assistente-sae-ux-methodology`

## 1. Decisão de arquitetura

O Assistente SAE será construído como extensão do Supabase existente. O inventário do repositório identifica 128 migrações em `supabase/migrations`, mas os tipos atuais e as migrações versionadas não comprovam o estado efetivo do banco ativo.

Até concluir a comparação entre migrações, esquema remoto, políticas, grants e funções, não criar tabelas definitivas nem executar SQL no projeto conectado.

A primeira camada de código deve ser independente do banco e definir os conceitos do domínio, evitando acoplamento prematuro a nomes de tabelas.

## 2. Modelo conceitual

| Entidade | Finalidade | Regra de segurança |
|---|---|---|
| Instituição | Organização de saúde ou ensino | Acesso sempre limitado ao vínculo |
| Unidade | Setor/serviço vinculado à instituição | Não compartilhar pacientes entre unidades sem autorização |
| Vínculo profissional | Relação entre usuário e instituição | Ativo, aprovado e com período de validade |
| Credencial profissional | Categoria, conselho, UF e situação verificada | Não inferir de `profiles.categoria` |
| Equipe assistencial | Agrupamento operacional por unidade/turno | Participação com vigência |
| Atribuição de cuidado | Relação profissional-equipe-paciente-episódio | Necessária para acesso ao prontuário |
| Paciente | Identidade assistencial mínima | Identificador interno; dados pessoais sob necessidade |
| Episódio de atendimento | Internação, consulta ou atendimento | Ciclo de vida e unidade responsável |
| Processo de Enfermagem | Cinco etapas relacionadas e recorrentes | Enfermeiro responde pelo registro de todas as etapas |
| Registro assistencial | Informação clínica assinada ou anotada | Autoria, data/hora e histórico imutável |
| Simulação | Caso didático sem paciente real | Segregação lógica e aviso persistente |

## 3. Regras do Processo de Enfermagem

A implementação deve refletir a Resolução Cofen nº 736/2024:

1. Avaliação de Enfermagem.
2. Diagnóstico de Enfermagem.
3. Planejamento de Enfermagem.
4. Implementação de Enfermagem.
5. Evolução de Enfermagem.

O diagnóstico e a prescrição de enfermagem são atribuições privativas do enfermeiro. Técnicos e auxiliares participam com anotações, implementação dos cuidados prescritos e checagem, sob orientação e supervisão do enfermeiro.

O sistema não deve reduzir o técnico/auxiliar a um perfil apenas de leitura: deve permitir registros próprios compatíveis com sua competência, vínculo, atribuição e supervisão. Também não deve permitir que a interface ou a IA assine, valide ou substitua o julgamento profissional.

## 4. Requisitos de acesso assistencial

Toda consulta ou gravação de dado real deve validar no servidor:

- usuário autenticado;
- vínculo institucional ativo;
- credencial profissional válida e verificada, quando aplicável;
- unidade e episódio de atendimento autorizados;
- atribuição atual ao paciente ou outra justificativa formal de acesso;
- papel profissional e ação permitida;
- contexto real, nunca marcado como simulação;
- trilha de auditoria para leitura sensível e toda alteração.

A autorização não pode depender apenas de estado React, perfil selecionado, rota, metadado do JWT editável pelo cliente ou `profiles.categoria`.

## 5. Estudantes

O estudante não é profissional habilitado apenas por possuir cadastro na plataforma. O modo de treinamento usa dados sintéticos e deve exibir continuamente:

> SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL

Qualquer prática curricular em ambiente real exige desenho institucional específico, identificação do estudante, campo de prática, preceptor/supervisor habilitado, limites da atividade e validação humana. Esse fluxo não será liberado pela autorização genérica de estudante nem por simples checkbox.

## 6. Plano de implementação incremental

### Fase A — domínio e interface
- Tipos e validações de contexto.
- Painel de treinamento com dados fictícios.
- Componentes reutilizáveis para identificação de contexto.
- Nenhuma gravação de dado assistencial real.

### Fase B — identidade institucional
- Instituições e unidades.
- Solicitação e aprovação de vínculos.
- Credenciais profissionais e processo de verificação.
- Papéis institucionais distintos de `user_roles` da plataforma.

### Fase C — atendimento
- Paciente e episódio.
- Equipe e atribuição.
- Controle de acesso por instituição, unidade, episódio e paciente.
- RLS e RPCs testadas com usuários de papéis distintos.

### Fase D — Processo de Enfermagem
- Avaliação, diagnóstico ADEC, planejamento, prescrição, implementação e evolução.
- Anotações e checagem de cuidados por técnico/auxiliar.
- Assinatura eletrônica com autoria inequívoca e histórico de retificação.

## 7. Próxima tarefa técnica obrigatória

Antes da primeira migração:
1. concluir leitura e classificação das 128 migrações;
2. verificar diretório de Edge Functions — não foi localizado `supabase/functions` na árvore desta branch;
3. obter inventário do esquema ativo e comparar com `src/integrations/supabase/types.ts`;
4. revisar todas as políticas RLS, privilégios, funções SECURITY DEFINER, triggers e views;
5. mapear chamadas da aplicação que possam conflitar com os novos domínios;
6. elaborar migração com pré-condições, índices, FKs, políticas, testes e rollback.

## 8. Referências normativas

- BRASIL. Lei nº 7.498, de 25 de junho de 1986. Regulamenta o exercício da Enfermagem. https://www.planalto.gov.br/ccivil_03/leis/l7498.htm
- BRASIL. Decreto nº 94.406, de 8 de junho de 1987. Regulamenta a Lei nº 7.498/1986. https://www.planalto.gov.br/ccivil_03/decreto/1980-1989/d94406.htm
- CONSELHO FEDERAL DE ENFERMAGEM. Resolução Cofen nº 736, de 17 de janeiro de 2024. Dispõe sobre a implementação do Processo de Enfermagem. https://www.cofen.gov.br/resolucao-cofen-no-736-de-17-de-janeiro-de-2024/

## 9. Limitação desta entrega

Este documento é uma especificação de domínio e segurança. Não cria prontuário, não autoriza atendimento real e não representa validação jurídica ou certificação de conformidade. A liberação assistencial dependerá de revisão normativa, institucional, de segurança da informação e de testes no ambiente controlado.
