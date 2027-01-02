const K='masociete',vide=()=>({set:{commercial:'SAHBANI',tva:'Franchise en base',taux:'10',paiement:'Paiement à 30 jours par virement',delai:'30',penalites:'3 fois le taux d’intérêt légal'},cli:[],cha:[],dev:[],fac:[],seq:{}});
let D=vide();try{D=JSON.parse(localStorage.getItem(K))||D}catch(e){}
D.set.cot??='21,98';
const $=id=>document.getElementById(id),save=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){alert('Sauvegarde impossible : exportez vos données')}};
const h=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
const jour=(n=0)=>{const d=new Date(Date.now()+n*864e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const fr=d=>d?d.split('-').reverse().join('/'):'';
const num=v=>parseFloat(String(v).replace(',','.'))||0,r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const eur=n=>n.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' €';
const nom=c=>c?c.societe||[c.prenom,c.nom].filter(Boolean).join(' '):'';
const find=(k,id)=>D[k].find(x=>x.id===id),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function calc(d){const brut=r2(d.lignes.reduce((s,l)=>s+r2(num(l.q)*num(l.pu)),0)),rem=r2(brut*num(d.remise)/100),ht=r2(brut-rem),tva=d.vendeur&&d.vendeur.tva!=='Franchise en base'?r2(ht*num(d.vendeur.taux)/100):0;return{brut,rem,ht,tva,ttc:r2(ht+tva)}}
const paye=f=>r2((f.paiements||[]).reduce((s,p)=>s+p.m,0));
const statut=f=>f.avoirDe?'Avoir':f.annulee?'Annulée':paye(f)>=calc(f).ttc?'Payée':paye(f)>0?'Partiellement payée':'Impayée';
function numero(p){const a=jour().slice(0,4),k=p+a;let max=D.seq[k]||0;const existants=p==='D'?D.dev:D.fac;for(const x of existants){const m=String(x.numero||'').match(new RegExp('^'+p+'-'+a+'-(\\d+)$'));if(m)max=Math.max(max,Number(m[1]))}D.seq[k]=max+1;return p+'-'+a+'-'+String(D.seq[k]).padStart(4,'0')}
const taux=p=>num(p.t??D.set.cot??'21,98');
const base=(f,p)=>f.vendeur&&f.vendeur.tva!=='Franchise en base'&&calc(f).ttc?p.m*calc(f).ht/calc(f).ttc:p.m;
const cotis=(f,p)=>r2(base(f,p)*taux(p)/100);
const versements=()=>D.fac.flatMap(f=>(f.paiements||[]).map(p=>({f,p,c:cotis(f,p)}))).sort((a,b)=>b.p.d.localeCompare(a.p.d));
const somme=(l,g)=>eur(r2(l.reduce((s,x)=>s+g(x),0)));
function pageCot(){const V=versements();vue('<h2>Cotisations</h2><p>Estimation. Le taux se règle dans Réglages.</p>'+([...new Set(V.map(x=>x.p.d.slice(0,7)))].map(m=>{const l=V.filter(x=>x.p.d.startsWith(m));return '<h3>'+fr(m)+'</h3>'+carte('Cotisations : '+somme(l,x=>x.c),'CA encaissé : '+somme(l,x=>x.p.m))+l.map(x=>carte(fr(x.p.d)+' · reçu '+eur(x.p.m),x.f.numero+' · '+x.p.mode+' · cotisations '+eur(x.c)+' ('+taux(x.p)+' %)')).join('')}).join('')||'<p>Aucun paiement enregistré.</p>'))}
const champs={cli:[['societe','Société'],['nom','Nom'],['prenom','Prénom'],['adresse','Adresse'],['tel','Téléphone','tel'],['email','E-mail','email'],['siren','SIREN (client professionnel)']],
cha:[['titre','Nom du chantier'],['client','Client','cli'],['adresse','Adresse'],['desc','Description des travaux','area'],['debut','Début','date'],['fin','Fin','date'],['montant','Montant prévu (€)'],['statut','Statut',['À planifier','En cours','Terminé']]],
dev:[['client','Client','cli'],['commande','N° de bon de commande (si fourni)'],['adresse','Adresse des travaux'],['realisation','Date prévue des travaux','date'],['validite','Valable jusqu’au','date'],['remise','Remise (%)']],
fac:[['commande','N° de bon de commande (si fourni)'],['adresse','Adresse des travaux'],['date','Date d’émission','date'],['realisation','Date de réalisation','date'],['echeance','Échéance','date'],['remise','Remise (%)']],
set:[['nom','Nom et prénom'],['commercial','Nom commercial'],['adresse','Adresse'],['siren','SIREN'],['siret','SIRET'],['immat','Immatriculation (RNE / métiers)'],['tel','Téléphone','tel'],['email','E-mail','email'],['assurance','Assurance (assureur, adresse, n° contrat, zone couverte)','area'],['mediateur','Médiateur de la consommation','area'],['tva','Régime de TVA',['Franchise en base','Assujetti à la TVA']],['taux','Taux de TVA si assujetti (%)'],['tvaNum','N° de TVA intracommunautaire'],['paiement','Conditions de paiement','area'],['delai','Échéance (jours)'],['penalites','Taux des pénalités de retard'],['cot','Taux de cotisations (%)']]};
function form(k,o){return champs[k].map(([n,l,t])=>{const v=h(o[n]),a=`id="f_${n}"`;let e=`<input ${a} type="${t||'text'}" value="${v}">`;if(t==='area')e=`<textarea ${a}>${v}</textarea>`;if(t==='cli'||Array.isArray(t)){const opts=t==='cli'?D.cli.map(c=>[c.id,nom(c)]):t.map(x=>[x,x]);e=`<select ${a}>`+opts.map(([i,x])=>`<option value="${h(i)}"${i===o[n]?' selected':''}>${h(x)}</option>`).join('')+'</select>'}return `<label>${l}${e}</label>`}).join('')}
const lire=(k,o)=>{champs[k].forEach(([n])=>o[n]=$('f_'+n).value.trim());return o};
const btn=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`;
const carte=(t,s,a)=>`<div class="c" ${a?`onclick="${a}"`:''}><b>${h(t)}</b><br>${h(s)}</div>`;
let cur,page='home';
const vue=x=>{$('m').innerHTML=x;window.scrollTo&&window.scrollTo(0,0)};
const titres={cli:'Clients',dev:'Devis',fac:'Factures',cha:'Chantiers'};
function go(p){page=p;
if(p==='home'){const m=jour().slice(0,7),pay=D.fac.flatMap(f=>f.paiements||[]),F=D.fac.filter(f=>!f.avoirDe&&!f.annulee),ca=l=>eur(l.reduce((s,x)=>s+x.m,0)),P=F.filter(f=>statut(f)==='Payée').length;
return vue('<h1>SAHBANI</h1>'+[['CA encaissé (total)',ca(pay)],['Encaissé ce mois',ca(pay.filter(x=>x.d.startsWith(m)))],['Facturé ce mois',eur(D.fac.filter(f=>f.date.startsWith(m)&&!f.annulee&&!f.avoirDe).reduce((s,f)=>s+calc(f).ttc,0))],['Devis créés ce mois',D.dev.filter(d=>d.date.startsWith(m)).length],['Factures payées / à encaisser',P+' / '+(F.length-P)],['Reste à encaisser',eur(F.reduce((s,f)=>s+calc(f).ttc-paye(f),0))],['Devis acceptés / en attente',D.dev.filter(d=>d.statut==='Accepté').length+' / '+D.dev.filter(d=>d.statut==='En attente').length],['Clients / chantiers',D.cli.length+' / '+D.cha.length]].concat([['Cotisations ce mois',somme(versements().filter(x=>x.p.d.startsWith(m)),x=>x.c)]]).map(([a,b])=>carte(b,a)).join('')+btn('Détail des cotisations',"go('cot')",'p'))}
if(p==='cot')return pageCot();
if(p==='set')return vue('<h2>Paramètres</h2>'+form('set',D.set)+btn('Enregistrer','saveSet()','p')+(D.reel?'<h3>Mode réel</h3>'+btn('Revenir en mode essai','modeEssai()'):'<h3>Mode essai</h3>'+btn('Passer en facturation réelle','modeReel()'))+'<h3>Sauvegarde</h3>'+btn('Exporter mes données','exporter()')+'<label>Restaurer<input type="file" accept=".json" onchange="importer(this.files[0])"></label>');
vue(`<h2>${titres[p]}</h2>`+(p!=='fac'?btn('+ Ajouter',`edit('${p}')`,'p'):'<p>Créez une facture depuis un devis accepté.</p>')+[...D[p]].reverse().map(o=>p==='cli'?carte(nom(o),o.tel,`fiche('${o.id}')`):p==='cha'?carte(o.titre,nom(find('cli',o.client))+' · '+o.statut,`edit('cha','${o.id}')`):carte(o.numero+' · '+nom(o.acheteur||find('cli',o.client)),eur(calc(o).ttc)+' · '+(p==='fac'?statut(o):o.statut),`doc('${p}','${o.id}')`)).join(''))}
function edit(k,id){if(k!=='cli'&&!D.cli.length){alert('Ajoutez d’abord un client');return go('cli')}
cur=id?JSON.parse(JSON.stringify(find(k,id))):{lignes:[{}],validite:jour(30)};vue(form(k,cur)+(k==='dev'?'<h3>Prestations</h3><div id="L"></div>'+btn('+ Prestation','ligne()'):'')+'<p>'+btn('Enregistrer',`valider('${k}')`,'p')+btn('Annuler',`go('${k}')`)+(id&&k!=='dev'&&k!=='fac'?btn('Supprimer',`suppr('${k}','${id}')`):''));if(k==='dev'||k==='fac')lignes()}
function lignes(){$('L').innerHTML=cur.lignes.map((l,i)=>`<div class="c">`+[['t','Description'],['q','Quantité'],['u','Unité (m², h, forfait)'],['pu','Prix unitaire HT (€)']].map(([n,p])=>`<input placeholder="${p}" ${n==='q'||n==='pu'?'inputmode="decimal"':''} value="${h(l[n])}" oninput="cur.lignes[${i}].${n}=this.value;total()">`).join('')+btn('Retirer',`cur.lignes.splice(${i},1);lignes()`)+'</div>').join('')+'<b id="T"></b>';total()}
const total=()=>$('T').textContent='Total HT après remise : '+eur(calc({lignes:cur.lignes,remise:$('f_remise').value}).ht);
const ligne=()=>{cur.lignes.push({});lignes()};
function valider(k){const o=lire(k,cur);if(k==='cli'&&!nom(o))return alert('Indiquez un nom ou une société');if(k==='cha'&&!o.titre)return alert('Indiquez le nom du chantier');
if(k==='dev'||k==='fac'){if(!o.lignes.length||o.lignes.some(l=>!l.t||num(l.q)<=0||!l.pu))return alert('Complétez chaque prestation');if(num(o.remise)<0||num(o.remise)>100)return alert('Remise entre 0 et 100');o.vendeur={...D.set};o.acheteur={...(find('cli',o.client)||o.acheteur)};if(k==='fac'&&paye(o)>calc(o).ttc)return alert('Le total est inférieur aux paiements déjà enregistrés')}
o.maj=Date.now();if(o.id)D[k][D[k].findIndex(x=>x.id===o.id)]=o;else{o.id=uid();if(k==='dev'){o.numero=numero('D');o.date=jour();o.statut='En attente'}D[k].push(o)}save();k==='dev'||k==='fac'?doc(k,o.id):go(k)}
function suppr(k,id){if(confirm('Supprimer ? Les factures émises sont conservées.')){D[k]=D[k].filter(x=>x.id!==id);save();go(k)}}
function fiche(id){const c=find('cli',id);vue(carte(nom(c),[c.adresse,c.tel,c.email].filter(Boolean).join(' · '))+btn('Modifier',`edit('cli','${id}')`,'p')+'<h3>Historique</h3>'+['dev','fac'].flatMap(k=>D[k].filter(d=>d.client===id).map(d=>carte(d.numero,eur(calc(d).ttc),`doc('${k}','${d.id}')`))).join(''))}
function doc(k,id){const d=find(k,id),a=`('${id}')`;let x=carte(d.numero+' · '+nom(d.acheteur),eur(calc(d).ttc)+' · '+(k==='fac'?statut(d):d.statut))+btn('PDF / Partager',`partager('${k}','${id}')`,'p');
if(k==='dev'){if(d.statut!=='Facturé')x+=btn('Modifier',`edit('dev','${id}')`)+btn('Accepter',`etat('${id}','Accepté')`)+btn('Refuser',`etat('${id}','Refusé')`);x+=btn('Supprimer','supprDev'+a);if(d.statut==='Accepté')x+=btn('Transformer en facture','facturer'+a,'p')}
else{x+=(d.paiements||[]).map(p=>carte(eur(p.m),fr(p.d)+' · '+p.mode+' · cotisations '+eur(cotis(d,p)))).join('');if(!d.avoirDe&&!d.annulee){if(statut(d)!=='Payée')x+=`<h3>Paiement</h3><input id="pm" inputmode="decimal" value="${r2(calc(d).ttc-paye(d))}"><input id="pd" type="date" value="${jour()}"><select id="po"><option>Virement<option>Chèque<option>Espèces<option>Carte</select>`+btn('Enregistrer le paiement','payer'+a);if(!paye(d))x+=btn('Annuler par un avoir','avoir'+a)}if(!D.reel){if(!d.avoirDe&&!d.annulee)x+=btn('Modifier',`edit('fac','${id}')`);x+=btn('Supprimer','supprFac'+a)}}vue(x)}
function supprFac(id){const f=find('fac',id);if(D.reel||!confirm('Supprimer définitivement cette facture d’essai ?'))return;D.fac=D.fac.filter(x=>x.id!==id&&x.avoirDe!==f.numero);if(f.avoirDe){const o=D.fac.find(x=>x.numero===f.avoirDe);if(o)o.annulee=false}const d=D.dev.find(x=>x.numero===f.devis);if(d)d.statut=D.fac.some(x=>x.devis===d.numero&&!x.avoirDe&&!x.annulee)?'Facturé':'Accepté';save();go('fac')}
function modeReel(){if(!confirm('Passer en mode réel ? Les factures d’essai seront conservées séparément et ne seront pas mélangées aux factures réelles. Continuer ?'))return;D.essaiData={fac:D.fac,seq:Object.fromEntries(Object.entries(D.seq).filter(([k])=>k[0]==='F'||k[0]==='A'))};const r=D.reelData||{fac:[],seq:{}};D.fac=r.fac;D.seq=Object.fromEntries([...Object.entries(D.seq).filter(([k])=>k[0]==='D'),...Object.entries(r.seq||{})]);D.reel=true;save();go('fac')}
function supprDev(id){if(!confirm('Supprimer ce devis ? Les factures déjà créées sont conservées.'))return;D.dev=D.dev.filter(x=>x.id!==id);save();go('dev')}
function modeEssai(){if(!confirm('Revenir en mode essai ? Les factures réelles seront conservées séparément et ne seront pas modifiables en mode essai. Continuer ?'))return;D.reelData={fac:D.fac,seq:Object.fromEntries(Object.entries(D.seq).filter(([k])=>k[0]==='F'||k[0]==='A'))};const t=D.essaiData||{fac:[],seq:{}};D.fac=t.fac;D.seq=Object.fromEntries([...Object.entries(D.seq).filter(([k])=>k[0]==='D'),...Object.entries(t.seq||{})]);D.reel=false;save();go('set')}
const etat=(id,s)=>{find('dev',id).statut=s;save();doc('dev',id)};
function facturer(id){const d=find('dev',id),S=D.set;if(d.statut!=='Accepté')return;
if(!['nom','adresse','siren'].every(n=>S[n])){alert('Complétez d’abord : nom et prénom, adresse et SIREN dans les réglages.');return go('set')}
if(!S.assurance&&confirm('Aucune assurance n’est renseignée. Si les travaux facturés relèvent d’une assurance obligatoire (notamment décennale), ses coordonnées doivent figurer sur le document. Continuer sans assurance ?')===false)return go('set')
const c=find('cli',d.client)||d.acheteur;if(!c.adresse)return alert('Ajoutez l’adresse du client');
const date=prompt('Date de réalisation des travaux (AAAA-MM-JJ)',d.realisation||jour());if(!/^\d{4}-\d\d-\d\d$/.test(date||''))return;
const f={...JSON.parse(JSON.stringify(d)),id:uid(),numero:numero('F'),date:jour(),realisation:date,echeance:jour(num(S.delai)),vendeur:{...S,tva:d.vendeur.tva,taux:d.vendeur.taux},acheteur:{...c},devis:d.numero,paiements:[]};D.fac.push(f);d.statut='Facturé';save();doc('fac',f.id)}
function payer(id){const f=find('fac',id),m=r2(num($('pm').value));if(m<=0||m>r2(calc(f).ttc-paye(f)))return alert('Montant invalide');f.paiements.push({m,d:$('pd').value||jour(),mode:$('po').value,...(D.reel?{t:D.set.cot}:{})});save();doc('fac',id)}
function avoir(id){const f=find('fac',id);if(!confirm('Annuler définitivement cette facture par un avoir ?'))return;const a={...JSON.parse(JSON.stringify(f)),id:uid(),numero:numero('A'),date:jour(),avoirDe:f.numero,paiements:[]};f.annulee=true;D.fac.push(a);const d=D.dev.find(x=>x.numero===f.devis);if(d)d.statut='Accepté';save();doc('fac',a.id)}
const mention=date=>'TVA non applicable, '+(date<'2027-01-01'?'article 293 B du CGI':'art. L. 223 et suivants du CIBS');
function pdf(k,d){const v=d.vendeur,c=d.acheteur,t=calc(d),F=k==='fac',s=d.avoirDe?-1:1,e=n=>eur(n*s),P=[];let o='',y=0;
const net=x=>String(x??'').replace(/’/g,"'").replace(/\u202f/g,' ').replace(/€/g,'\x80').replace(/[^\x20-\x7e\x80\xa0-\xff]/g,'?');
const W=(x,z)=>[...x].reduce((n,ch)=>n+(/[ .,:;'!il|]/.test(ch)?.278:/[-()\/rtfj]/.test(ch)?.333:/[MWm%]/.test(ch)?.85:/[A-Z]/.test(ch)?.69:.556),0)*z;
const T=(x,X,Y,z=9,b,right,g=0)=>{x=net(x);o+=`${g} g BT /F${b?2:1} ${z} Tf ${right?X-W(x,z):X} ${Y} Td (${x.replace(/[\\()]/g,'\\$&')}) Tj ET\n`};
const R=(X,Y,w,h,g)=>{o+=`${g} g ${X} ${Y} ${w} ${h} re f\n`};
const coupe=(x,w,z=9)=>String(x||'').split('\n').flatMap(p=>{const L=[];let l='';p.split(/\s+/).forEach(m=>{while(W(m,z)>w){let n=m.length;while(n>1&&W(m.slice(0,n),z)>w)n--;if(l){L.push(l);l=''}L.push(m.slice(0,n));m=m.slice(n)}const n=l?l+' '+m:m;if(W(n,z)>w){L.push(l);l=m}else l=n});if(l)L.push(l);return L});
const fin=()=>{P.push(o);o=''},place=h=>{if(y-h<50){fin();y=800;return true}return false};
R(0,742,595,100,0);T(v.commercial,40,795,24,1,0,1);T((v.nom||'')+' EI',40,777,10,0,0,1);
T(d.avoirDe?'AVOIR':F?'FACTURE':'DEVIS',555,795,22,1,1,1);T('N° '+d.numero,555,777,11,0,1,1);T('Date : '+fr(d.date),555,762,9,0,1,1);
const bloc=(X,titre,lignes)=>{let Y=718;T(titre,X,Y,8,1,0,.45);Y-=15;lignes.filter(Boolean).forEach((l,i)=>coupe(l,230,i?9:11).forEach(m=>{T(m,X,Y,i?9:11,!i);Y-=12}));return Y};
y=Math.min(bloc(40,'ÉMETTEUR',[v.commercial,v.adresse,'SIREN '+v.siren,'SIRET '+v.siret,v.immat,v.tel,v.email,v.tvaNum&&'N° TVA '+v.tvaNum]),bloc(325,'CLIENT',[nom(c),c.adresse,c.siren&&'SIREN '+c.siren,c.tel,c.email]))-10;
['Adresse des travaux : '+(d.adresse||c.adresse||''),d.realisation&&(F?'Travaux réalisés le ':'Travaux prévus le ')+fr(d.realisation),'Nature de l’opération : prestation de services',d.devis&&'Devis de référence : '+d.devis,d.commande&&'Bon de commande : '+d.commande,d.avoirDe&&'Annule la facture '+d.avoirDe].filter(Boolean).forEach(l=>coupe(l,515).forEach(m=>{T(m,40,y);y-=12}));
const entete=()=>{R(40,y-20,515,20,0);[['Désignation',48],['Qté',335,1],['Unité',345],['Prix unit. HT',468,1],['Total HT',547,1]].forEach(([x,X,r])=>T(x,X,y-14,9,1,r,1));y-=20};
y-=10;entete();d.lignes.forEach((l,i)=>{const L=coupe(l.t,230),h=L.length*12+10;if(place(h))entete();if(i%2)R(40,y-h,515,h,.95);L.forEach((m,j)=>T(m,48,y-15-j*12));T(l.q,335,y-15,9,0,1);T(l.u,345,y-15);T(e(num(l.pu)),468,y-15,9,0,1);T(e(r2(num(l.q)*num(l.pu))),547,y-15,9,0,1);y-=h});
R(40,y,515,1,0);place(100);y-=18;
const ligne=(a,b)=>{T(a,345,y);T(b,547,y,9,0,1);y-=14};
if(t.rem){ligne('Sous-total HT',e(t.brut));ligne('Remise '+d.remise+' %',e(-t.rem))}ligne('Total HT',e(t.ht));if(t.tva)ligne('TVA '+v.taux+' %',e(t.tva));
R(335,y-18,220,26,0);T(d.avoirDe?'TOTAL AVOIR':'TOTAL À PAYER',345,y-9,11,1,0,1);T(e(t.ttc),547,y-9,13,1,1,1);y-=36;
const para=(x,b)=>coupe(x,515,8).forEach(m=>{place(11);T(m,40,y,8,b);y-=11});
if(v.tva==='Franchise en base')para(mention(d.date),1);y-=6;
[!F&&'Devis valable jusqu’au '+fr(d.validite),'Conditions de paiement : '+v.paiement,d.echeance&&!d.avoirDe&&'Échéance : '+fr(d.echeance),'Escompte pour paiement anticipé : néant.','Pénalités de retard : '+v.penalites+'.',c.siren&&(c.siren||c.societe)&&'Indemnité forfaitaire pour frais de recouvrement : 40 €.',v.assurance&&'Assurance professionnelle : '+v.assurance,!c.siren&&v.mediateur&&'Médiateur de la consommation : '+v.mediateur].filter(Boolean).forEach(x=>para(x));
if(!F){place(80);y-=10;T('Date, signature et mention « Bon pour accord » :',325,y,9,1);o+=`.6 G 325 ${y-65} 230 55 re S\n`}
fin();if(F&&!D.reel&&!d.avoirDe)P.forEach((p,i)=>{o='';T('FACTURE D’ESSAI - SANS VALEUR',40,50,14,1);P[i]=p+o});
const O=['<</Type/Catalog/Pages 2 0 R>>','',...['Helvetica','Helvetica-Bold'].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)],ids=[];
P.forEach((p,i)=>{o='';T([v.commercial,'SIRET '+v.siret,d.numero,'Page '+(i+1)+'/'+P.length].join('  ·  '),40,28,7,0,0,.45);const q=p+o;ids.push(O.length+1);O.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${O.length+2} 0 R>>`,`<</Length ${q.length}>>\nstream\n${q}\nendstream`)});
O[1]=`<</Type/Pages/Count ${ids.length}/Kids[${ids.map(n=>n+' 0 R').join(' ')}]>>`;
let out='%PDF-1.4\n';const x=O.map((b,i)=>{const p=out.length;out+=`${i+1} 0 obj\n${b}\nendobj\n`;return p}),xr=out.length;
out+=`xref\n0 ${O.length+1}\n0000000000 65535 f \n`+x.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${O.length+1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
return Uint8Array.from(out,ch=>ch.charCodeAt())}
function fichier(blob,n){const f=new File([blob],n,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;a.click()}
const partager=(k,id)=>{const d=find(k,id);fichier(new Blob([pdf(k,d)],{type:'application/pdf'}),d.numero+'.pdf')};
const saveSet=()=>{lire('set',D.set);save();alert('Enregistré')};
const exporter=()=>fichier(new Blob([JSON.stringify(D)],{type:'application/json'}),'sauvegarde-sahbani-'+jour()+'.json');
async function importer(f){try{const x=JSON.parse(await f.text());if(!x.set||!x.fac)throw 0;if(confirm('Remplacer toutes les données actuelles ?')){D=x;save();go('home')}}catch(e){alert('Fichier invalide')}}
$('n').innerHTML=[['home','Accueil'],['cli','Clients'],['dev','Devis'],['fac','Factures'],['cha','Chantiers'],['set','Réglages']].map(([p,t])=>btn(t,`go('${p}')`)).join('');
go('home');if(navigator.serviceWorker)navigator.serviceWorker.register('sw.js');navigator.storage&&navigator.storage.persist&&navigator.storage.persist();
