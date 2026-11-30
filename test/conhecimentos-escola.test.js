const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const { consultarConteudos } = require('../conteudos-escola');
async function banco(t, rows) {
 const app=express();app.get('/rest/v1/:table',(req,res)=>{
  if(req.params.table!=='conhecimentos') return res.status(404).json({code:'PGRST205'});
  assert.equal(req.query.select,'id,categoria,titulo,conteudo,palavras_chave');res.json(rows);
 });
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 t.after(()=>new Promise(r=>{server.closeAllConnections();server.close(r)}));
 return createClient(`http://127.0.0.1:${server.address().port}`,'test-only',{auth:{persistSession:false}});
}
test('usa tabela existente quando as tabelas propostas não existem',async t=>{
 const db=await banco(t,[{id:9,categoria:'FAQ',titulo:'Etapas',conteudo:'Ensino Fundamental e Médio'}, {id:6,categoria:'Infraestrutura',titulo:'Estrutura',conteudo:'Quadra'}]);
 const cursos=await consultarConteudos('cursos','Quais cursos?',db);
 assert.equal(cursos.registros.length,1);assert.match(cursos.registros[0].conteudo,/Ensino Médio/);
 const espacos=await consultarConteudos('espacos','Tem quadra?',db);assert.equal(espacos.registros[0].id,6);
 for(const topico of ['projetos','eventos'])assert.equal((await consultarConteudos(topico,'',db)).registros.length,0);
});
test('FAQ filtra a pergunta e não inventa registros bloqueados por RLS',async t=>{
 const db=await banco(t,[{id:4,categoria:'Contato e Endereço',titulo:'Contato',conteudo:'Telefone'}, {id:12,categoria:'FAQ',titulo:'IDEB',conteudo:'IDEB 2023'}]);
 assert.deepEqual((await consultarConteudos('faq','Qual o IDEB?',db)).registros.map(r=>r.id),[12]);
 const limitado=await banco(t,[{id:4,categoria:'Contato e Endereço',titulo:'Contato',conteudo:'Telefone'}]);
 assert.equal((await consultarConteudos('cursos','',limitado)).registros.length,0);
});

test('resposta de cursos é sucinta e inclui os itinerários informados sem censo e horários',async t=>{
 const db=await banco(t,[{id:1,categoria:'Informações Gerais',conteudo:'649 matrículas'}, {id:3,categoria:'Informações Gerais',conteudo:'400 matrículas'}, {id:9,categoria:'FAQ',conteudo:'Ensino Fundamental e Médio'}, {id:13,categoria:'Grade Horária',conteudo:'Dois turnos às 07:00'}]);
 const result=await consultarConteudos('cursos','Quais cursos a escola oferece?',db);
 const texto=require('../conteudos-escola').formatarConteudos(result);
 assert.equal(result.registros.length,1);
 for(const trecho of ['1ª a 3ª','Técnico em Desenvolvimento de Sistemas','Linguagens / Humanas','Exatas / Natureza','2º ano'])assert.ok(texto.includes(trecho));
 assert.doesNotMatch(texto,/matrículas|07:00|horarios_aulas|Resumo da Escola|Fundamental/);
 assert.equal((texto.match(/Cursos oferecidos/g)||[]).length,0);
 assert.doesNotMatch(texto,/Fonte:|responsável/);assert.match(result.registros[0].fonte,/responsável/);
});

test('história usa os decretos conferidos quando ainda não há cadastro no banco',async t=>{
 const db=await banco(t,[]);const r=await consultarConteudos('historia','Qual a história da escola?',db);
 const texto=require('../conteudos-escola').formatarConteudos(r);
 assert.match(texto,/43.679/);assert.match(texto,/1998/);assert.match(texto,/52.439/);assert.match(texto,/2007/);assert.match(texto,/Jardim Iná II/);assert.doesNotMatch(texto,/Fonte:/);
 const atualizado=await banco(t,[{id:20,categoria:'historia',titulo:'História revisada',conteudo:'Texto atualizado pela escola'}]);
 assert.match((await consultarConteudos('historia','',atualizado)).registros[0].conteudo,/atualizado pela escola/);
});

