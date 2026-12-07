# SuriAgent

O SuriAgent é um assistente virtual da Escola Estadual República do Suriname. O projeto atende principalmente às consultas do período da tarde e reúne informações escolares, horários de aula e um chat para dúvidas gerais.

Site: https://suri-agent.netlify.app

## O que o sistema oferece

O sistema permite consultar os horários por turma e dia da semana, além de pesquisar informações sobre a escola, como endereço, história, cursos, projetos, eventos, professores, disciplinas e eletivas.

O chat escolar consulta os dados disponíveis no Supabase. Quando a integração com Gemini está configurada, ela ajuda a interpretar perguntas feitas de formas diferentes. A resposta final é validada e montada pelo servidor com base nas informações cadastradas. Se a pergunta estiver ambígua ou faltar algum dado, o assistente pode pedir esclarecimentos ou informar que não encontrou a informação.

O projeto também possui um chat para dúvidas gerais, com integração a serviços de IA configurados no ambiente. Esse chat depende de uma chave válida e da disponibilidade do serviço escolhido.

O acesso às consultas escolares não exige login. Quem quiser pode entrar com uma conta Google pelo Supabase Auth. O login permite identificar o usuário na interface, mas não dá acesso administrativo nem permissão para alterar os dados escolares.

A conversa permanece na página durante o uso, mas não existe gravação permanente do histórico. Os horários e conteúdos escolares são consultados no Supabase; a grade integrada atualmente é a do período da tarde. O sistema não deve ser usado para presumir horários, eventos ou informações de outros turnos que não estejam cadastrados.

## Tecnologias utilizadas

| Parte do projeto | Tecnologias |
| --- | --- |
| Interface | HTML, CSS, JavaScript e Bootstrap 5 |
| Elemento visual | React, AnimatedGradient (Spell UI) e esbuild |
| Servidor e API | Node.js 24 e Express 5 |
| Banco de dados e autenticação | Supabase, PostgreSQL e Supabase Auth |
| Recursos locais | SQLite para os templates de código |
| Testes | Node.js Test Runner e PGlite |
| Publicação | Netlify Functions e configuração alternativa para Render |

O Marked e o DOMPurify são usados para exibir e sanitizar respostas em Markdown no chat geral. As respostas do chat escolar são apresentadas como texto.

## Como executar no computador

É necessário ter Node.js 24, npm e acesso ao projeto Supabase.

Na pasta do projeto, instale as dependências:

```sh
npm ci
```

Crie o arquivo de configuração local:

```sh
npm run setup:local
```

Preencha o arquivo `.env` com as informações necessárias. Depois, confira a configuração e inicie o servidor:

```sh
npm run check:local
npm start
```

A aplicação ficará disponível em http://localhost:3000. Para usar outra porta, configure a variável `PORT`.

No PowerShell, se a execução de `npm.ps1` estiver bloqueada, use `npm.cmd` no lugar de `npm`.

O comando `setup:local` não substitui um arquivo `.env` que já exista. Mantenha esse arquivo fora do Git e não compartilhe chaves de acesso.

## Configuração

As principais variáveis usadas pela aplicação são:

| Variável | Finalidade |
| --- | --- |
| `SUPABASE_URL` | Endereço do projeto Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Chave pública usada nas consultas escolares |
| `SUPABASE_AUTH_PUBLISHABLE_KEY` | Chave pública de autenticação, quando separada |
| `AI_PROVIDER` | Serviço usado pelo chat geral |
| `SURI_GEMINI` ou `GEMINI_API_KEY` | Chave do Gemini |
| `GROQ_API_KEY` | Chave da Groq |
| `OPENROUTER_API_KEY` | Chave da OpenRouter |
| `PORT` | Porta do servidor local |

As consultas escolares básicas não dependem de uma chave de IA. O chat geral e alguns recursos de interpretação dependem da configuração do serviço correspondente.

Não coloque chaves privadas no código do navegador. Não use chaves administrativas do Supabase como chave pública. As permissões de leitura dependem das configurações de acesso e das políticas RLS do banco. O login Google também precisa estar configurado no painel do Supabase, com os endereços de redirecionamento corretos.

## Dados escolares

O sistema utiliza principalmente estas tabelas:

