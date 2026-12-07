# SuriAgent

O SuriAgent é um assistente virtual desenvolvido como Trabalho de Conclusão de Curso na Escola Estadual República do Suriname. A proposta é facilitar o acesso a informações da escola e aos horários das turmas do período da tarde.

O projeto reúne uma interface web, uma API e uma base de dados escolar. As consultas sobre a escola usam informações cadastradas no Supabase. Também existe um chat geral, que pode utilizar um serviço de inteligência artificial configurado no servidor.

## O que o sistema oferece

- Consulta de horários por turma e dia da semana, com os dados disponíveis para o período da tarde.
- Perguntas sobre informações cadastradas da escola, como história, cursos, projetos, eventos, espaços e professores.
- Perguntas frequentes para ajudar a encontrar informações.
- Chat geral integrado a um serviço de IA, conforme a configuração do servidor.
- Acesso às consultas escolares como visitante ou com login Google.
- Interface adaptada para computador e celular.

O login é opcional para consultar informações escolares. Ele não dá permissão para alterar os dados do banco. A conversa permanece na página e não possui histórico permanente.

A grade cadastrada e integrada ao sistema é a do período da tarde. Quando uma informação não está disponível na base, o assistente deve indicar essa limitação em vez de apresentar um dado como confirmado.

## Tecnologias utilizadas

| Parte do projeto | Tecnologias |
| --- | --- |
| Interface | HTML, CSS, JavaScript e Bootstrap |
| Componente visual | React e esbuild |
| Servidor e API | Node.js e Express |
| Banco de dados e autenticação | Supabase, PostgreSQL e Supabase Auth |
| Inteligência artificial | Gemini, Groq ou OpenRouter, conforme configuração |
| Acesso público atual | ngrok, com o servidor Node.js em execução |

## Como executar localmente

É necessário ter Node.js 24, npm e acesso às configurações do projeto Supabase.

1. Baixe o repositório e abra a pasta no terminal.
2. Instale as dependências:

```sh
npm ci
```

3. Crie o arquivo de configuração local:

```sh
npm run setup:local
```

4. Preencha as variáveis necessárias no arquivo `.env`. As principais estão descritas em `.env.example`.
5. Confira a configuração e inicie o servidor:

```sh
npm run check:local
npm start
```

6. Acesse http://localhost:3000.

No PowerShell, se a política de execução bloquear `npm.ps1`, use `npm.cmd` no lugar de `npm`.

## Configuração

As consultas escolares precisam da URL e da chave pública do Supabase. O chat geral também precisa de uma chave válida do serviço de IA escolhido. Essas informações ficam em variáveis de ambiente, não devem ser colocadas diretamente no código nem enviadas ao GitHub.

As variáveis e seus usos estão descritos no arquivo `.env.example`. Não utilize uma chave administrativa `service_role` ou `sb_secret_...` no navegador.

O login Google depende da configuração do Supabase Auth e dos endereços de redirecionamento cadastrados no serviço.

## Dados escolares

As principais tabelas utilizadas são:

- `public.conhecimentos`: informações gerais da escola.
- `public.horario_aulatarde`: horários das turmas do período da tarde.
- `public.escola_professor_disciplinas`: vínculos entre professores e disciplinas.

O projeto também mantém compatibilidade com outras tabelas de conteúdo, quando estão disponíveis. Os scripts SQL ficam em `docs/sql/` e devem ser conferidos antes de serem executados. A aplicação não executa migrações automaticamente.

Os dados disponíveis no banco podem ser atualizados sem alterar o código, respeitando as permissões configuradas no Supabase. Informações que não estejam cadastradas ou confirmadas não devem ser tratadas como fatos pelo assistente.

## Testes

Para executar os testes automatizados:

```sh
npm test
```

O projeto também possui verificações específicas para configuração local, dados escolares, conteúdo e preparação das publicações. Os comandos estão definidos em `package.json`.

Os testes automatizados ajudam a verificar o comportamento do código, mas não substituem a conferência dos dados e das credenciais nos serviços externos.

## Como acessar pela internet com ngrok

Atualmente, o acesso público ao SuriAgent é disponibilizado por meio do ngrok. O ngrok cria um endereço HTTPS público que encaminha as solicitações para o servidor Node.js em execução no computador que está hospedando a aplicação.

Para disponibilizar o sistema:

1. Abra o terminal na pasta do projeto.
2. Inicie o servidor da aplicação:

```sh
npm start
```

3. Em outro terminal, inicie o túnel ngrok apontando para a porta local utilizada pelo servidor:

```sh
ngrok http 3000
```

4. Copie o endereço HTTPS exibido pelo ngrok (normalmente terminado em `ngrok-free.app`) e compartilhe esse endereço para acessar o SuriAgent pela internet.

O endereço público pode mudar quando o túnel é reiniciado. Para que o sistema continue acessível, o computador que executa a aplicação, o servidor Node.js e o túnel ngrok precisam permanecer ligados e em funcionamento. Encerrar qualquer um deles interrompe o acesso público.

Se a porta configurada para o servidor for alterada, ajuste também o número da porta informado no comando do ngrok.

O repositório mantém também arquivos de configuração e guias de publicação para Netlify e Render, que são alternativas de hospedagem e não representam o endereço público fornecido pelo túnel ngrok:

- [Guia de publicação no Netlify](docs/PUBLICAR_NETLIFY.md)
- [Guia de publicação no Render](docs/PUBLICAR_RENDER.md)

## Organização dos arquivos

- `public/`: interface, chat e login.
- `config/`: informações de referência utilizadas pelo sistema.
- `netlify/functions/`: entrada da API no Netlify.
- `scripts/`: comandos de configuração, compilação e verificação.
- `test/`: testes automatizados.
- `dados/`: dados estruturados utilizados pelo projeto.
- `docs/`: documentação e scripts SQL.

Os módulos do servidor e da API também ficam na raiz do repositório.

## Documentação

- [Perguntas frequentes](docs/PERGUNTAS_FREQUENTES.md)
- [Integração entre Gemini e Supabase](docs/GEMINI_E_SUPABASE.md)
- [Como testar localmente](docs/TESTAR_LOCALMENTE.md)
- [Publicação no Netlify](docs/PUBLICAR_NETLIFY.md)
- [Publicação no Render](docs/PUBLICAR_RENDER.md)
- [Login Google e interface](docs/LOGIN_GOOGLE_E_INTERFACE.md)
- [Base de conhecimentos](docs/CORRIGIR_BASE_CONHECIMENTOS.md)
- [Professores e disciplinas](docs/PROFESSORES_E_TABELAS.md)
- [Verificação das consultas escolares](docs/VERIFICACAO_ESCOLA.md)

## Escopo e limitações

A integração de horários disponível no sistema corresponde ao período da tarde. Não são presumidos horários de outros turnos, datas de eventos ou atribuições de professores que não estejam confirmados nos dados.

O chat geral depende do serviço de IA configurado e de sua disponibilidade. As consultas escolares são separadas desse chat e dependem das permissões de leitura do Supabase.

O repositório também contém configurações e arquivos experimentais que não fazem parte das funcionalidades principais da versão web. Consulte a documentação correspondente antes de utilizá-los.