test('conteúdo de conhecimentos é exibido literalmente, sem títulos nem categoria, para qualquer registro',async t=>{
 const {formatarConteudos}=require('../conteudos-escola');
 for(const [topico,pergunta,id] of [['eventos','Quais eventos e atividades fazem parte do calendário da escola?',16],['projetos','Quais projetos são desenvolvidos na escola?',17],['cursos','Quais etapas de ensino a escola oferece?',89]]){
  const conteudo='A Escola Estadual República do Suriname promove eventos e atividades ao longo do ano letivo...\r\n\r\n• Item 1\r\n• Item 2\r\n\r\nOutro parágrafo.';
  const db=await banco(t,[{id,categoria:topico,titulo:pergunta,conteudo}]);
  const result=await consultarConteudos(topico,pergunta,db);
  assert.equal(formatarConteudos(result),conteudo);
 }
});

test('pergunta geral mostra os três itinerários, pergunta sobre tarde mantém oferta do turno',async t=>{
 const db=await banco(t,[{id:9,categoria:'FAQ',conteudo:'Etapas Ensino Médio'}]);
 const geral=await consultarConteudos('cursos','Quais cursos e itinerários formativos a escola oferece?',db);
 const tarde=await consultarConteudos('cursos','Quais itinerários formativos tem no período da tarde?',db);
 const {formatarConteudos}=require('../conteudos-escola');
 const geralTexto=formatarConteudos(geral), tardeTexto=formatarConteudos(tarde);
 for(const nome of ['Linguagens / Humanas','Exatas / Natureza','Técnico em Desenvolvimento de Sistemas'])assert.ok(geralTexto.includes(nome));
 assert.ok(geralTexto.includes('A escolha é feita no 1º ano'));
 assert.doesNotMatch(tardeTexto,/Linguagens \/ Humanas|Exatas \/ Natureza/);
 assert.match(tardeTexto,/Técnico em Desenvolvimento de Sistemas/);
});

test('responde itinerários e ano de escolha mesmo sem registro ID 9 disponível',async t=>{
 const db=await banco(t,[{id:4,categoria:'Contato e Endereço',titulo:'Contato',conteudo:'Secretaria'}]);
 const geral=await consultarConteudos('cursos','Quais cursos e itinerários formativos a escola oferece?',db);
 const escolha=await consultarConteudos('cursos','Quando escolhemos o itinerário formativo?',db);
 const {formatarConteudos}=require('../conteudos-escola');
 const textoGeral=formatarConteudos(geral), textoEscolha=formatarConteudos(escolha);
 for(const nome of ['Linguagens / Humanas','Exatas / Natureza','Técnico em Desenvolvimento de Sistemas'])assert.ok(textoGeral.includes(nome));
 assert.ok(textoEscolha.includes('A escolha é feita no 1º ano'));
 assert.match(textoEscolha,/a partir do 2º ano/);
 assert.doesNotMatch(textoEscolha,/Linguagens \/ Humanas|Exatas \/ Natureza|Itinerários formativos|\\*\\*/);
 assert.equal(textoEscolha,'A escolha é feita no 1º ano do Ensino Médio, e o percurso começa a ser cursado a partir do 2º ano.');
});

test('resposta de cursos apresenta as duas perguntas com formatação solicitada',async t=>{
 const db=await banco(t,[]);
 const result=await consultarConteudos('cursos','Quais cursos e itinerários formativos a escola oferece?',db);
 const texto=require('../conteudos-escola').formatarConteudos(result);
 assert.ok(!texto.includes('**Pergunta:**'));
 assert.ok(!texto.includes('**'));
 assert.ok(!texto.includes('Quais cursos e itinerários formativos a escola oferece?'));
 assert.ok(!texto.includes('Quando escolhemos o itinerário formativo?'));
 assert.ok(texto.includes('Itinerários formativos:'));
 assert.ok(texto.includes('- Linguagens / Humanas'));
 assert.ok(texto.includes('- Exatas / Natureza'));
 assert.ok(texto.includes('- Técnico em Desenvolvimento de Sistemas'));
 assert.ok(texto.includes('A escolha é feita no 1º ano do Ensino Médio'));
 assert.ok(texto.includes('a partir do 2º ano'));
 assert.ok(!texto.includes('**1º ano do Ensino Médio**'));
 assert.ok(!texto.includes('**2º ano**'));
});