| Tabela | Conteúdo |
| --- | --- |
| `public.conhecimentos` | Informações gerais sobre a escola |
| `public.horario_aulatarde` | Horários, turmas, professores e disciplinas |
| `public.escola_professor_disciplinas` | Relação de professores e disciplinas |

O código mantém compatibilidade com outras tabelas de conteúdo e eventos, quando elas estão disponíveis. Os arquivos da pasta `config/` guardam informações de referência, como endereço, cursos e histórico da escola; eles não são uma cópia completa e sincronizada do banco.

As alterações feitas diretamente no Supabase ficam disponíveis nas consultas seguintes, sem precisar alterar o código ou publicar o site novamente. Os scripts SQL da pasta `docs/sql/` devem ser conferidos e executados manualmente por alguém responsável pelo banco.

## Rotas principais da API

| Método e rota | Uso |
| --- | --- |
| `GET /api/horarios/catalogo` | Lista turmas e dias disponíveis |
| `GET /api/horarios?turma=...&dia=...` | Consulta os horários de uma turma |
| `POST /api/escola/perguntar` | Envia uma pergunta sobre a escola |
| `GET /api/escola/perguntas-frequentes` | Lista sugestões de perguntas |
| `GET /api/escola/conteudos/:topico` | Consulta conteúdos por assunto |
| `GET /api/escola` | Retorna dados de referência da escola |
| `GET /api/auth/config` | Retorna a configuração pública do login |
| `POST /api/diagnosticar` | Envia uma pergunta ao chat geral |
| `GET /api/status` | Consulta o estado da aplicação |
| `GET /api/templates` e `POST /api/templates` | Acessam templates na execução local |

Os templates usam SQLite e ficam disponíveis apenas na execução local. Eles não são compartilhados com a hospedagem do Netlify.

## Testes

Para executar os testes automatizados:

```sh
npm test
```

O projeto também possui comandos para conferir a configuração local, os conteúdos escolares, a conexão com o Supabase e as integrações de IA. Alguns desses comandos fazem consultas reais e precisam das variáveis correspondentes configuradas. Consulte os arquivos da pasta `docs/` antes de executá-los.

## Publicação

### Netlify

O repositório possui configuração para publicar a interface em `dist` e executar a API por meio de Netlify Functions. As variáveis de ambiente precisam ser cadastradas no painel do Netlify. O deploy não cria nem altera as tabelas do Supabase.

Consulte [o guia de publicação no Netlify](docs/PUBLICAR_NETLIFY.md).

### Render

Também existe uma configuração para executar o servidor Node.js no Render Free. Esse ambiente pode suspender o serviço após um período sem acessos e possui limites de uso. Os templates SQLite continuam disponíveis somente localmente.

Consulte [o guia de publicação no Render](docs/PUBLICAR_RENDER.md).

## Organização dos arquivos

```text
public/              Interface, navegação, chat e login
ui/                  Componente visual do gradiente
config/              Informações de referência da escola
netlify/functions/   Entrada da API no Netlify
scripts/             Scripts de compilação e verificação
test/                Testes automatizados
dados/               Dados estruturados de professores
docs/                Guias, arquivos SQL e modelos de importação
```

Os módulos do servidor, consultas e configurações complementares ficam na raiz do projeto. Arquivos locais, dependências e resultados de compilação não devem ser enviados ao Git.

## Documentação

- [Perguntas frequentes](docs/PERGUNTAS_FREQUENTES.md)
- [Gemini e Supabase](docs/GEMINI_E_SUPABASE.md)
- [Como testar localmente](docs/TESTAR_LOCALMENTE.md)
- [Publicação no Netlify](docs/PUBLICAR_NETLIFY.md)
- [Publicação no Render](docs/PUBLICAR_RENDER.md)
- [Login Google e interface](docs/LOGIN_GOOGLE_E_INTERFACE.md)
- [Base de conhecimentos](docs/CORRIGIR_BASE_CONHECIMENTOS.md)
- [Professores e tabelas](docs/PROFESSORES_E_TABELAS.md)
- [Verificação das consultas escolares](docs/VERIFICACAO_ESCOLA.md)

## Licença

O pacote do projeto declara licença ISC. Bibliotecas e componentes de terceiros seguem suas próprias licenças e avisos.
