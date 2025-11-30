// versão simples e direta
var KEY = "sistema_simples_v1";
var state = {
  day: dayKey(new Date()),
  counters: {SP:0,SE:0,SG:0},
  filas: {SP:[],SE:[],SG:[]},
  hist: [],
  panel: [],
  lastType: null
};

document.getElementById("numGuiches").addEventListener("change", fillGuiches);
fillGuiches();
load();
renderAll();

function dayKey(d){
  var y = String(d.getFullYear()).slice(-2);
  var m = String(d.getMonth()+1).padStart(2,"0");
  var day = String(d.getDate()).padStart(2,"0");
  return y+m+day;
}

function save(){ localStorage.setItem(KEY, JSON.stringify(state)); }
function load(){
  var raw = localStorage.getItem(KEY);
  if(!raw) return;
  try { var s = JSON.parse(raw); 
    // if different day, reset counters & queues but keep history
    var today = dayKey(new Date());
    if(s.day === today){ state = s; } else {
      state.hist = s.hist || [];
      state.panel = s.panel || [];
      state.day = today;
      state.counters = {SP:0,SE:0,SG:0};
      state.filas = {SP:[],SE:[],SG:[]};
    }
  } catch(e){}
}

function fillGuiches(){
  var n = parseInt(document.getElementById("numGuiches").value) || 1;
  if(n<1) n=1; if(n>10) n=10;
  var sel = document.getElementById("guicheSelect");
  sel.innerHTML = "";
  for(var i=1;i<=n;i++){
    var opt = document.createElement("option");
    opt.value = i; opt.text = "Guichê "+i;
    sel.appendChild(opt);
  }
}

// emitir
function emitir(tipo){
  // if day changed
  var today = dayKey(new Date());
  if(today !== state.day){
    state.day = today;
    state.counters = {SP:0,SE:0,SG:0};
    state.filas = {SP:[],SE:[],SG:[]};
    state.panel = [];
  }
  state.counters[tipo] = (state.counters[tipo]||0)+1;
  var id = state.day + "-" + tipo + String(state.counters[tipo]).padStart(2,"0");
  var t = {id:id, tipo:tipo, issued:new Date().toISOString(), status:"waiting", servedAt:null, guiche:null, tm:null};
  state.filas[tipo].push(t);
  save(); renderAll();
}

// chamada manual
function chamarManual(){
  var g = Number(document.getElementById("guicheSelect").value);
  if(!g || isNaN(g)){ alert("Escolha guichê"); return; }
  chamar(g);
}

function escolher(){
  var hasSP = state.filas.SP.length>0;
  var hasSE = state.filas.SE.length>0;
  var hasSG = state.filas.SG.length>0;
  var t = null;
  if(state.lastType === "SP"){
    if(hasSE) t = "SE";
    else if(hasSG) t = "SG";
    else if(hasSP) t = "SP";
  } else {
    if(hasSP) t = "SP";
    else if(hasSG) t = "SG";
    else if(hasSE) t = "SE";
  }
  return t;
}

function sampleTM(tipo){
  if(tipo==="SP") return Math.round((Math.random()*10+10)*100)/100; //10..20
  if(tipo==="SG") return Math.round((Math.random()*6+2)*100)/100; //2..8
  if(tipo==="SE") return (Math.random()<0.95)?1:5;
  return 1;
}

function chamar(guiche){
  var tipo = escolher();
  if(!tipo){ alert("Nada na fila"); return; }
  var ticket = state.filas[tipo].shift();
  var discarded = Math.random() < 0.05;
  ticket.status = discarded ? "discarded" : "attended";
  ticket.guiche = discarded ? null : Number(guiche);
  ticket.servedAt = discarded ? null : new Date().toISOString();
  ticket.tm = discarded ? null : sampleTM(tipo);
  state.hist.unshift(ticket);
  state.panel.unshift({id:ticket.id,tipo:ticket.tipo,status:ticket.status,guiche:ticket.guiche});
  if(state.panel.length>5) state.panel = state.panel.slice(0,5);
  state.lastType = ticket.tipo;
  save(); renderAll();
}

// encerrar
function encerrar(){
  if(!confirm("Encerrar expediente? Filas serão descartadas.")) return;
  var rest = state.filas.SP.concat(state.filas.SE).concat(state.filas.SG);
  rest.forEach(function(r){ r.status="discarded"; r.guiche=null; });
  state.hist = rest.concat(state.hist);
  state.filas = {SP:[],SE:[],SG:[]};
  state.panel = []; state.lastType = null;
  save(); renderAll();
}

// relatorio
function gerarRelatorio(){
  var issued = state.counters.SP + state.counters.SE + state.counters.SG;
  var att = state.hist.filter(function(h){return h.status==="attended";});
  var desc = state.hist.filter(function(h){return h.status==="discarded";});
  var sum = 0; att.forEach(function(a){ sum += a.tm || 0; });
  return {day:state.day, totalIssued:issued, totalAttended:att.length, totalDiscarded:desc.length, avgTM: att.length? (sum/att.length):0, details:state.hist};
}
function baixarRelatorio(){
  var r = gerarRelatorio();
  var b = new Blob([JSON.stringify(r,null,2)],{type:"application/json"});
  var u = URL.createObjectURL(b);
  var a = document.createElement("a"); a.href=u; a.download="rel-"+state.day+".json"; a.click();
  URL.revokeObjectURL(u);
}

// reset
function resetarTudo(){ if(!confirm("Resetar tudo?")) return; state = { day:dayKey(new Date()), counters:{SP:0,SE:0,SG:0}, filas:{SP:[],SE:[],SG:[]}, hist:[], panel:[], lastType:null }; save(); renderAll(); }

// render
function renderAll(){
  // painel
  var p = document.getElementById("painel");
  p.innerHTML = "";
  state.panel.forEach(function(x){ var li=document.createElement("li"); li.textContent = x.id + " ("+x.tipo+") - " + (x.guiche===null? "—": x.guiche); p.appendChild(li); });

  // filas
  document.getElementById("filaSP").textContent = state.filas.SP.map(f=>f.id).join(", ") || "—";
  document.getElementById("filaSE").textContent = state.filas.SE.map(f=>f.id).join(", ") || "—";
  document.getElementById("filaSG").textContent = state.filas.SG.map(f=>f.id).join(", ") || "—";

  // historico
  var tb = document.getElementById("historico");
  tb.innerHTML = "";
  state.hist.slice(0,50).forEach(function(h){
    var tr = document.createElement("tr");
    var issued = h.issued? new Date(h.issued).toLocaleTimeString(): "—";
    var attended = h.servedAt? new Date(h.servedAt).toLocaleTimeString(): "—";
    var g = (h.guiche===null || h.guiche===undefined) ? "—" : h.guiche;
    tr.innerHTML = "<td>"+h.id+"</td><td>"+h.tipo+"</td><td>"+issued+"</td><td>"+attended+"</td><td>"+g+"</td><td>"+h.status+"</td><td>"+(h.tm||"—")+"</td>";
    tb.appendChild(tr);
  });

  // totals
  var tot = state.counters.SP + state.counters.SE + state.counters.SG;
  document.getElementById("totalEmitidas").textContent = tot;
  document.getElementById("totalAtendidas").textContent = state.hist.filter(h=>h.status==="attended").length;
  document.getElementById("totalDescartadas").textContent = state.hist.filter(h=>h.status==="discarded").length;
}

// fim
