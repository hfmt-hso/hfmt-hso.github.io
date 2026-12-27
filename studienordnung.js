/* Studienordnung Dirigieren – gemeinsam für Eigenes und unterricht.html. Ohne Inhalte: Daten liegen auf dem Server. */
(function(){
'use strict';
var SO={d:null,sg:'BA',tab:'plan'};
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function gtoast(t){ var d=document.createElement('div'); d.textContent=t; d.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#222;color:#fff;padding:8px 14px;border-radius:8px;z-index:9999;font-size:13px'; document.body.appendChild(d); setTimeout(function(){ d.remove(); },3500); }
var SO_KEY='eigenes.so.v1';
function soL(n,f,sw,cp,pr){ function a(s){ var o=String(s||'').split(','),r=[],i; for(i=0;i<8;i++) r.push(o[i]===undefined||o[i]===''?null:parseFloat(o[i])); return r; } return {n:n,f:f,sws:a(sw),cp:a(cp),pr:pr||{}}; }
function soM(code,titel,kat,lv,mb,ko){ return {code:code,titel:titel,kat:kat,koord:ko||'',turnus:'',vorauss:'',ziele:'',inhalt:'',nachweis:'',lit:'',cpMB:mb==null?null:mb,lv:lv}; }
var SO_TABS=[['plan','Studienplan'],['jahr','Studienjahr'],['mod','Module'],['pr','Prüfung'],['norm','Normwerte'],['bst','Bausteine'],['chk','Prüfen'],['hilfe','Anleitung']];
var SO_KAT=['Kern','Abschluss','Projekt','Hauptfachergänzung','Instrumental','Theorie','Musikwissenschaft','Wahl','Sonstige'];
var SO_FORM=['E','G','V','S','Ü','P'];
var SO_STATUS=['Entwurf','Team abgestimmt','beschlossen','veröffentlicht'];
function soSave(){ soSpaeter(); }
function soGi(){ for(var i=0;i<SO.d.sg.length;i++) if(SO.d.sg[i].id===SO.sg) return i; return 0; }
function soG(){ return SO.d.sg[soGi()]; }
function soNum(v){ v=String(v==null?'':v).replace(',','.').trim(); if(v==='') return null; var n=parseFloat(v); return isNaN(n)?null:n; }
function soFmt(n){ return (n==null||n==='')?'':String(n).replace('.',','); }
function soR(n){ return Math.round(n*100)/100; }
/* Farbmarken: wer ein Feld geändert hat (T = Thomas rot, A = An Hoon blau), bis die andere Person es abhakt.
   Die Marke liegt am Modul bzw. an der Lehrform (_mk), damit sie beim Verschieben mitwandert. */
function soIch(){ var n=''; try{ n=String(NET.auth().nutzer||'').toLowerCase(); }catch(e){} return n.indexOf('thomas')===0?'T':'A'; }
function soOrt(path){ var p=path.split('.'), o=SO.d, ort=SO.d, ab=0, i; for(i=0;i<p.length-1;i++){ o=o&&o[p[i]]; if(o&&!Array.isArray(o)&&p[i]!=='pr'){ ort=o; ab=i+1; } } return {o:ort,k:p.slice(ab).join('.'),feld:o,name:p[p.length-1]}; }
function soMerke(h,alt,neu){
  var a=alt==null?'':String(alt), n=neu==null?'':String(neu); if(a===n) return;
  var mk=h.o._mk||(h.o._mk={}), m=mk[h.k], ich=soIch();
  if(m&&m.w===ich){ if(n===m.alt) delete mk[h.k]; else m.z=Date.now(); }
  else mk[h.k]={w:ich,alt:a,z:Date.now()};
}
function soSet(path,val){ var p=path.split('.'), h=soOrt(path), o=h.feld, k=h.name; if(!o) return; var alt=o[k]; if(val===''&&p[p.length-2]==='pr') delete o[k]; else o[k]=val; soMerke(h,alt,val); }
function soMarken(){
  var r=document.getElementById('u-so'); if(!r||!SO.d) return; var ich=soIch();
  r.querySelectorAll('[data-sp]').forEach(function(el){
    var p=el.getAttribute('data-sp'), h=soOrt(p), m=h.o&&h.o._mk&&h.o._mk[h.k], x=el.nextElementSibling;
    if(x&&!x.classList.contains('so-ok')) x=null;
    var farbe=m?(m.w==='T'?'#c62828':'#1a56c4'):'';
    el.style.color=farbe; el.style.borderColor=farbe; el.style.background=m?(m.w==='T'?'#fdecea':'#e8f0fd'):'';
    el.title=m?'Geändert von '+(m.w==='T'?'Thomas':'An Hoon')+' am '+new Date(m.z).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})+(m.alt!==''?' · vorher: '+m.alt:' · vorher leer'):'';
    if(m&&m.w!==ich){
      if(!x){ x=document.createElement('button'); x.type='button'; x.className='so-ok'; x.setAttribute('data-ok',p); x.textContent=el.tagName==='TEXTAREA'?'✓ geprüft':'✓'; x.title='Abhaken: Änderung gesehen'; x.style.cssText='font:inherit;font-size:11px;padding:0 5px;margin-left:2px;border:1px solid;border-radius:5px;background:#fff;cursor:pointer;align-self:flex-start'; el.after(x); }
      x.style.color=farbe;
    } else if(x) x.remove();
  });
}
function soSums(g){ var c=[],s=[],i; for(i=0;i<8;i++){ c.push(0); s.push(0); } g.mod.forEach(function(m){ m.lv.forEach(function(l){ for(i=0;i<8;i++){ c[i]+=l.cp[i]||0; s[i]+=l.sws[i]||0; } }); }); var w=g.wahl||{cp:0,sem:[]}, wv=0, pf=0; for(i=0;i<8;i++){ wv+=(w.sem&&w.sem[i])||0; pf+=c[i]; } return {cp:c,sws:s,pflicht:soR(pf),wahl:w.cp||0,wahlSem:w.sem||[],wahlVerteilt:wv}; }
function soModCp(m){ var t=0; m.lv.forEach(function(l){ l.cp.forEach(function(x){ t+=x||0; }); }); return soR(t); }
function soChecks(g){
  var R=[], N=SO.d.norm, S=soSums(g), n=g.sem||8, i, wsoll=(g.wahl&&g.wahl.cp)||0;
  function add(l,t){ R.push({l:l,t:t}); }
  if(g.cp==null) add('warn','Gesamt-Credits (Soll) sind noch nicht festgelegt.');
  else { var ist=soR(S.pflicht+wsoll); add(ist===g.cp?'ok':'err','Gesamtsumme: '+S.pflicht+' Pflicht + '+wsoll+' Wahl = '+ist+' Credits (Soll '+g.cp+')'+(ist===g.cp?'.':', Differenz '+soR(ist-g.cp)+'.')); }
  var wm=0; g.wahl.mod.forEach(function(x){ wm+=x.cp||0; }); if(g.wahl.mod.length&&wm!==wsoll) add('err','Wahlmodule ergeben '+wm+' Credits, der Wahlbereich ist mit '+wsoll+' angesetzt.');
  var vert=S.wahlVerteilt>0, frei=0, bad=0;
  for(i=0;i<n;i++){ var p=soR(S.cp[i]), w=S.wahlSem[i]||0, t=soR(p+(vert?w:0));
    if(vert){ if(t!==N.cpSem){ bad++; add('err',(i+1)+'. Semester: '+t+' Credits (Pflicht '+p+(w?' + Wahl '+w:'')+'), Soll '+N.cpSem+'.'); } }
    else { if(p>N.cpSem){ bad++; add('err',(i+1)+'. Semester: Pflichtteil allein '+p+' Credits, Soll '+N.cpSem+' (Wahl noch nicht verteilt).'); } else if(p<N.cpSem) frei+=N.cpSem-p; } }
  if(!bad) add('ok','Alle '+n+' Semester liegen bei '+N.cpSem+' Credits'+(vert?'.':' oder darunter.'));
  if(!vert&&wsoll) add(frei===wsoll?'ok':'warn','Wahlbereich ('+wsoll+' Credits) ist noch keinem Semester zugeordnet; freie Plätze in Semestern unter '+N.cpSem+': '+soR(frei)+' Credits.');
  if(vert&&S.wahlVerteilt!==wsoll) add('err','Wahl-Verteilung ergibt '+S.wahlVerteilt+' Credits, der Wahlbereich ist mit '+wsoll+' angesetzt.');
  g.mod.forEach(function(m){ var mc=soModCp(m), nm=(m.code||m.titel); if(m.cpMB!=null&&mc!==m.cpMB) add('err','Modul '+nm+': Plan '+mc+' Credits, Modulbeschreibung '+m.cpMB+'.'); });
  g.wahl.mod.forEach(function(x){ if(x.cpMB!=null&&x.cp!==x.cpMB) add('err','Wahlmodul '+x.code+': Plan '+x.cp+' Credits, Modulbeschreibung '+x.cpMB+'.'); });
  if(g.zpSem){ var kern=g.mod.filter(function(m){ return m.kat==='Kern'; }); var zp=kern.some(function(m){ return m.lv.some(function(l){ return l.pr&&l.pr[String(g.zpSem)]==='P'; }); }); add(zp?'ok':'err','Zwischenprüfung: im Kernmodul '+(zp?'ist in':'fehlt in')+' Semester '+g.zpSem+(zp?' eine Prüfung (P) eingetragen.':' eine Prüfung (P); die PO verlangt sie.')); }
  var ab=g.mod.filter(function(m){ return m.kat==='Abschluss'; }); if(ab.length&&!ab.some(function(m){ return m.lv.some(function(l){ return l.pr&&l.pr[String(n)]==='P'; }); })) add('warn','Abschlussmodul: im '+n+'. Semester ist keine Prüfung (P) eingetragen.');
  if(g.pruef.length){ var gw=0; g.pruef.forEach(function(x){ gw+=x.gew||0; }); if(gw!==100) add('err','Gewichtung der Prüfungsteile ergibt '+gw+' %, soll 100 %.'); } else add('warn','Abschlussprüfung: noch keine Prüfungsteile hinterlegt.');
  var unv=[]; g.mod.forEach(function(m){ var f=[]; [['koord','Koordination'],['turnus','Turnus'],['ziele','Ziele'],['inhalt','Inhalt'],['nachweis','Leistungsnachweis']].forEach(function(k){ if(!String(m[k[0]]||'').trim()) f.push(k[1]); }); if(f.length) unv.push((m.code||m.titel)+' ('+f.join(', ')+')'); if(!m.lv.length) add('warn','Modul '+(m.code||m.titel)+': noch keine Lehrformen und Credits eingetragen.'); });
  if(unv.length) add('warn','Modulbeschreibung unvollständig bei '+unv.length+' von '+g.mod.length+' Modulen: '+unv.join('; ')+'.');
  return R;
}
function soBadge(g){ var R=soChecks(g), e=R.filter(function(x){ return x.l==='err'; }).length, w=R.filter(function(x){ return x.l==='warn'; }).length; return '<span class="so-b '+(e?'err':w?'warn':'ok')+'">'+(e?e+' Fehler':'keine Fehler')+(w?', '+w+' Hinweise':'')+'</span>'; }
function soRender(t,g){ var N=SO.d.norm; var m={STUDIENGANG:g.name,SEM:g.sem,CP_GESAMT:g.cp==null?'?':g.cp,WAHL_CP:(g.wahl&&g.wahl.cp)||0,CP_SEM:N.cpSem,H_CP:N.hCp}; return String(t||'').replace(/\{([A-Z_]+)\}/g,function(a,k){ return m[k]!==undefined?m[k]:a; }); }
function soInp(path,v,w,t,rd){ return '<input class="so-i" data-sp="'+path+'" data-t="'+(t||'s')+'"'+(rd?' data-rd="1"':'')+' value="'+esc(t==='n'?soFmt(v):(v==null?'':v))+'" style="width:'+(w||120)+'px">'; }
function soSelH(path,v,opts,rd,leer){ return '<select class="so-i" data-sp="'+path+'" data-t="s"'+(rd?' data-rd="1"':'')+'>'+(leer?'<option value=""></option>':'')+opts.map(function(o){ return '<option'+(o===v?' selected':'')+'>'+esc(o)+'</option>'; }).join('')+'</select>'; }
function soJahre(w,n){ var r=[],a; for(a=0;a<n;a+=2) r.push(soFmt(soR((w[a]||0)+(w[a+1]||0)))); return r.join(' / '); }
function soFoot(g){
  var S=soSums(g), n=g.sem||8, N=SO.d.norm, i, a='', b='', c='', vert=S.wahlVerteilt>0;
  for(i=0;i<n;i++){ var w=S.wahlSem[i]||0, t=soR(S.cp[i]+(vert?w:0)), ok=(t===N.cpSem);
    a+='<td class="so-s">'+soR(S.sws[i])+'</td><td class="so-s">'+soR(S.cp[i])+'</td><td></td>';
    var wc=S.wahl?'so-wahl so-bo so-bu':'';
    b+='<td class="'+wc+'"></td><td class="so-s '+wc+'">'+(S.wahl?soInp('sg.'+soGi()+'.wahl.sem.'+i,w||null,34,'n'):'')+'</td><td class="'+wc+(S.wahl&&i===n-1?' so-br':'')+'"></td>';
    c+='<td></td><td class="so-s '+(ok?'okc':'errc')+'">'+t+'</td><td></td>'; }
  var tot=soR(S.pflicht+S.wahl), okT=(g.cp!=null&&tot===g.cp);
  return '<tr><td colspan="2"><b>Summe Pflicht (SWS · Credits)</b></td>'+a+'</tr><tr><td colspan="2"'+(S.wahl?' class="so-wahl so-bo so-bu so-bl"':'')+'>Wahlbereich ('+S.wahl+' Credits) je Semester'+(S.wahl?'<br><span class="so-s">je Studienjahr: '+soJahre(S.wahlSem,n)+' · <span class="'+(soR(S.wahlVerteilt)===S.wahl?'okc':'errc')+'">verteilt '+soFmt(soR(S.wahlVerteilt))+' von '+soFmt(S.wahl)+'</span></span>':'')+'</td>'+b+'</tr><tr><td colspan="2"><b>Summe Credits je Semester</b></td>'+c+'</tr><tr><td colspan="'+(2+3*n)+'" class="so-s '+(okT?'okc':'errc')+'" style="text-align:left">Gesamt: '+S.pflicht+' Pflicht + '+S.wahl+' Wahl = '+tot+' Credits'+(g.cp!=null?' (Soll '+g.cp+')':'')+'</td></tr>';
}
// Projektmodul, das wahlweise im 1. oder 2. Studienjahr liegt: eine durchgehende Fläche über beide Jahre
function soWahlJahr(g,m){ return m.kat==='Projekt'&&g.sem===4&&[0,2].every(function(a){ return m.lv.some(function(l){ return soImJahr(l,a); }); }); }
function soPlan(g,gi){
  var n=g.sem||8, i, q='#u-so .so-t ', css='<style>#u-so .so-t tfoot td.so-wahl .so-i{background:#fff;border-color:var(--line)}#u-so .so-pin table.so-t{border-collapse:separate;border-spacing:0}'+q+'thead th{background:var(--panel,#fff);opacity:1;color:#555}'+q+'.so-jl{border-left:1px solid #8a93a6}'+q+'.so-jr{border-right:1px solid #8a93a6}'+q+'td.so-blk{background:#d9e6fb}'+q+'td.so-bo{border-top:2px solid #1f3f66}'+q+'td.so-bu{border-bottom:2px solid #1f3f66}'+q+'td.so-bl{border-left:2px solid #1f3f66}'+q+'td.so-br{border-right:2px solid #1f3f66}'+q+'td.so-wahl{background:#dcefd9}'+q+'td.so-wahl .so-i{background:transparent;border-color:transparent}'+q+'td.so-wahl .so-i:hover,'+q+'td.so-wahl .so-i:focus{border-color:var(--line)}</style>', h=css+'<div class="so-scroll so-pin"><table class="so-t"><thead style="position:sticky;top:0;z-index:4"><tr><th rowspan="3" style="text-align:left">Module / Lehrformen</th><th rowspan="3">Art</th>';
  for(i=1;i<=Math.ceil(n/2);i++) h+='<th class="so-jl so-jr" colspan="'+(3*Math.min(2,n-2*(i-1)))+'">'+i+'. Studienjahr</th>'; h+='</tr><tr>';
  for(i=1;i<=n;i++) h+='<th colspan="3"'+(i%2?' class="so-jl"':' class="so-jr"')+'>'+i+'. Sem.</th>'; h+='</tr><tr>';
  for(i=1;i<=n;i++) h+='<th'+(i%2?' class="so-jl"':'')+'>SWS</th><th>Cr</th><th'+(i%2?'':' class="so-jr"')+'>Prüf.</th>'; h+='</tr></thead><tbody>';
  g.mod.forEach(function(m,mi){ var b='sg.'+gi+'.mod.'+mi, wahl=soWahlJahr(g,m);
    h+='<tr class="so-mh"><td colspan="'+(2+3*n)+'">'+soInp(b+'.code',m.code,92)+' '+soInp(b+'.titel',m.titel,230)+' '+soSelH(b+'.kat',m.kat,SO_KAT)+' <span class="so-s">Plan: <b class="so-msum" data-mi="'+mi+'">'+soModCp(m)+'</b> Cr'+(wahl?' · wahlweise im 1. oder 2. Studienjahr':'')+'</span> <button class="btn so-sm" type="button" data-sa="addlv" data-mi="'+mi+'">+ Lehrform</button> <button class="btn so-sm" type="button" data-sa="mup" data-mi="'+mi+'" title="nach oben">↑</button><button class="btn so-sm" type="button" data-sa="mdn" data-mi="'+mi+'" title="nach unten">↓</button><button class="btn so-sm" type="button" data-sa="delmod" data-mi="'+mi+'" title="Modul löschen">×</button></td></tr>';
    m.lv.forEach(function(l,li){ var p=b+'.lv.'+li; h+='<tr><td>'+soInp(p+'.n',l.n,230)+'</td><td>'+soSelH(p+'.f',l.f,SO_FORM)+' <button class="btn so-sm" type="button" data-sa="dellv" data-mi="'+mi+'" data-li="'+li+'" title="Lehrform löschen">×</button> <button class="btn so-sm" type="button" data-sa="lvup" data-mi="'+mi+'" data-li="'+li+'" title="Fach nach oben">↑</button><button class="btn so-sm" type="button" data-sa="lvdn" data-mi="'+mi+'" data-li="'+li+'" title="Fach nach unten">↓</button></td>';
      for(var s=0;s<n;s++){
        // Rahmen um den Lehrblock: alle Zeilen des Moduls in einem Studienjahr, in dem es etwas enthält
        var a=s-s%2, an=m.lv.some(function(x){ return soImJahr(x,a); }), c=an?'so-blk'+(li===0?' so-bo':'')+(li===m.lv.length-1?' so-bu':''):'';
        var links=s%2===0?' so-jl'+(an?' so-bl':''):'', rechts=s%2===1?' so-jr'+(an?' so-br':''):'';
        if(wahl){ c='so-wahl'+(li===0?' so-bo':'')+(li===m.lv.length-1?' so-bu':''); links=s===0?' so-jl so-bl':''; rechts=s===n-1?' so-jr so-br':''; }
        h+='<td class="'+c+links+'">'+soInp(p+'.sws.'+s,l.sws[s],34,'n')+'</td><td class="'+c+'">'+soInp(p+'.cp.'+s,l.cp[s],34,'n')+'</td><td class="'+c+rechts+'">'+soSelH(p+'.pr.'+(s+1),(l.pr||{})[String(s+1)]||'',['S','P'],false,true)+'</td>';
      } h+='</tr>'; });
  });
  h+='</tbody><tfoot id="so-foot">'+soFoot(g)+'</tfoot></table></div><div style="margin-top:8px"><button class="btn" type="button" data-sa="addmod">+ Modul</button></div><div class="muted" style="margin-top:8px;font-size:12px">E = Einzelunterricht, G = Gruppenunterricht, V = Vorlesung, S = Seminar, Ü = Übung, P = Praxis · SWS = Semesterwochenstunden · Cr = Credits (1 Cr = '+SO.d.norm.hCp+' h) · Prüf.: S = definierte Studienleistung, P = Prüfung vor Kommission. Mehrere Lehrformen eines Moduls teilen sich die Credits: sie werden einmal bei der führenden Lehrform eingetragen (z. B. Hauptfach E), die Gruppenform bleibt ohne Credits.</div>';
  return h;
}
function soKarte(m,mi,gi,offen){
  var b='sg.'+gi+'.mod.'+mi, f=function(k,l,rows){ return '<label class="so-f">'+l+'<textarea class="so-i" rows="'+(rows||2)+'" data-sp="'+b+'.'+k+'" data-t="s" style="width:100%">'+esc(m[k]||'')+'</textarea></label>'; };
  return '<details class="so-card"'+(offen?' open':'')+'><summary><b>'+esc(m.code||'(ohne Code)')+'</b> · '+esc(m.titel)+' <span class="so-s">· Plan '+soModCp(m)+' Cr'+(m.cpMB!=null?' · Modulbeschreibung '+m.cpMB+' Cr':'')+'</span></summary><div class="so-grid">'
    +'<label class="so-f">Koordination (Person)'+soInp(b+'.koord',m.koord,200)+'</label><label class="so-f">Turnus'+soInp(b+'.turnus',m.turnus,160)+'</label><label class="so-f">Credits laut Modulbeschreibung'+soInp(b+'.cpMB',m.cpMB,80,'n')+'</label><label class="so-f">Voraussetzungen'+soInp(b+'.vorauss',m.vorauss,220)+'</label></div>'
    +f('ziele','Qualifikationsziele',3)+f('inhalt','Inhalte',3)+f('nachweis','Leistungsnachweis / Prüfungsform',2)+f('lit','Literatur',2)+'</details>';
}
/* Studienjahr: Creditrechnung und Modulbeschreibungen eines Jahres auf einer Seite */
function soImJahr(l,a){ return [a,a+1].some(function(i){ return l.sws[i]!=null||l.cp[i]!=null||(l.pr||{})[String(i+1)]; }); }
function soJahrCp(m,a){ var t=0; m.lv.forEach(function(l){ t+=(l.cp[a]||0)+(l.cp[a+1]||0); }); return soR(t); }
function soJahrFoot(g,a){
  var S=soSums(g), N=SO.d.norm, vert=S.wahlVerteilt>0, x='', y='', z='', j=0;
  [a,a+1].forEach(function(i){ var w=S.wahlSem[i]||0, t=soR(S.cp[i]+(vert?w:0)); j+=t;
    x+='<td class="so-s">'+soR(S.sws[i])+'</td><td class="so-s">'+soR(S.cp[i])+'</td><td></td>';
    y+='<td></td><td class="so-s">'+(w||'')+'</td><td></td>';
    z+='<td></td><td class="so-s '+(t===N.cpSem?'okc':'errc')+'">'+t+'</td><td></td>'; });
  return '<tr><td colspan="2"><b>Summe Pflicht (SWS · Credits)</b></td>'+x+'</tr><tr><td colspan="2">Wahlbereich je Semester</td>'+y+'</tr><tr><td colspan="2"><b>Summe Credits je Semester</b></td>'+z+'</tr><tr><td colspan="8" class="so-s" style="text-align:left">Studienjahr: <b>'+soR(j)+'</b> Credits (Soll '+(2*N.cpSem)+')'+(vert?'':', Wahlbereich noch nicht auf Semester verteilt')+'</td></tr>';
}
function soJahr(g,gi){
  var J=Math.ceil((g.sem||8)/2), i, h='';
  if(!(SO.jahr>=1&&SO.jahr<=J)) SO.jahr=1;
  var a=2*(SO.jahr-1), liste=[];
  g.mod.forEach(function(m,mi){ if(m.lv.some(function(l){ return soImJahr(l,a); })) liste.push([m,mi]); });
  h+='<div class="chips" style="margin:0 0 10px">'; for(i=1;i<=J;i++) h+='<button class="chip" type="button" data-jahr="'+i+'" aria-pressed="'+(SO.jahr===i)+'">'+i+'. Studienjahr</button>'; h+='</div>';
  if(!liste.length) return h+'<div class="muted">Für dieses Studienjahr sind noch keine Module eingetragen.</div>';
  // je Modul erst die Stunden, direkt darunter die Beschreibung; feste Spaltenbreiten, damit alle Blöcke fluchten
  var kopf='<div class="so-scroll"><table class="so-t" style="table-layout:fixed;min-width:640px"><colgroup><col style="width:34%"><col style="width:6%">'+new Array(7).join('<col style="width:10%">')+'</colgroup><thead><tr><th rowspan="2" style="text-align:left">Module / Lehrformen</th><th rowspan="2">Art</th><th colspan="3">'+(a+1)+'. Sem.</th><th colspan="3">'+(a+2)+'. Sem.</th></tr><tr><th>SWS</th><th>Cr</th><th>Prüf.</th><th>SWS</th><th>Cr</th><th>Prüf.</th></tr></thead>';
  liste.forEach(function(x){ var m=x[0], mi=x[1];
    h+='<div style="margin:0 0 22px">'+kopf+'<tbody><tr class="so-mh"><td colspan="8"><b>'+esc(m.code||'(ohne Code)')+'</b> · '+esc(m.titel)+' <span class="so-s">· in diesem Jahr <b class="so-jsum" data-mi="'+mi+'">'+soJahrCp(m,a)+'</b> Cr, gesamt <b class="so-msum" data-mi="'+mi+'">'+soModCp(m)+'</b> Cr</span></td></tr>';
    m.lv.forEach(function(l,li){ if(!soImJahr(l,a)) return; var p='sg.'+gi+'.mod.'+mi+'.lv.'+li; h+='<tr><td style="text-align:left;white-space:normal">'+esc(l.n)+'</td><td>'+esc(l.f)+'</td>';
      [a,a+1].forEach(function(s){ h+='<td>'+soInp(p+'.sws.'+s,l.sws[s],40,'n')+'</td><td>'+soInp(p+'.cp.'+s,l.cp[s],40,'n')+'</td><td>'+soSelH(p+'.pr.'+(s+1),(l.pr||{})[String(s+1)]||'',['S','P'],false,true)+'</td>'; }); h+='</tr>'; });
    h+='</tbody></table></div><div style="margin-top:6px">'+soKarte(m,mi,gi,true)+'</div></div>';
  });
  return h+'<h3 style="margin:18px 0 8px;font-size:15px">Summe Studienjahr</h3>'+kopf+'<tfoot id="so-jfoot" data-a="'+a+'">'+soJahrFoot(g,a)+'</tfoot></table></div>';
}
function soMods(g,gi){
  return g.mod.map(function(m,mi){ return soKarte(m,mi,gi,false); }).join('')||'<div class="muted">Noch keine Module.</div>';



}
/* Export: Modulbeschreibungen und Studienplan als Word (HTML-.doc) oder PDF (Druckdialog) */
var SO_WOCHEN=17.5;
function soTx(s){ return esc(s||'').replace(/\n/g,'<br>'); }
function soDokument(g){
  var N=SO.d.norm, n=g.sem||8, d=new Date(), MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  var stand=d.getDate()+'. '+MON[d.getMonth()]+' '+d.getFullYear();
  function sum(a){ var t=0,i; for(i=0;i<n;i++) t+=(a||[])[i]||0; return soR(t); }
  function sems(m){ var r=[],i; for(i=0;i<n;i++) if(m.lv.some(function(l){ return l.sws[i]!=null||l.cp[i]!=null||(l.pr||{})[String(i+1)]; })) r.push(i+1); return r; }
  function zeile(k,v){ return '<tr><td class="k">'+k+'</td><td colspan="5">'+v+'</td></tr>'; }
  var h='<h1>Modulbeschreibungen '+esc(g.name)+'</h1><p>Hochschule für Musik und Theater Hamburg<br>'+esc(soStatusText(g))+' · Stand '+stand+'</p>';
  h+='<h2>Inhalt</h2><p>'+g.mod.map(function(m,i){ return (i+1)+'. '+esc(m.titel)+(m.code?' ('+esc(m.code)+')':''); }).join('<br>')+'</p>';
  h+='<p>Prüfungen: Es wird unterschieden zwischen Prüfungen und Studienleistungen. Prüfungen werden von einer Kommission abgenommen. Sie können einmal wiederholt werden und werden in der Regel am Ende eines Moduls durchgeführt. Studienleistungen werden von der Dozentin / dem Dozenten abgenommen. Sie können im Verlauf eines Moduls erbracht werden. Es handelt sich bei Studienleistungen z.B. um Referate, Hausarbeiten, Präsentationen, Klausuren, Tests verschiedener Art. Ihre Wiederholbarkeit ist nicht begrenzt. Beide Prüfungsarten werden in der Regel mit bestanden/nicht bestanden bewertet. Die Prüfungsleistungen in den Abschlussmodulen werden jedoch differenziert bewertet.</p>';
  h+='<h2 class="neu">Studienplan</h2><table class="plan"><tr><th rowspan="2">Module / Lehrformen</th><th rowspan="2">Art</th>';
  var i; for(i=1;i<=n;i++) h+='<th colspan="3">'+i+'. Sem.</th>'; h+='</tr><tr>'; for(i=1;i<=n;i++) h+='<th>SWS</th><th>Cr</th><th>Pr.</th>'; h+='</tr>';
  g.mod.forEach(function(m){ h+='<tr><td colspan="'+(2+3*n)+'" class="k">'+esc(m.code?m.code+' · ':'')+esc(m.titel)+' ('+soModCp(m)+' Cr)</td></tr>';
    m.lv.forEach(function(l){ if(!sum(l.sws)&&!sum(l.cp)) return; h+='<tr><td>'+esc(l.n)+'</td><td>'+esc(l.f)+'</td>'; for(var s=0;s<n;s++) h+='<td>'+soFmt(l.sws[s])+'</td><td>'+soFmt(l.cp[s])+'</td><td>'+esc((l.pr||{})[String(s+1)]||'')+'</td>'; h+='</tr>'; }); });
  var S=soSums(g); h+='<tr><td class="k" colspan="2">Summe Pflicht (SWS · Credits)</td>'; for(i=0;i<n;i++) h+='<td>'+soFmt(soR(S.sws[i]))+'</td><td>'+soFmt(soR(S.cp[i]))+'</td><td></td>'; h+='</tr></table>';
  h+='<p>Pflicht '+soFmt(S.pflicht)+' Credits, Wahlbereich '+soFmt(S.wahl)+' Credits, gesamt '+soFmt(soR(S.pflicht+S.wahl))+(g.cp!=null?' (Soll '+g.cp+')':'')+'.</p>';
  g.mod.forEach(function(m,mi){
    var sm=sems(m), lv=m.lv.filter(function(l){ return sum(l.sws)||sum(l.cp); });
    h+='<h2'+(mi===0?' class="neu"':'')+'>'+(mi+1)+'. '+esc(m.titel)+'</h2><table class="mb">';
    h+=zeile('Modulbezeichnung / -code',esc(m.titel)+' '+esc(m.code));
    h+=zeile('ECTS-Punkte',soFmt(soModCp(m)));
    h+=zeile('Studiensemester',sm.length?sm.map(function(x){ return x+'.'; }).join(' und ')+' Semester':'');
    h+=zeile('Dauer / Art des Moduls',(sm.length?sm.length+' Semester / ':'')+(m.kat==='Wahl'?'Wahlmodul':'Pflichtmodul'));
    h+=zeile('Häufigkeit des Angebots',soTx(m.turnus));
    h+='<tr><td class="k">Lehrveranstaltungen (Art)</td><td class="k">Name</td><td class="k">Prüfungen</td><td class="k">Präsenzzeit</td><td class="k">Vor-/Nachbereitung</td><td class="k">Credits</td></tr>';
    lv.forEach(function(l,li){ var pz=soR(sum(l.sws)*SO_WOCHEN), cp=sum(l.cp), pr=l.pr||{}, p=Object.keys(pr).map(function(k){ return pr[k]; });
      var art=p.indexOf('P')>=0?'Prüfung':p.indexOf('S')>=0?'Studienleistung':'';
      h+='<tr><td></td><td>'+(li+1)+'. '+esc(l.n)+' ('+esc(l.f)+')</td><td>'+art+'</td><td>'+soFmt(pz)+'</td><td>'+(cp?soFmt(Math.max(0,soR(cp*N.hCp-pz))):'')+'</td><td>'+soFmt(cp)+'</td></tr>'; });
    h+=zeile('Inhalte',soTx(m.inhalt))+zeile('Qualifikationsziele',soTx(m.ziele))+zeile('Leistungsnachweis',soTx(m.nachweis))+zeile('Teilnahmevoraussetzungen',soTx(m.vorauss))+zeile('Koordination',soTx(m.koord))+zeile('Empfohlene Basisliteratur',soTx(m.lit));
    h+='</table>';
  });
  if(g.wahl&&g.wahl.cp) h+='<p>Zusätzlich zu den Pflichtmodulen muss in jedem Jahr ein Wahlmodul belegt werden. Die Art bzw. Zahl der darin zu belegenden Lehrveranstaltungen wird bestimmt durch die Anzahl der Credits, die nach Abzug der Credits für Pflichtmodule an '+(2*N.cpSem)+' je Jahr fehlen. Die dem Wahlkatalog zugeordneten Veranstaltungen sowie deren Teilnahmevoraussetzungen werden mit jedem Vorlesungsverzeichnis festgelegt.</p>';
  return '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Modulbeschreibungen '+esc(g.name)+'</title><style>@page WordSection1{size:841.9pt 595.3pt;mso-page-orientation:landscape;margin:42pt}div.WordSection1{page:WordSection1}@page{size:A4 landscape;margin:15mm}body{font-family:Arial,sans-serif;font-size:10pt}h1{font-size:16pt}h2{font-size:12pt}h2.neu{page-break-before:always}table{border-collapse:collapse;width:100%;margin-bottom:12pt}td,th{border:1px solid #000;padding:2pt 4pt;vertical-align:top;text-align:left}table.plan{font-size:7pt}table.plan td,table.plan th{padding:1pt 2pt}.k{font-weight:bold;background:#eee}tr{page-break-inside:avoid}</style></head><body><div class="WordSection1">'+h+'</div></body></html>';
}
/* Excel: Studienplan des Studiengangs als echte .xlsx (mit Summenformeln), ohne Fremdbibliothek */
function soZip(files){
  var enc=new TextEncoder(), T=[], i, k, c; for(i=0;i<256;i++){ c=i; for(k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; T.push(c>>>0); }
  function crc(b){ var c=0xFFFFFFFF,i; for(i=0;i<b.length;i++) c=T[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
  function le(a){ var o=[]; a.forEach(function(x){ for(var i=0;i<x[1];i++) o.push((x[0]>>>(8*i))&255); }); return new Uint8Array(o); }
  var teile=[], dir=[], off=0, dl=0;
  files.forEach(function(f){ var n=enc.encode(f[0]), d=enc.encode(f[1]), cr=crc(d);
    var lok=le([[0x04034b50,4],[20,2],[0x800,2],[0,2],[0,2],[0x21,2],[cr,4],[d.length,4],[d.length,4],[n.length,2],[0,2]]);
    var z=le([[0x02014b50,4],[20,2],[20,2],[0x800,2],[0,2],[0,2],[0x21,2],[cr,4],[d.length,4],[d.length,4],[n.length,2],[0,2],[0,2],[0,2],[0,2],[0,4],[off,4]]);
    teile.push(lok,n,d); dir.push(z,n); off+=lok.length+n.length+d.length; dl+=z.length+n.length; });
  var ende=le([[0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[dl,4],[off,4],[0,2]]);
  return new Blob(teile.concat(dir,[ende]),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function soXlsx(g){
  var n=g.sem||8, W=2+3*n, S=soSums(g), zeilen=[], merges=[], xfs=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'], borders=['<border><left/><right/><top/><bottom/><diagonal/></border>'], xmap={}, bmap={};
  function x(t){ return String(t==null?'':t).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function col(i){ var s=''; i++; while(i){ i--; s=String.fromCharCode(65+i%26)+s; i=Math.floor(i/26); } return s; }
  // Stil: o = {f:Schrift, fill:Füllung, l,r,t,b: kräftiger Rand, li: links ausgerichtet}
  function stil(o){ var bk=['l','r','t','b'].map(function(k){ return o[k]?1:0; }).join('');
    if(bmap[bk]==null){ var tags=['left','right','top','bottom'], xml='<border>'+tags.map(function(t,i){ return bk[i]==='1'?'<'+t+' style="medium"><color rgb="FF1F3F66"/></'+t+'>':'<'+t+' style="thin"><color rgb="FFB8BFCC"/></'+t+'>'; }).join('')+'<diagonal/></border>'; bmap[bk]=borders.length; borders.push(xml); }
    var key=[o.f||0,o.fill||0,bk,o.li?1:0].join('|');
    if(xmap[key]==null){ xmap[key]=xfs.length; xfs.push('<xf numFmtId="0" fontId="'+(o.f||0)+'" fillId="'+(o.fill||0)+'" borderId="'+bmap[bk]+'" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="'+(o.li?'left':'center')+'" vertical="center"/></xf>'); }
    return xmap[key]; }
  function zelle(r,c,v,o){ var ref=col(c)+(r+1), a=' r="'+ref+'" s="'+stil(o||{})+'"';
    if(v&&v.f) return '<c'+a+'><f>'+v.f+'</f><v>'+v.v+'</v></c>';
    if(typeof v==='number') return '<c'+a+'><v>'+v+'</v></c>';
    if(v==null||v==='') return '<c'+a+'/>';
    return '<c'+a+' t="inlineStr"><is><t xml:space="preserve">'+x(v)+'</t></is></c>'; }
  function zeile(werte,stile){ var r=zeilen.length, h=''; for(var c=0;c<W;c++) h+=zelle(r,c,werte[c],typeof stile==='function'?stile(c):stile); zeilen.push('<row r="'+(r+1)+'">'+h+'</row>'); return r+1; }
  function merge(r,c1,r2,c2){ merges.push(col(c1)+r+':'+col(c2)+r2); }
  var kopf=function(){ return {f:1,fill:2}; }, i, s, a;
  zeilen.push('<row r="1">'+zelle(0,0,'Studienplan '+g.name+' · '+soStatusText(g)+' · Stand '+new Date().toLocaleDateString('de-DE'),{f:2,li:1}).replace(/ s="\d+"/,' s="'+stil({f:2,li:1})+'"')+'</row>');
  var h1=['Module / Lehrformen','Art'], h2=[], h3=[];
  for(s=0;s<n;s++){ a=2+3*s; if(s%2===0) h1[a]=(s/2+1)+'. Studienjahr'; h2[a]=(s+1)+'. Sem.'; h3[a]='SWS'; h3[a+1]='Cr'; h3[a+2]='Prüf.'; }
  zeile(h1,kopf); zeile(h2,kopf); zeile(h3,kopf); merge(2,0,4,0); merge(2,1,4,1);
  for(s=0;s<n;s++){ a=2+3*s; merge(3,a,3,a+2); if(s%2===0) merge(2,a,2,a+3*Math.min(2,n-s)-1); }
  var erste=zeilen.length+1;
  g.mod.forEach(function(m){ var wahl=soWahlJahr(g,m), r=zeile([(m.code?m.code+' · ':'')+m.titel+' ('+soModCp(m)+' Cr'+(wahl?', wahlweise im 1. oder 2. Studienjahr':'')+')'],{f:1,fill:3,li:1}); merge(r,0,r,W-1);
    m.lv.forEach(function(l,li){ var w=[l.n,l.f]; for(var s=0;s<n;s++){ w[2+3*s]=l.sws[s]; w[3+3*s]=l.cp[s]; w[4+3*s]=(l.pr||{})[String(s+1)]||''; }
      zeile(w,function(c){ if(c<2) return {li:c===0}; if(wahl) return {fill:5,t:li===0,b:li===m.lv.length-1,l:c===2,r:c===W-1}; var s=Math.floor((c-2)/3), k=(c-2)%3, j=s-s%2; if(!m.lv.some(function(q){ return soImJahr(q,j); })) return {}; return {fill:4,t:li===0,b:li===m.lv.length-1,l:s%2===0&&k===0,r:s%2===1&&k===2}; }); }); });
  var letzte=Math.max(erste,zeilen.length), r=zeilen.length+1;
  function summe(c,v){ return {f:'SUM('+col(c)+erste+':'+col(c)+letzte+')',v:soR(v)}; }
  var p=['Summe Pflicht (SWS · Credits)'], wz=['Wahlbereich je Semester'], t=['Summe Credits je Semester'], crs=[];
  for(s=0;s<n;s++){ a=2+3*s; p[a]=summe(a,S.sws[s]); p[a+1]=summe(a+1,S.cp[s]); wz[a+1]=S.wahlSem[s]||''; t[a+1]={f:'SUM('+col(a+1)+r+':'+col(a+1)+(r+1)+')',v:soR(S.cp[s]+(S.wahlSem[s]||0))}; crs.push(col(a+1)+r); }
  var fett=function(c){ return {f:1,fill:2,li:c===0}; };
  zeile(p,fett); zeile(wz,function(c){ return {li:c===0}; }); zeile(t,fett); for(i=r;i<r+3;i++) merge(i,0,i,1);
  var g1=zeile(['Gesamt Credits (Pflicht + '+S.wahl+' Wahl)'+(g.cp!=null?', Soll '+g.cp:''),null,{f:crs.join('+')+'+'+S.wahl,v:soR(S.pflicht+S.wahl)}],fett); merge(g1,0,g1,1);
  zeile(['E = Einzel, G = Gruppe, V = Vorlesung, S = Seminar, Ü = Übung, P = Praxis · Prüf.: S = Studienleistung, P = Prüfung · 1 SWS = 60 Minuten pro Woche'],{li:1}); merge(zeilen.length,0,zeilen.length,W-1);
  var NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', R='http://schemas.openxmlformats.org/officeDocument/2006/relationships', CT='application/vnd.openxmlformats-officedocument.spreadsheetml.', X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  var cols='<cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="2" width="6" customWidth="1"/><col min="3" max="'+W+'" width="6" customWidth="1"/></cols>';
  var sheet=X+'<worksheet '+NS+'><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane xSplit="2" ySplit="4" topLeftCell="C5" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>'+cols+'<sheetData>'+zeilen.join('')+'</sheetData><mergeCells count="'+merges.length+'">'+merges.map(function(m){ return '<mergeCell ref="'+m+'"/>'; }).join('')+'</mergeCells><pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>';
  var solid=function(c){ return '<fill><patternFill patternType="solid"><fgColor rgb="'+c+'"/></patternFill></fill>'; };
  var styles=X+'<styleSheet '+NS+'><fonts count="3"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font><font><b/><sz val="13"/><name val="Arial"/></font></fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+solid('FFEDEFF3')+solid('FFE8F0FA')+solid('FFD9E6FB')+solid('FFDCEFD9')+'</fills><borders count="'+borders.length+'">'+borders.join('')+'</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+xfs.length+'">'+xfs.join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  return soZip([
    ['[Content_Types].xml',X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+CT+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+CT+'worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="'+CT+'styles+xml"/></Types>'],
    ['_rels/.rels',X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml',X+'<workbook '+NS+' xmlns:r="'+R+'"><sheets><sheet name="Studienplan" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">Studienplan!$2:$4</definedName></definedNames><calcPr fullCalcOnLoad="1"/></workbook>'],
    ['xl/_rels/workbook.xml.rels',X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+R+'/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml',styles],
    ['xl/worksheets/sheet1.xml',sheet]]);
}
function soExport(art){
  var g=soG();
  if(art==='xlsx'){ var xu=URL.createObjectURL(soXlsx(g)), xl=document.createElement('a'); xl.href=xu; xl.download='Studienplan '+g.name+'.xlsx'; document.body.appendChild(xl); xl.click(); xl.remove(); setTimeout(function(){ URL.revokeObjectURL(xu); },2000); return; }
  var html=soDokument(g);
  if(art==='word'){ var u=URL.createObjectURL(new Blob(['\ufeff',html],{type:'application/msword'})), l=document.createElement('a'); l.href=u; l.download='Modulbeschreibungen '+g.name+'.doc'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u); },2000); return; }
  var f=document.createElement('iframe'); f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  setTimeout(function(){ f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function(){ f.remove(); },60000); },300);
}
function soPruef(g,gi){
  var h='<table class="so-t"><thead><tr><th style="text-align:left">Prüfungsteil der Abschlussprüfung</th><th style="text-align:left">Umfang</th><th>Gewicht %</th><th></th></tr></thead><tbody>';
  g.pruef.forEach(function(x,i){ var p='sg.'+gi+'.pruef.'+i; h+='<tr><td>'+soInp(p+'.n',x.n,200)+'</td><td>'+soInp(p+'.umfang',x.umfang,340)+'</td><td>'+soInp(p+'.gew',x.gew,50,'n')+'</td><td><button class="btn so-sm" type="button" data-sa="delpr" data-i="'+i+'">×</button></td></tr>'; });
  h+='</tbody></table><div style="margin:8px 0"><button class="btn" type="button" data-sa="addpr">+ Prüfungsteil</button></div>';
  h+='<div class="so-grid"><label class="so-f">Zwischenprüfung nach Semester (leer = keine)'+soInp('sg.'+gi+'.zpSem',g.zpSem,60,'n')+'</label></div><label class="so-f">Aufnahmeprüfung (Inhalte, Umfang, Bewertung)<textarea class="so-i" rows="4" data-sp="sg.'+gi+'.aufn" data-t="s" style="width:100%">'+esc(g.aufn||'')+'</textarea></label>';
  return h;
}
function soNorm(g,gi){
  var b='sg.'+gi, h='<div class="so-card" style="padding:10px"><b>Gilt für alle Studiengänge</b><div class="so-grid"><label class="so-f">Credits je Semester (Soll)'+soInp('norm.cpSem',SO.d.norm.cpSem,60,'n',true)+'</label><label class="so-f">Arbeitsstunden je Credit'+soInp('norm.hCp',SO.d.norm.hCp,60,'n',true)+'</label></div></div>';
  h+='<div class="so-card" style="padding:10px;margin-top:10px"><b>'+esc(g.name)+'</b><div class="so-grid">'
   +'<label class="so-f">Bezeichnung'+soInp(b+'.name',g.name,260,'s',true)+'</label><label class="so-f">Regelstudienzeit (Semester, max. 8)'+soInp(b+'.sem',g.sem,60,'n',true)+'</label><label class="so-f">Credits gesamt (Soll)'+soInp(b+'.cp',g.cp,70,'n',true)+'</label>'
   +'<label class="so-f">Status'+soSelH(b+'.status',g.status,SO_STATUS,true)+'</label><label class="so-f">Fassung'+soInp(b+'.fassung',g.fassung,280)+'</label><label class="so-f">Gremium'+soInp(b+'.gremium',g.gremium,160)+'</label><label class="so-f">Beschlossen am'+soInp(b+'.datum',g.datum,110)+'</label><label class="so-f">Quelle der Daten'+soInp(b+'.quelle',g.quelle,340)+'</label></div>'
   +'<div style="margin-top:8px"><b>Wahlbereich</b><div class="so-grid"><label class="so-f">Wahl-Credits gesamt'+soInp(b+'.wahl.cp',g.wahl.cp,70,'n')+'</label>';
  for(var i=0;i<(g.sem||8);i++) h+='<label class="so-f">Wahl im '+(i+1)+'. Sem.'+soInp(b+'.wahl.sem.'+i,g.wahl.sem[i],56,'n')+'</label>';
  h+='</div><div class="muted" style="font-size:12px">Die Verteilung auf Semester kann leer bleiben, solange sie nicht festgelegt ist.</div>'
   +'<table class="so-t" style="margin-top:6px"><thead><tr><th style="text-align:left">Code</th><th style="text-align:left">Wahlmodul</th><th>Credits (Plan)</th><th>Credits (Modulbeschr.)</th><th></th></tr></thead><tbody>';
  g.wahl.mod.forEach(function(x,i){ var p=b+'.wahl.mod.'+i; h+='<tr><td>'+soInp(p+'.code',x.code,90)+'</td><td>'+soInp(p+'.titel',x.titel,260)+'</td><td>'+soInp(p+'.cp',x.cp,56,'n')+'</td><td>'+soInp(p+'.cpMB',x.cpMB,56,'n')+'</td><td><button class="btn so-sm" type="button" data-sa="delwm" data-i="'+i+'">×</button></td></tr>'; });
  return h+'</tbody></table><div style="margin-top:6px"><button class="btn" type="button" data-sa="addwm">+ Wahlmodul</button></div></div></div>';
}
function soBst(g){
  var h=(SO.d.bausteine||[]).map(function(x,i){ var p='bausteine.'+i; return '<div class="so-card" style="padding:10px;margin-bottom:8px">'+soInp(p+'.titel',x.titel,360)+' <button class="btn so-sm" type="button" data-sa="delbst" data-i="'+i+'">×</button><textarea class="so-i" rows="3" data-sp="'+p+'.text" data-t="s" style="width:100%;margin-top:6px">'+esc(x.text||'')+'</textarea><div class="so-s" style="margin-top:4px">Vorschau für '+esc(g.name)+': <span class="so-prev" data-i="'+i+'">'+esc(soRender(x.text,g))+'</span></div></div>'; }).join('');
  return '<div class="muted" style="margin-bottom:8px;font-size:12.5px">Absätze, die in mehreren Studiengängen gleich lauten, stehen hier einmal. Platzhalter: {STUDIENGANG} {SEM} {CP_GESAMT} {WAHL_CP} {CP_SEM} {H_CP}. Die Prüfungsordnung wird später aus diesen Bausteinen und den Daten der anderen Reiter zusammengesetzt.</div>'+h+'<button class="btn" type="button" data-sa="addbst">+ Baustein</button>';
}
function soChk(g){ var R=soChecks(g), ic={ok:'✓',warn:'!',err:'✗'}; return '<div style="margin-bottom:8px">'+soBadge(g)+'</div>'+R.map(function(x){ return '<div class="so-ck '+x.l+'"><b>'+ic[x.l]+'</b> '+esc(x.t)+'</div>'; }).join(''); }
function soHilfe(){ return '<div class="so-hilfe" style="max-width:760px;font-size:14px;line-height:1.55"><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>1. Worum geht es?</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px">Hier entsteht die Neufassung von Studienplan und Modulbeschreibungen für Bachelor, Master und Konzertexamen. Alle mit Zugang arbeiten an <b>demselben Stand</b>, egal ob in Eigenes oder auf der Unterrichtsseite.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>2. Speichern und gemeinsames Arbeiten</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px">Es gibt keinen Speicherknopf. Zwei Sekunden nach einer Änderung wird gespeichert; oben steht dann <b>Gespeichert ✓</b>. Die Seite erst danach schließen.</li><li style="margin-bottom:3px">Änderungen der anderen Person erscheinen nach spätestens 30 Sekunden.</li><li style="margin-bottom:3px">Bitte <b>nicht gleichzeitig</b> arbeiten: Gespeichert wird immer das ganze Dokument. Erscheint ein roter Hinweis, die eigene letzte Änderung bei Bedarf kopieren, „neu laden“ anklicken und erneut eintragen.</li><li style="margin-bottom:3px">Vor größeren Umbauten oben rechts auf <b>Sicherung</b> klicken: Das lädt den ganzen Stand als Datei herunter.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>3. Zuerst wählen: Studiengang, dann Reiter</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px">Oben Bachelor, Master oder Konzertexamen wählen. Die rote oder gelbe Marke daneben zeigt Fehler und Hinweise.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>4. Studienplan: die Credit-Tabelle</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px">Jede blaue Zeile ist ein <b>Modul</b> (Kürzel, Titel, Kategorie), darunter stehen seine <b>Lehrformen</b>.</li><li style="margin-bottom:3px">Art: E = Einzel, G = Gruppe, V = Vorlesung, S = Seminar, Ü = Übung, P = Praxis.</li><li style="margin-bottom:3px">Je Semester: <b>SWS</b> = Stunden pro Woche, <b>Cr</b> = Credits, <b>Prüf.</b> = S (Studienleistung) oder P (Prüfung vor Kommission). Kommazahlen sind möglich (1,5).</li><li style="margin-bottom:3px">Credits eines Moduls mit mehreren Lehrformen nur <b>einmal</b> eintragen, sonst zählen sie doppelt.</li><li style="margin-bottom:3px">„+ Lehrform“ ergänzt eine Zeile, „+ Modul“ ein Modul, die Pfeile ändern die Reihenfolge, × löscht (ohne Rückgängig).</li><li style="margin-bottom:3px">Unten die Summen: Jedes Semester soll 30 Credits ergeben, Pflicht und Wahlbereich zusammen.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>5. Studienjahr und Module: die Texte</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px"><b>Studienjahr</b> zeigt je Modul die Stunden beider Semester und direkt darunter die Modulbeschreibung; die Summen stehen am Ende.</li><li style="margin-bottom:3px"><b>Module</b>: Modul aufklappen und Koordination, Turnus, Voraussetzungen, Qualifikationsziele, Inhalte, Leistungsnachweis und Literatur ausfüllen.</li><li style="margin-bottom:3px">Keine Personennamen: immer „Professur“ schreiben.</li><li style="margin-bottom:3px">„Credits laut Modulbeschreibung“ muss zum Studienplan passen.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>6. Prüfung, Normwerte, Bausteine</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px"><b>Prüfung</b>: Teile der Abschlussprüfung mit Umfang und Gewicht (zusammen 100 %), Zwischenprüfung, Aufnahmeprüfung.</li><li style="margin-bottom:3px"><b>Normwerte</b>: Semesterzahl, Soll-Credits, Status, Fassung und Wahlbereich samt Verteilung auf die Semester.</li><li style="margin-bottom:3px"><b>Bausteine</b>: wiederkehrende Ordnungstexte. Platzhalter in geschweiften Klammern werden automatisch gefüllt.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>7. Prüfen und abschließen</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px"><b>Prüfen</b> listet alle Unstimmigkeiten. ✗ muss behoben werden, ! ist ein Hinweis.</li><li style="margin-bottom:3px">Oben rechts <b>Word</b> oder <b>PDF</b>: Studienplan und Modulbeschreibungen als Dokument. <b>Excel</b>: der Studienplan als Tabelle mit Summenformeln. Änderungen immer hier machen, nicht im Export.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>8. Studienleistung (S) und Prüfung (P)</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px"><b>Studienleistung:</b> nimmt die Dozentin bzw. der Dozent selbst ab, ohne Kommission, auch im Verlauf des Moduls. „Definiert“ heißt: Die Modulbeschreibung legt fest, was verlangt wird (z. B. aktive Teilnahme mit mindestens 85 % Anwesenheit, Referat, Klausur). Beliebig oft wiederholbar.</li><li style="margin-bottom:3px"><b>Prüfung:</b> wird von einer Kommission abgenommen, in der Regel am Modulende. Einmal wiederholbar.</li><li style="margin-bottom:3px">Beide werden in der Regel mit bestanden / nicht bestanden bewertet; die Prüfungen in den Abschlussmodulen werden benotet.</li></ul></div><div class="so-card" style="padding:12px 16px;margin-bottom:10px"><b>9. Farben: wer hat was geändert</b><ul style="margin:6px 0 0;padding-left:20px"><li style="margin-bottom:3px">Änderungen von Thomas erscheinen <b style="color:#c62828">rot</b>, Änderungen von An Hoon <b style="color:#1a56c4">blau</b>.</li><li style="margin-bottom:3px">Das Feld bleibt farbig, bis die <b>andere</b> Person daneben auf ✓ klickt. Dann ist es wieder schwarz.</li><li style="margin-bottom:3px">Fährt man mit der Maus über ein farbiges Feld, sieht man Datum und vorherigen Inhalt.</li><li style="margin-bottom:3px">Nicht markiert werden gelöschte oder verschobene Module und Lehrformen sowie alles, was vor dem 27.12.2026 geändert wurde. Word, PDF und Excel bleiben ohne diese Farben.</li></ul></div></div>'; }
// Gleichnamige Lehrformen eines Moduls (z. B. Hauptfach Einzel und Gruppe) stehen immer direkt untereinander
function soSchieben(lv,li,d){ var j=li+d, n=lv[li].n; if(lv[j]&&lv[j].n===n){ var t=lv[li]; lv[li]=lv[j]; lv[j]=t; return true; }
  var a=li, b=li; while(a>0&&lv[a-1].n===n) a--; while(b<lv.length-1&&lv[b+1].n===n) b++;
  if(d<0){ if(a===0) return false; var c=a-1; while(c>0&&lv[c-1].n===lv[a-1].n) c--; var x=lv.splice(a,b-a+1); lv.splice.apply(lv,[c,0].concat(x)); }
  else { if(b===lv.length-1) return false; var e=b+1; while(e<lv.length-1&&lv[e+1].n===lv[b+1].n) e++; var y=lv.splice(b+1,e-b); lv.splice.apply(lv,[a,0].concat(y)); }
  return true; }
// Kopfzeile fixieren: passt die Tabelle in die Breite, haftet sie beim Scrollen der Seite; sonst scrollt die Tabelle selbst
function soPin(r){ var sc=r.querySelector('.so-pin'); if(!sc) return; var t=sc.querySelector('table'), h=t&&t.tHead; if(!h) return;
  sc.style.overflow='visible'; sc.style.maxHeight='none'; t.style.overflow='visible'; h.style.top='0px';
  if(t.offsetWidth>sc.clientWidth+1){ sc.style.overflow='auto'; sc.style.maxHeight='calc(100vh - 140px)'; return; }
  for(var e=sc.parentElement;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){ var c=getComputedStyle(e); if(/(auto|scroll)/.test(c.overflowY)){ h.style.top=(-(parseFloat(c.paddingTop)||0))+'px'; break; } } }
function soOrdnen(g){ g.mod.forEach(function(m){ var erst={}; m.lv.forEach(function(l,i){ if(!(l.n in erst)) erst[l.n]=i; }); m.lv.sort(function(a,b){ return erst[a.n]-erst[b.n]; }); }); }
// Neutraler Start (27.12.2026): Thomas' Farbmarken bis zu diesem Zeitpunkt entfallen; spätere Änderungen werden wieder markiert
var SO_NEUTRAL=1798373251220;
function soNeutral(o){ var n=0; if(o&&typeof o==='object'){ Object.keys(o).forEach(function(k){ if(k==='_mk'){ Object.keys(o._mk||{}).forEach(function(f){ var m=o._mk[f]; if(m&&m.w==='T'&&m.z<=SO_NEUTRAL){ delete o._mk[f]; n++; } }); } else n+=soNeutral(o[k]); }); } return n; }
// Kopfzeile: Häkchen „Entwurf“ mit Datum und freiem Zusatz, direkt in der Zeile zu bearbeiten
function soDatum(d){ return d?String(d).split('-').reverse().join('.'):''; }
function soStatusText(g){ return [g.status+(g.stand?' vom '+soDatum(g.stand):''),g.fassung].filter(Boolean).join(' · '); }
function soKopf(g,gi){ var e=g.status==='Entwurf';
  return '<label style="cursor:pointer"><input type="checkbox" data-entwurf'+(e?' checked':'')+'> Entwurf</label>'+(e?'':' ('+esc(g.status)+')')+' <input type="date" class="so-i" data-stand value="'+esc(g.stand||'')+'" title="Datum des Stands"> <input type="text" class="so-i" data-sp="sg.'+gi+'.fassung" value="'+esc(g.fassung||'')+'" placeholder="Zusatz, z. B. gültig ab WS 27/28" style="width:240px">'; }
function soZeichnen(){
  var r=document.getElementById('u-so'); if(!r||!SO.d) return; var g=soG(), gi=soGi(), h='';
  soOrdnen(g);
  if(soNeutral(SO.d)&&soIch()==='T') soSave();
  h+='<div class="chips" style="margin:0 0 8px">'+SO.d.sg.map(function(x){ return '<button class="chip" type="button" data-sg="'+x.id+'" aria-pressed="'+(x.id===SO.sg)+'">'+esc(x.name.replace(/ Dirigieren$/,''))+'</button>'; }).join('')+'</div>';
  h+='<div class="so-bar"><b>'+esc(g.name)+'</b> · '+soKopf(g,gi)+' <span id="so-badge">'+soBadge(g)+'</span><button class="btn so-sm" type="button" data-sa="pdf" style="float:right;margin-left:6px">🖨 PDF</button><button class="btn so-sm" type="button" data-sa="word" style="float:right">⬇ Word</button><button class="btn so-sm" type="button" data-sa="xlsx" title="Studienplan als Excel-Datei" style="float:right;margin-right:6px">⬇ Excel</button><button class="btn so-sm" type="button" data-sa="exp" title="Sicherungsdatei des ganzen Stands herunterladen" style="float:right;margin-right:6px">⬇ Sicherung</button></div>';
  h+='<div class="chips" style="margin:8px 0 12px">'+SO_TABS.map(function(t){ return '<button class="chip" type="button" data-st="'+t[0]+'" aria-pressed="'+(t[0]==='hilfe'?!!SO.hilfe:SO.tab===t[0])+'">'+t[1]+'</button>'; }).join('')+'</div>';
  var f={plan:soPlan,jahr:soJahr,mod:soMods,pr:soPruef,norm:soNorm,bst:soBst,chk:soChk}[SO.tab]||soPlan; h+=f(g,gi)+soPanel(g);
  var alt=document.getElementById('so-panel'), oben=alt?alt.scrollTop:0, sc=r.querySelector('.so-pin'), sy=sc?sc.scrollTop:0, sx=sc?sc.scrollLeft:0;
  r.innerHTML=h;
  var neu=document.getElementById('so-panel'); if(neu) neu.scrollTop=oben;
  soPin(r);
  var sc2=r.querySelector('.so-pin'); if(sc2){ sc2.scrollTop=sy; sc2.scrollLeft=sx; }
  soMarken();
}
/* Abkürzungsliste über allen Reitern; die Modulkürzel kommen aus den Daten des gewählten Studiengangs */
function soLegende(g){
  var alle=g.mod.concat((g.wahl&&g.wahl.mod)||[]).filter(function(m){ return m.code; });
  var hat=function(re){ return alle.some(function(m){ return re.test(m.code); }); };
  var z=function(k,t){ return '<div style="break-inside:avoid;padding:1px 0"><b>'+esc(k)+'</b> = '+esc(t)+'</div>'; };
  var block=function(titel,zeilen){ return zeilen?'<div style="margin-top:8px"><div class="muted" style="font-size:11px;font-weight:600">'+titel+'</div><div style="columns:250px;column-gap:24px">'+zeilen+'</div></div>':''; };
  var teile=[[/^K-/,'K','Kernmodul'],[/^Mth-/,'Mth','Musiktheorie'],[/^Mw-/,'Mw','Musikwissenschaft'],[/^HfE-/,'HfE','Hauptfachergänzung'],[/^Proj-/,'Proj','Projektmodul'],[/^W-/,'W','Wahlmodul'],[/-Dir/,'Dir','Dirigieren'],[/-MM$/,'MM','Master of Music']].filter(function(t){ return hat(t[0]); }).map(function(t){ return z(t[1],t[2]); }).join('');
  if(teile) teile+=z('Zahl (z. B. K-2)','laufende Nummer des Moduls');
  var mods=alle.map(function(m){ return z(m.code,m.titel); }).join('');
  var art=[['E','Einzelunterricht'],['G','Gruppenunterricht'],['V','Vorlesung'],['S','Seminar'],['Ü','Übung'],['P','Praxis']].map(function(x){ return z(x[0],x[1]); }).join('');
  var sp=[['SWS','Semesterwochenstunden (1 SWS = 60 Minuten pro Woche)'],['Cr / ECTS','Credits (1 Cr = '+SO.d.norm.hCp+' Stunden)'],['Sem.','Semester'],['PO','Prüfungsordnung']].map(function(x){ return z(x[0],x[1]); }).join('');
  var pr=z('S','definierte Studienleistung')+z('P','Prüfung vor Kommission');
  return '<div class="so-card" style="font-size:13px;padding:12px 16px"><b>Abkürzungen</b>'
    +block('Module',mods)+block('Bestandteile der Modulkürzel',teile)+block('Spalte „Art“',art)+block('Spalte „Prüf.“',pr)+block('Weitere',sp)+'</div>';
}
/* Anleitung als Fenster am rechten Rand; die Seite dahinter bleibt bedienbar */
function soPanel(g){
  if(!SO.hilfe) return '';
  return '<aside id="so-panel" style="position:fixed;top:0;right:0;bottom:0;width:440px;max-width:92vw;z-index:60;overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:0 12px 16px;background:var(--panel,#fff);border-left:1px solid var(--line,#ddd);box-shadow:-8px 0 24px rgba(0,0,0,.14);text-align:left">'
    +'<div style="position:sticky;top:0;background:var(--panel,#fff);display:flex;justify-content:space-between;align-items:center;padding:12px 0 8px"><b style="font-size:15px">Anleitung</b><button class="btn so-sm" type="button" data-sh="zu" title="Schließen (Esc)">×</button></div>'
    +soLegende(g)+soHilfe()+'</aside>';
}
function soRefresh(){ var g=soG(), b=document.getElementById('so-badge'), f=document.getElementById('so-foot'); if(b) b.innerHTML=soBadge(g); if(f){ var ak=document.activeElement, sp=ak&&f.contains(ak)&&ak.getAttribute('data-sp'); f.innerHTML=soFoot(g); if(sp){ var neu=f.querySelector('[data-sp="'+sp+'"]'); if(neu){ neu.focus(); neu.select(); } } } document.querySelectorAll('.so-msum').forEach(function(e){ var m=g.mod[+e.getAttribute('data-mi')]; if(m) e.textContent=soModCp(m); }); var j=document.getElementById('so-jfoot'); if(j){ var a=+j.getAttribute('data-a'); j.innerHTML=soJahrFoot(g,a); document.querySelectorAll('.so-jsum').forEach(function(e){ var m=g.mod[+e.getAttribute('data-mi')]; if(m) e.textContent=soJahrCp(m,a); }); } document.querySelectorAll('.so-prev').forEach(function(e){ var x=(SO.d.bausteine||[])[+e.getAttribute('data-i')]; if(x) e.textContent=soRender(x.text,g); }); soMarken(); }
function soEin(e){ var el=e.target; if(!el||!el.getAttribute) return; var p=el.getAttribute('data-sp'); if(!p) return; var t=el.getAttribute('data-t'); var v=(t==='n')?soNum(el.value):el.value; if(e.type==='input'&&(el.tagName==='SELECT'||t==='n')) return; soSet(p,v); soSave(); if(e.type==='change'&&el.getAttribute('data-rd')){ var g=soG(); if(g.sem>8) g.sem=8; if(g.sem<1) g.sem=1; soSave(); soZeichnen(); } else if(p.indexOf('.wahl.sem.')>0) setTimeout(soRefresh,0); else soRefresh(); }
function soAkt(a,b){
  var g=soG(), gi=soGi(), mi=+b.getAttribute('data-mi'), li=+b.getAttribute('data-li'), i=+b.getAttribute('data-i');
  var leer=function(){ return [null,null,null,null,null,null,null,null]; };
  if(a==='addmod') g.mod.push({code:'',titel:'Neues Modul',kat:'Kern',koord:'',turnus:'',vorauss:'',ziele:'',inhalt:'',nachweis:'',lit:'',cpMB:null,lv:[]});
  else if(a==='delmod'){ if(confirm('Modul „'+(g.mod[mi].code||g.mod[mi].titel)+'“ mit allen Lehrformen löschen?')) g.mod.splice(mi,1); else return; }
  else if(a==='mup'&&mi>0){ g.mod.splice(mi-1,0,g.mod.splice(mi,1)[0]); }
  else if(a==='mdn'&&mi<g.mod.length-1){ g.mod.splice(mi+1,0,g.mod.splice(mi,1)[0]); }
  else if(a==='lvup'||a==='lvdn'){ if(!soSchieben(g.mod[mi].lv,li,a==='lvup'?-1:1)) return; }
  else if(a==='addlv') g.mod[mi].lv.push({n:'Neue Lehrform',f:'E',sws:leer(),cp:leer(),pr:{}});
  else if(a==='dellv') g.mod[mi].lv.splice(li,1);
  else if(a==='addpr') g.pruef.push({n:'',umfang:'',gew:null});
  else if(a==='delpr') g.pruef.splice(i,1);
  else if(a==='addwm') g.wahl.mod.push({code:'',titel:'',cp:null,cpMB:null});
  else if(a==='delwm') g.wahl.mod.splice(i,1);
  else if(a==='addbst') SO.d.bausteine.push({titel:'Neuer Baustein',text:''});
  else if(a==='delbst'){ if(confirm('Baustein löschen?')) SO.d.bausteine.splice(i,1); else return; }
  else if(a==='word'||a==='pdf'||a==='xlsx'){ soExport(a); return; }
  else if(a==='exp'){ var bl=new Blob([JSON.stringify(SO.d,null,2)],{type:'application/json'}), u=URL.createObjectURL(bl), l=document.createElement('a'); l.href=u; l.download='studienordnung-'+new Date().toISOString().slice(0,10)+'.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u); },2000); return; }
  else return;
  soSave(); soZeichnen();
}
function soBind(r){
  if(r._so) return; r._so=1;
  window.addEventListener('resize',function(){ soPin(r); });
  if(!document.getElementById('so-css')){ var st=document.createElement('style'); st.id='so-css'; st.textContent='#u-so .so-scroll{overflow:auto;max-width:100%;border:1px solid var(--line);border-radius:8px}#u-so .so-t{border-collapse:collapse;font-size:12px;width:100%}#u-so .so-t th,#u-so .so-t td{padding:2px 3px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}#u-so .so-t th{font-size:11px;opacity:.75;font-weight:600}#u-so .so-i{font:inherit;font-size:12px;padding:2px 4px;border:1px solid var(--line);border-radius:5px;background:#fff;box-sizing:border-box}#u-so textarea.so-i{font-size:12.5px}#u-so .so-mh td{background:var(--accent-soft);text-align:left;padding:5px 6px}#u-so .so-s{font-size:12px}#u-so .okc{color:#1b7a3a;font-weight:600}#u-so .errc{color:#b3261e;font-weight:600}#u-so .so-t td.errc{color:#b3261e;background:#fbdcd9;font-weight:700;opacity:1}#u-so .so-sm{padding:0 7px;font-size:12px;min-height:22px}#u-so .so-card{border:1px solid var(--line);border-radius:8px;background:var(--panel);margin-bottom:8px;padding:6px 10px}#u-so .so-grid{display:flex;flex-wrap:wrap;gap:8px 14px;margin:6px 0}#u-so .so-f{display:flex;flex-direction:column;gap:2px;font-size:12px;margin:4px 0}#u-so .so-bar{font-size:13px}#u-so .so-b{display:inline-block;padding:1px 9px;border-radius:999px;font-size:12px;margin-left:6px;border:1px solid var(--line)}#u-so .so-b.err{color:#b3261e;border-color:#b3261e}#u-so .so-b.warn{color:#8a5a00;border-color:#8a5a00}#u-so .so-b.ok{color:#1b7a3a;border-color:#1b7a3a}#u-so .so-ck{padding:4px 8px;margin:3px 0;border-radius:6px;font-size:13px}#u-so .so-ck.ok{background:#e8f5ec}#u-so .so-ck.warn{background:#fff4dd}#u-so .so-ck.err{background:#fde7e5}'; document.head.appendChild(st); }
  r.addEventListener('click',function(e){ e.stopPropagation(); var b=e.target.closest&&e.target.closest('button'); if(!b) return; if(b.getAttribute('data-ok')){ e.preventDefault(); var h=soOrt(b.getAttribute('data-ok')); if(h.o._mk) delete h.o._mk[h.k]; soSave(); soMarken(); } else if(b.getAttribute('data-sg')){ SO.sg=b.getAttribute('data-sg'); soZeichnen(); } else if(b.getAttribute('data-jahr')){ SO.jahr=+b.getAttribute('data-jahr'); soZeichnen(); } else if(b.getAttribute('data-sh')){ SO.hilfe=false; soZeichnen(); } else if(b.getAttribute('data-st')){ if(b.getAttribute('data-st')==='hilfe') SO.hilfe=!SO.hilfe; else SO.tab=b.getAttribute('data-st'); soZeichnen(); } else if(b.getAttribute('data-sa')) soAkt(b.getAttribute('data-sa'),b); });
  r.addEventListener('change',function(e){ e.stopPropagation(); var el=e.target, ent=el.hasAttribute('data-entwurf');
    if(ent||el.hasAttribute('data-stand')){ var b='sg.'+soGi()+'.', d=new Date(); if(ent){ soSet(b+'status',el.checked?'Entwurf':'beschlossen'); soSet(b+'stand',new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)); } else soSet(b+'stand',el.value); soSave(); soZeichnen(); return; }
    soEin(e); });
  r.addEventListener('input',function(e){ e.stopPropagation(); soEin(e); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&SO.hilfe){ SO.hilfe=false; soZeichnen(); } });
}

/* ── gemeinsamer Speicher ── */
var NET={auth:null,rev:0,dirty:false,laeuft:false,timer:null,poll:null,gesperrt:false,gen:0};
function soPost(action,extra){ var a=NET.auth(), p={action:action,nutzer:a.nutzer,pwHash:a.pwHash}, k; for(k in extra||{}) p[k]=extra[k]; return fetch(a.url,{method:'POST',body:JSON.stringify(p)}).then(function(r){ return r.json(); }); }
function soLeiste(html){ var r=document.getElementById('u-so'); if(!r) return; var b=document.getElementById('so-net'); if(!b){ b=document.createElement('div'); b.id='so-net'; b.style.cssText='font-size:12px;margin:0 0 6px;opacity:.85'; r.parentNode.insertBefore(b,r); var h=document.createElement('style'); h.textContent='#so-net:has(+ #u-so[hidden]){display:none}'; document.head.appendChild(h); b.addEventListener('click',function(e){ var x=e.target.closest('button'); if(!x) return; if(x.getAttribute('data-net')==='neu'){ NET.dirty=false; NET.gesperrt=false; soHolen(); } if(x.getAttribute('data-net')==='hoch'){ NET.dirty=true; soSenden(); soZeichnen(); } }); } b.innerHTML=html; }
function soStandText(j){ return j&&j.stand?'Gemeinsamer Stand: '+esc(j.stand)+' ('+esc(j.von||'')+')':'Gemeinsamer Speicher'; }
function soKonflikt(j){ NET.gesperrt=true; soLeiste('<b style="color:#b3261e">'+esc((j&&j.von)||'Jemand anderes')+' hat inzwischen gespeichert. Deine letzte Änderung ist noch nicht gespeichert: Text bei Bedarf kopieren, dann </b><button type="button" data-net="neu">neu laden</button>'); }
function soSpaeter(){ NET.dirty=true; NET.gen++; if(NET.gesperrt) return; soLeiste('Wird gespeichert …'); clearTimeout(NET.timer); NET.timer=setTimeout(soSenden,2000); }
function soSenden(){
  if(!NET.dirty||NET.gesperrt) return;
  if(NET.laeuft){ clearTimeout(NET.timer); NET.timer=setTimeout(soSenden,1500); return; }
  NET.laeuft=true; var gen=NET.gen;
  soPost('soSpeichern',{rev:NET.rev,daten:SO.d}).then(function(j){
    NET.laeuft=false;
    if(j&&j.ok){ NET.rev=j.rev; if(NET.gen===gen){ NET.dirty=false; soLeiste('Gespeichert ✓ · '+soStandText(j)); } else soSenden(); }
    else if(j&&j.konflikt) soKonflikt(j);
    else soLeiste('<b style="color:#b3261e">Nicht gespeichert: '+esc((j&&j.error)||'Fehler')+'</b>');
  }).catch(function(){ NET.laeuft=false; soLeiste('<b style="color:#b3261e">Keine Verbindung – neuer Versuch in 10 Sekunden.</b>'); clearTimeout(NET.timer); NET.timer=setTimeout(soSenden,10000); });
}
function soHolen(){
  soLeiste('Lädt …');
  return soPost('soLaden').then(function(j){
    if(!j||!j.ok){ soLeiste('<b style="color:#b3261e">'+esc((j&&j.error)||'Laden fehlgeschlagen')+'</b>'); return; }
    NET.rev=j.rev; var r=document.getElementById('u-so');
    if(j.daten){ SO.d=j.daten; soBind(r); soZeichnen(); soLeiste(soStandText(j)); return; }
    var lokal=null; try{ lokal=JSON.parse(localStorage.getItem('eigenes.so.v1')||'null'); }catch(e){}
    if(lokal&&lokal.sg&&lokal.norm){ SO.d=lokal; soBind(r); soZeichnen(); NET.gesperrt=false; soLeiste('Noch nicht gemeinsam gespeichert. <button type="button" data-net="hoch">Diesen Stand aus meinem Browser hochladen</button>'); }
    else soLeiste('Noch keine Daten hinterlegt.');
  }).catch(function(){ soLeiste('<b style="color:#b3261e">Keine Verbindung.</b>'); });
}
function soPruefeStand(){
  var r=document.getElementById('u-so'); if(!r||!r.offsetParent||document.hidden||NET.gesperrt||NET.laeuft) return;
  soPost('soStand').then(function(j){
    if(!j||!j.ok||j.rev===NET.rev||NET.laeuft) return;
    var f=document.activeElement, tippt=f&&r.contains(f)&&/INPUT|TEXTAREA|SELECT/.test(f.tagName);
    if(NET.dirty) soKonflikt(j); else if(!tippt) soHolen();
  }).catch(function(){});
}
window.addEventListener('beforeunload',function(e){ if(NET.dirty){ e.preventDefault(); e.returnValue=''; } });
window.HSO_SO={zeigen:function(el,auth){
  NET.auth=auth; el.id='u-so';
  if(!NET.poll) NET.poll=setInterval(soPruefeStand,30000);
  if(SO.d&&el._so){ soPruefeStand(); return; }
  soHolen();
}};
})();
