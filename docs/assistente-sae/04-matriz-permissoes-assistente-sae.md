# 04 — Matriz de permissões do Assistente SAE

**Status:** proposta funcional para revisão.  
**Branch:** `design/assistente-sae-ux-methodology`  
**Escopo:** autorização por perfil, vínculo, atribuição, supervisão e contexto.  
**Importante:** este documento não representa implantação no Supabase nem validação jurídica institucional.

## 1. Princípios de autorização

1. A autenticação identifica a pessoa; não comprova, por si só, habilitação profissional.
2. O papel profissional deve ser validado por processo institucional, incluindo inscrição regular no Coren quando aplicável.
3. `profiles.categoria`, trilha educacional, seleção de interface ou enum `app_role` não podem conceder privilégios assistenciais.
4. O acesso a dados assistenciais exige vínculo institucional ativo, participação na equipe e necessidade de conhecimento.
5. Estudantes atuam exclusivamente em contexto educacional/prática formal autorizada, com supervisão identificada e sem assinatura como profissional habilitado.
6. O ambiente de simulação deve ser tecnicamente segregado do atendimento real e exibir aviso persistente: **SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL**.
7. A autorização deve ser verificada no servidor/banco, não apenas por ocultação de botões no frontend.
8. Toda ação sensível deve ser auditável, com autor, data/hora, contexto, objeto, ação e resultado.

## 2. Legenda

- **P — Permitido:** dentro do escopo do papel e do vínculo.
- **C — Condicionado:** depende de competência, vínculo, atribuição, protocolo e/ou supervisão.
- **E — Exclusivo de ambiente educacional/simulado.**
- **N — Não permitido como atribuição própria.**

## 3. Matriz de permissões por função

| Recurso/ação | Enfermeiro habilitado | Técnico habilitado | Auxiliar habilitado | Estudante de enfermagem | Estudante técnico |
|---|---:|---:|---:|---:|---:|
| Conteúdo, protocolos e biblioteca educacional | P | P | P | P | P |
| Avaliação de enfermagem em atendimento real | P | C¹ | C¹ | C² | C² |
| Coleta e registro de sinais vitais/dados objetivos | P | P | P | C² | C² |
| Consulta informativa à classificação ADEC | P | C³ | C³ | E | E |
| Formulação de diagnóstico de enfermagem | P | N | N | E | N |
| Planejamento de enfermagem | P | N | N | E | N |
| Prescrição de enfermagem | P | N | N | E | N |
| Implementação de cuidados prescritos | P | C¹ | C¹ | C² | C² |
| Checagem de cuidados efetivamente executados | P | C¹ | C¹ | C² | C² |
| Anotação de enfermagem | P | P | P | C² | C² |
| Evolução de enfermagem | P | N | N | E | N |
| Assinatura de registro profissional próprio | P | P | P | N | N |
| Supervisão da equipe de enfermagem | P | N | N | N | N |
| Validação/retificação de registro de terceiro | C⁴ | N | N | N | N |
| Acesso a prontuário real | C⁵ | C⁵ | C⁵ | C² | C² |

### Condições da matriz

1. Técnicos e auxiliares executam atividades compatíveis com sua habilitação, observando prescrição, protocolos e supervisão/orientação do enfermeiro.
2. Estudantes somente participam de atividades assistenciais em estágio ou prática formalmente autorizada, com supervisor identificado e limites definidos pela instituição de ensino e pelo serviço. Não assinam como profissionais habilitados.
3. A consulta à ADEC pode apoiar a compreensão de dados e o aprendizado, mas não deve permitir ao técnico ou auxiliar formular diagnóstico ou prescrição de enfermagem.
4. Retificação não apaga nem sobrescreve o registro original. Deve gerar adendo ou evento vinculado, com autor, data/hora, motivo e conteúdo anterior preservado. A possibilidade de retificar depende de norma institucional e responsabilidade profissional.
5. O acesso é limitado à unidade, equipe, período e pacientes sob atribuição. Não existe acesso irrestrito por possuir registro profissional.

## 4. Administrador e Centro de Treinamento

| Recurso/ação | Administrador da plataforma | Centro de Treinamento |
|---|---:|---:|
| Gerenciar contas e permissões de produto | P | N |
| Gerenciar conteúdo educacional | P | C |
| Criar cenários fictícios | P | P |
| Consultar desempenho acadêmico | P | P |
| Consultar prontuário assistencial real | N⁶ | N |
| Emitir diagnóstico/prescrição real | N | N |
| Acessar dados fictícios de simulação | P | P |
| Alterar registro clínico assinado | N | N |

6. Administrador técnico não recebe acesso clínico por padrão. Acesso excepcional para suporte deve ser temporário, justificado, autorizado, minimizado e auditado; preferir dados mascarados.

## 5. Dimensões obrigatórias do mecanismo de autorização

A decisão de permitir uma ação deve avaliar conjuntamente:

- **Identidade:** usuário autenticado e sessão válida.
- **Papel:** função profissional ou acadêmica formalmente verificada.
- **Habilitação:** situação profissional e inscrição no conselho, quando aplicável.
- **Vínculo:** instituição, unidade, equipe e período de vigência.
- **Atribuição:** paciente/episódio sob responsabilidade ou participação autorizada.
- **Supervisão:** supervisor responsável, quando necessária.
- **Contexto:** simulação ou atendimento real.
- **Ação:** visualizar, inserir, editar rascunho, checar, assinar, validar, retificar ou exportar.
- **Finalidade:** necessidade assistencial ou educacional legítima.

Uma permissão concedida em uma dimensão não substitui as demais.

## 6. Regras de segurança e rastreabilidade

- Negar por padrão quando faltar vínculo, escopo, supervisão ou contexto.
- Separar credenciais de administrador, papel profissional e trilha acadêmica.
- Não permitir autoelevação de papel profissional pelo próprio usuário.
- Não confiar em campos editáveis do perfil para liberar diagnóstico, prescrição, assinatura ou prontuário.
- Usar políticas RLS e validações server-side; nunca depender somente da interface.
- Registrar leitura de dados sensíveis, além de criação, alteração, assinatura, exportação e retificação.
- Não permitir exclusão física de registros assistenciais assinados por usuários comuns.
- Encerrar acesso automaticamente quando expirar vínculo, estágio, atribuição ou autorização.
- Não misturar dados fictícios e reais em tabelas/consultas sem marcador e isolamento explícitos.
- Exibir no ambiente simulado aviso persistente: **SIMULAÇÃO — SEM VALIDADE ASSISTENCIAL**.
- Impedir que conteúdo gerado automaticamente seja assinado ou enviado ao prontuário sem revisão humana pelo profissional competente.

## 7. Base normativa de referência

1. **Lei nº 7.498/1986**, que regulamenta o exercício da Enfermagem e estabelece que o exercício profissional depende de habilitação legal e inscrição no Conselho Regional competente.  
   https://cofen.gov.br/lei-n-749886-de-25-de-junho-de-1986/
2. **Decreto nº 94.406/1987**, que regulamenta a Lei nº 7.498/1986. Deve ser considerado na validação das competências de cada categoria.  
   https://www.planalto.gov.br/ccivil_03/decreto/1980-1989/d94406.htm
3. **Resolução Cofen nº 736/2024**, sobre implementação do Processo de Enfermagem. Os arts. 6º a 8º delimitam diagnóstico e prescrição privativos do enfermeiro e a participação de técnicos e auxiliares nas anotações, implementação e checagem sob supervisão/orientação.  
   https://www.cofen.gov.br/resolucao-cofen-no-736-de-17-de-janeiro-de-2024/
4. **Resolução Cofen nº 754/2024**, sobre prontuário eletrônico e plataformas digitais, incluindo sigilo, níveis distintos de acesso, identificação e responsabilidade institucional.  
   https://cofen.gov.br/resolucao-cofen-no-754-de-16-de-maio-de-2024/
5. **Lei nº 13.709/2018 (LGPD)** e **Lei nº 13.787/2018**, relativas à proteção de dados pessoais e à digitalização/guarda de prontuários.  
   https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm  
   https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm

**Nota de conformidade:** esta matriz é uma especificação inicial de produto, não parecer jurídico. Antes de uso assistencial real, deve ser revisada pelo responsável técnico de Enfermagem e pelo jurídico/encarregado de dados da instituição, considerando normas vigentes, protocolos locais e os cenários concretos de atuação.

## 8. Consequências para a arquitetura atual

- Não usar `profiles.categoria` como fonte de autorização clínica.
- Não usar somente `user_roles = admin/aluno` para representar os seis perfis funcionais.
- Não inferir estudante de enfermagem ou estudante técnico a partir de `appTracks()`.
- Manter o Centro de Treinamento como ambiente compartilhado, com trilhas e permissões acadêmicas específicas.
- Reutilizar o Supabase existente; qualquer evolução de schema deve ser incremental, revisável e reversível.
- Antes de propor migrações, confirmar schema e políticas efetivamente implantados, grants, funções, triggers e Edge Functions.

## 9. Critérios de aceite para futura implementação

1. Usuário comum não consegue elevar a própria categoria ou papel profissional para obter privilégios.
2. Técnico e auxiliar não conseguem criar/assinar diagnóstico ou prescrição de enfermagem.
3. Estudante não consegue assinar registro como profissional habilitado.
4. Usuário sem vínculo/atribuição não consegue consultar prontuário real, mesmo conhecendo o identificador do paciente.
5. Administrador de plataforma não recebe acesso automático a prontuários.
6. Simulação não grava nem consulta dados assistenciais reais.
7. Registros assinados permanecem íntegros e retificações são rastreáveis.
8. As mesmas regras são aplicadas no backend/RLS e refletidas na interface.
9. Testes negativos comprovam que acessos indevidos são negados.
