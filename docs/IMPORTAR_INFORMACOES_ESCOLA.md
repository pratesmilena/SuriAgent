# Cadastro de informações da escola

Este procedimento adiciona informações gerais à base utilizada pelo SuriAgent. Ele utiliza o script `docs/sql/006_informacoes_escola.sql`.

## Como aplicar

1. Abra o projeto no painel do Supabase.
2. Acesse **SQL Editor** e crie uma nova consulta.
3. Abra o arquivo `docs/sql/006_informacoes_escola.sql` no repositório e copie todo o conteúdo.
4. Cole o SQL no editor e confira se o projeto selecionado é o correto.
5. Execute o script.

O script requer as tabelas criadas pelo script 001. A execução é manual: publicar uma alteração no Netlify não executa esse SQL no banco.

## Informações incluídas

| Assunto | Tabela | Categoria |
| --- | --- | --- |
| História | escola_conteudos | historia |
| Cursos e turnos | escola_conteudos | cursos |
| Projetos | escola_conteudos | projetos |
| Ambiente | escola_conteudos | ambiente |
| Eventos sem data definida | escola_conteudos | eventos |
| Espaços | escola_conteudos | espacos |
| Rede de ensino e funcionamento geral | escola_conteudos | faq |

O script registra a origem das informações e utiliza como referência a data em que os dados foram recebidos. Isso não significa que todos os dados tenham sido verificados de forma independente.

Se já existir um registro com o mesmo slug, ele será preservado e não será sobrescrito. A tabela `escola_eventos` continua reservada aos eventos que possuem datas confirmadas.

O script não altera os dados de conhecimentos, professores ou horários da tarde. Também não acrescenta informações sobre EJA nem atribui aulas aos períodos da manhã ou da noite.

## Conferência após a execução

Depois de aplicar o SQL, confira se o deploy do site foi concluído e teste algumas perguntas no assistente:

- Qual é a história da escola?
- Quais cursos a escola oferece?
- Quais eventos a escola tem?
- Quais espaços estão disponíveis?
- Qual é o horário de funcionamento da escola?

Se uma resposta não aparecer, confira os registros e as permissões de leitura no Supabase antes de alterar o código.
