// pagina.ts — UI do ARA 125: sala de leitura escura âmbar/marrom,
// vidro fosco, neon âmbar. Herói: o cartão de texto com trechos
// destacados. Interação: clicar numa afirmação e classificar como
// fato, opinião ou fonte (treino com placar), ou colar outro texto.

import type { Demo } from "./demo.ts";

export function paginaHtml(demo: Demo): string {
  const dados = JSON.stringify(demo).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 125 · Leitura Crítica</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;color:#ffe9c4;
font-family:Georgia,'Times New Roman',serif;
background:radial-gradient(900px 500px at 85% -10%,#5a3410 0,transparent 60%),
radial-gradient(700px 500px at -10% 110%,#3a2008 0,transparent 55%),
linear-gradient(160deg,#1d1206,#120a04 70%)}
.topo{max-width:1180px;margin:0 auto;padding:26px 20px 6px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
h1{margin:0;font-size:34px;letter-spacing:.5px}h1 .n{color:#ffb020;text-shadow:0 0 18px #ffb02088}
.sub{color:#c9a86a;margin:4px 0 0;font-style:italic}
.pilulas{display:flex;gap:8px;flex-wrap:wrap}
.pilulas a{color:#ffe9c4;text-decoration:none;font-family:ui-monospace,monospace;font-size:13px;
padding:8px 16px;border-radius:999px;border:1px solid #ffb02055;background:#ffffff10;backdrop-filter:blur(8px)}
.pilulas a:hover{border-color:#ffb020;box-shadow:0 0 14px #ffb02055}
main{max-width:1180px;margin:0 auto;padding:16px 20px 44px;display:grid;grid-template-columns:1.55fr .85fr;gap:18px}
@media(max-width:860px){main{grid-template-columns:1fr}}
.vidro{background:linear-gradient(150deg,#ffffff14,#ffffff06);border:1px solid #ffb02033;
border-radius:22px;padding:22px;backdrop-filter:blur(10px);box-shadow:0 18px 40px #00000066}
.vidro h2{margin:0 0 6px;font-size:19px;letter-spacing:1.5px;text-transform:uppercase;color:#ffcf7a;
font-family:ui-monospace,monospace;font-weight:normal}
.titulo-texto{font-size:23px;line-height:1.3;margin:8px 0 14px}
.texto{font-size:19px;line-height:1.85}
.trecho{cursor:pointer;border-radius:6px;padding:1px 3px;border-bottom:3px solid transparent;transition:background .15s}
.trecho:hover{background:#ffb02026}
.trecho.sel{background:#ffb0203d;outline:1px solid #ffb020}
.trecho.fato{border-bottom-color:#ffb020}.trecho.opiniao{border-bottom-color:#ff7a59}
.trecho.fonte{border-bottom-color:#ffd97a;background:#ffd97a14}
.trecho.oculto{border-bottom-color:#ffffff2a}
.legenda{display:flex;gap:16px;flex-wrap:wrap;font-family:ui-monospace,monospace;font-size:12.5px;color:#c9a86a;margin-top:14px}
.legenda b{color:#ffe9c4}.ponto{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.classificar{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
button{font-family:ui-monospace,monospace;font-size:14px;cursor:pointer;border-radius:999px;
padding:11px 22px;border:1px solid #ffb02066;background:#2a1a08;color:#ffe9c4}
button:hover{box-shadow:0 0 16px #ffb02066;border-color:#ffb020}
button.primario{background:linear-gradient(120deg,#ffb020,#ff7a2e);color:#241300;font-weight:bold;border:none}
.retorno{min-height:26px;margin-top:12px;font-style:italic;color:#ffcf7a}
.numeros{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.numero{background:#00000040;border:1px solid #ffb0202a;border-radius:18px;padding:16px;text-align:center}
.numero b{display:block;font-size:52px;line-height:1;color:#ffb020;text-shadow:0 0 22px #ffb02066;font-family:ui-monospace,monospace}
.numero span{font-family:ui-monospace,monospace;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#c9a86a}
.numero.op b{color:#ff7a59;text-shadow:0 0 22px #ff7a5966}.numero.fo b{color:#ffd97a}
.veredito{margin-top:16px;font-size:17px;line-height:1.5}
ul{margin:8px 0;padding-left:20px;line-height:1.65}
.alerta{color:#ffb59a}.perguntas label{display:block;padding:7px 0;border-bottom:1px dashed #ffb02033;cursor:pointer;line-height:1.5}
textarea,input{width:100%;background:#00000055;border:1px solid #ffb02044;border-radius:14px;color:#ffe9c4;
padding:12px;font-family:Georgia,serif;font-size:16px}
textarea{min-height:130px}input{margin-bottom:10px;font-family:ui-monospace,monospace;font-size:14px}
.nota{color:#c9a86a;font-size:14px;line-height:1.55}
.coluna{display:flex;flex-direction:column;gap:18px}
</style></head><body>
<header class="topo">
<div><h1><span class="n">125</span> · Leitura Crítica</h1>
<p class="sub">Sublinhe o fato, cerque a opinião, cobre a fonte. — 127.0.0.1:1250, nada sai da máquina</p></div>
<nav class="pilulas"><a href="#texto">Texto</a><a href="#treino">Treino</a><a href="#alertas">Alertas</a><a href="#perguntas">Perguntas</a><a href="#colar">Colar texto</a></nav>
</header>
<main>
<section class="vidro" id="texto">
<h2>Cartão de texto · clique numa afirmação</h2>
<div class="titulo-texto" id="titulo"></div>
<div class="texto" id="trechos"></div>
<div class="legenda">
<span><span class="ponto" style="background:#ffb020"></span><b>FATO</b> afirmação conferível</span>
<span><span class="ponto" style="background:#ff7a59"></span><b>OPINIÃO</b> juízo de valor</span>
<span><span class="ponto" style="background:#ffd97a"></span><b>FONTE</b> atribuição citada</span>
</div>
<div id="treino" class="classificar">
<button data-tipo="fato">É fato</button>
<button data-tipo="opiniao">É opinião</button>
<button data-tipo="fonte">É fonte</button>
<button id="revelar" class="primario">Revelar cores</button>
</div>
<p class="retorno" id="retorno">Modo treino: as cores estão escondidas. Clique num trecho e classifique — placar <b id="placar">0/0</b>.</p>
</section>
<div class="coluna">
<section class="vidro">
<h2>Índice crítico</h2>
<div class="numeros">
<div class="numero"><b id="indice">–</b><span>índice /100</span></div>
<div class="numero"><b id="n-fato">–</b><span>fatos</span></div>
<div class="numero op"><b id="n-opiniao">–</b><span>opiniões</span></div>
<div class="numero fo"><b id="n-fonte">–</b><span>fontes</span></div>
</div>
<p class="veredito" id="veredito"></p>
<p class="nota" id="fontes"></p>
</section>
<section class="vidro" id="alertas"><h2>Alertas de leitura</h2><ul id="lista-alertas"></ul></section>
<section class="vidro perguntas" id="perguntas"><h2>Perguntas para conferir</h2><div id="lista-perguntas"></div></section>
<section class="vidro" id="colar">
<h2>Analisar outro texto</h2>
<input id="novo-titulo" placeholder="título (opcional)">
<textarea id="novo-texto" placeholder="Cole aqui a notícia, o post ou o argumento…"></textarea>
<p><button id="analisar" class="primario">Analisar nesta máquina</button></p>
<p class="nota">Heurística local e transparente: classifica trechos e aponta sinais — não é checagem de fatos nem veredito de verdade. O texto colado não sai do seu computador.</p>
</section>
</div>
</main>
<script>
let analise=${dados}.analise, selecionado=null, revelado=false, acertos=0, tentativas=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROT={fato:'FATO',opiniao:'OPINIÃO',fonte:'FONTE'};
function desenhar(){
 document.getElementById('titulo').textContent=analise.titulo;
 document.getElementById('trechos').innerHTML=analise.trechos.map(t=>
  '<span class="trecho '+(revelado?t.tipo:'oculto')+(selecionado===t.indice?' sel':'')+
  '" data-i="'+t.indice+'" title="trecho '+t.indice+'">'+esc(t.texto)+'</span>').join(' ');
 document.querySelectorAll('.trecho').forEach(el=>el.onclick=()=>{
  selecionado=Number(el.dataset.i);desenhar();
  document.getElementById('retorno').textContent='Trecho '+selecionado+' selecionado: fato, opinião ou fonte?';
 });
 document.getElementById('indice').textContent=analise.indiceCritico;
 document.getElementById('n-fato').textContent=analise.contagens.fato;
 document.getElementById('n-opiniao').textContent=analise.contagens.opiniao;
 document.getElementById('n-fonte').textContent=analise.contagens.fonte;
 document.getElementById('veredito').textContent=analise.veredito+'.';
 document.getElementById('fontes').textContent=analise.fontesCitadas.length?
  'Fontes citadas: '+analise.fontesCitadas.join(', ')+'.':'Nenhuma fonte nomeada foi extraída.';
 document.getElementById('lista-alertas').innerHTML=analise.alertas.length?
  analise.alertas.map(a=>'<li class="alerta"><b>trecho '+a.trecho+' · '+esc(a.tipo)+'</b> — '+esc(a.detalhe)+'</li>').join(''):
  '<li>Nenhum alerta disparado neste texto.</li>';
 document.getElementById('lista-perguntas').innerHTML=analise.perguntas.map(p=>
  '<label><input type="checkbox" style="width:auto"> '+esc(p)+'</label>').join('');
 document.getElementById('placar').textContent=acertos+'/'+tentativas;
}
document.querySelectorAll('[data-tipo]').forEach(b=>b.onclick=()=>{
 if(!selecionado){document.getElementById('retorno').textContent='Clique primeiro numa afirmação do texto.';return;}
 const t=analise.trechos.find(x=>x.indice===selecionado);tentativas++;
 const certo=b.dataset.tipo===t.tipo;if(certo)acertos++;
 document.getElementById('retorno').innerHTML=(certo?'✓ Isso. ':'✗ Quase — ')+
  'O trecho '+t.indice+' é <b>'+ROT[t.tipo]+'</b>: '+esc(t.sinais.join('; '))+
  ' (confiança '+t.confianca+'%). Placar <b id="placar">'+acertos+'/'+tentativas+'</b>.';
});
document.getElementById('revelar').onclick=e=>{revelado=!revelado;
 e.target.textContent=revelado?'Esconder cores (treino)':'Revelar cores';desenhar();};
document.getElementById('analisar').onclick=async()=>{
 const r=await fetch('/api/analisar',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({titulo:document.getElementById('novo-titulo').value,
   texto:document.getElementById('novo-texto').value})});
 const d=await r.json();
 if(!d.ok){document.getElementById('retorno').textContent='⚠ '+d.erro;return;}
 analise=d.analise;selecionado=null;revelado=false;acertos=0;tentativas=0;desenhar();
 document.getElementById('retorno').textContent='Texto novo no cartão — modo treino, cores escondidas.';
 window.scrollTo({top:0,behavior:'smooth'});
};
desenhar();
</script></body></html>
`;
}
