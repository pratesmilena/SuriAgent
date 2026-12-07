# Análise de materiais sobre Supabase e aplicação no SuriAgent

Este documento registra conceitos de materiais de estudo sobre Supabase e como eles se relacionam com a implementação do SuriAgent. As observações abaixo distinguem o que foi identificado no projeto das etapas que ainda dependem de configuração no painel do Supabase.

## Materiais consultados e limites

A análise foi feita a partir de resumos, transcrições e descrições disponíveis dos materiais. Nem todos os vídeos puderam ser consultados integralmente; por isso, não são atribuídos aos autores comandos SQL ou procedimentos que não estejam documentados nos materiais.

1. Robson Oliveira — Supabase, banco e login: https://www.youtube.com/watch?v=lgd_GgomCmE. Resumo baseado em transcrição e descrição.
2. Bruno Devx — Lovable, Supabase e GitHub: https://www.youtube.com/watch?v=SIKe2bv5qHw. Material parcial, baseado em título e descrição; não permite reproduzir procedimentos técnicos.
3. NoCode StartUp — curso Supabase: https://www.youtube.com/watch?v=OztHXOnQLXc. Resumo baseado em transcrição e descrição.

## Relação com o projeto

| Conceito | Situação identificada no SuriAgent | O que considerar |
| --- | --- | --- |
| URL e chave pública | A aplicação utiliza a Data API do Supabase com chave pública | A chave pública não substitui as permissões definidas no banco |
| Estrutura das tabelas | A tabela conhecimentos utiliza campos como id, categoria, titulo e conteudo | Consultar o esquema existente antes de criar ou alterar tabelas |
| Permissões e RLS | Foi identificado erro PostgreSQL 42501 por falta de privilégio SELECT em horario_aulatarde | Conferir GRANT e políticas para o papel que realiza a consulta |
| Autenticação | O backend utiliza a chave pública para consultas; o login Google é opcional | Se os dados forem restritos, é necessário validar a sessão e aplicar regras para usuários autenticados |
| Testes da integração | Existem verificações locais e verificações que consultam o Supabase real | Testes simulados não comprovam que as permissões remotas estão corretas |
| Interface e banco | O projeto utiliza Express, Bootstrap e integração direta com Supabase | Uma alteração de interface não corrige permissões SQL |

## Cuidados ao adaptar exemplos

Os exemplos dos materiais não devem ser copiados sem verificar se correspondem às necessidades e ao esquema atual do SuriAgent. Não é necessário recriar tabelas, adicionar perfis, favoritos, avaliações, Storage ou triggers sem uma função definida no projeto.

Também não se deve desativar RLS nem utilizar uma chave administrativa no navegador para contornar erros de acesso. Caso uma view seja necessária, é preciso avaliar suas opções de segurança e as permissões das tabelas envolvidas.

## Diagnóstico e situação registrada

O histórico de integração registrou falta de privilégio SELECT para o papel anon na tabela de horários (erro 42501). Após a liberação de leitura, uma consulta real retornou horários, incluindo a validação de uma turma e de um dia da semana.

Para a tabela conhecimentos, a ausência de linhas visíveis não identifica sozinha a causa. É necessário conferir se os registros existem, se as políticas permitem a leitura e se o mapeamento utilizado pela aplicação corresponde ao esquema do banco.

A leitura do Table Editor no painel administrativo não comprova que o papel anon tenha a mesma permissão. Cada papel deve ser testado com as permissões que a aplicação realmente utiliza.

## Procedimento para conferir o acesso

1. Um administrador do projeto Supabase pode executar `docs/sql/diagnostico-acesso.sql` no SQL Editor. O script é de diagnóstico e deve ser lido antes da execução.
2. Definir quais informações podem ser consultadas publicamente e quais exigem login.
3. Para leitura pública autorizada, revisar `docs/sql/liberar-leitura-revisar.sql` considerando as permissões e políticas já existentes. Políticas permissivas podem se combinar e ampliar o acesso.
4. Para informações restritas, implementar a validação da sessão no backend e aplicar as políticas adequadas ao papel `authenticated`.
5. Após qualquer ajuste, executar novamente a verificação de integração, por exemplo: `NODE_USE_ENV_PROXY=1 npm run check:school -- '3ºC (DS)' SEXTA`.
6. Conferir na interface perguntas sobre endereço e horários. A resposta deve refletir os dados realmente acessíveis no Supabase.

A chave pública permite somente as operações autorizadas pelas permissões e políticas do banco. Ela não executa comandos administrativos como GRANT ou CREATE POLICY. Essas alterações precisam ser realizadas por alguém com acesso administrativo ao projeto Supabase.
