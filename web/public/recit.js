// Récit autonome partagé avec l'atlas React. Aucun appel réseau.
const storyBase = new URL('.', document.currentScript.src).href
class SettatRecit extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return
    const root = this.attachShadow({mode:'open'})
    const {units, shapes, province, urban} = window.settatStory
    const years = [2004,2014,2024]
    const $ = s => root.querySelector(s)
    const all = s => [...root.querySelectorAll(s)]
    const fmt = (n,d=0) => n.toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d})
    const signed = (n,p=false) => (n>0?'+':'')+fmt(n,p?2:0)+(p?' %':'')
    const gain = u => u[2024]-u[2004]
    const rate = u => 100*gain(u)/u[2004]
    const city = units.find(u=>u.name==='Settat')
    const group = u => u[2014]>u[2004] ? (u[2024]>u[2014]?'Hausse continue':'Retournement') : (u[2024]>u[2014]?'Reprise':'Baisse continue')
    const names = ['Province','Urbanisation','Territoires','Bilan','Gains','Pertes','Hausses en %','Baisses en %','Ville de Settat','Trajectoires','Sources']
    const chapters = [
      ['La province grandit moins vite','Le gain de population passe de 39 019 habitants sur la première décennie à 18 108 sur la seconde. En vingt ans, la province accueille 57 127 habitants supplémentaires.','Population légale · habitants'],
      ['Où vivent les habitants de Settat ?','En 2024, près de deux habitants sur trois vivent encore en milieu rural. La part urbaine a néanmoins gagné 6,93 points en vingt ans.','Population par milieu · part urbaine en bleu'],
      ['Les territoires suivent des rythmes différents','Les communes urbaines gagnent près de 62 000 habitants. Dans les cinq cercles ruraux, la baisse la plus forte touche El Borouj.','Évolution de 2004 à 2024'],
      ['La baisse s’étend à plus de communes','Comparez les deux décennies. Un gain à l’échelle de la province peut coexister avec une baisse dans la majorité des unités.','Nombre d’unités · hausse en vert, baisse en corail'],
      ['Settat concentre les gains','La ville gagne 54 181 habitants. Retirez-la du classement pour distinguer la progression de Ben Ahmed, Sidi Hajjaj et El Borouj.','Dix plus forts gains · habitants'],
      ['Où les effectifs diminuent-ils le plus ?','Oulad Bouali Nouaja perd 2 009 habitants. À Mzoura et Ouled M’hamed, les pertes sont presque identiques, à cinq personnes près.','Dix plus fortes pertes · habitants'],
      ['Guisser arrive en tête en proportion','Le centre de Guisser passe de 1 890 à 2 917 habitants. Avec 1 027 habitants supplémentaires, il dépasse le taux de croissance de la ville de Settat.','Dix plus fortes hausses · % de la population initiale'],
      ['Près d’un habitant sur trois en moins','Oulad Fares El Halla passe de 3 609 à 2 521 habitants. La commune perd moins de personnes qu’Oulad Bouali Nouaja, mais une part plus grande de sa population.','Dix plus fortes baisses · % de la population initiale'],
      ['La ville de Settat prend du poids','La ville passe de 117 375 à 171 556 habitants. Elle représente désormais 26,30 % de la province. Parcourez les recensements pour voir évoluer le classement.','Dix unités les plus peuplées · habitants'],
      ['Comparer les trajectoires','La croissance de Settat se poursuit après 2014. Comparez les effectifs ou choisissez la base 100 pour observer le rythme propre à chaque territoire.','Population aux trois recensements'],
      ['Comment lire ces résultats ?','Les données proviennent des RGPH du Haut-Commissariat au Plan. Les limites historiques ne sont pas harmonisées et certaines transcriptions restent à vérifier. Les variations seules ne distinguent pas les migrations du solde naturel.','Sources et conventions']
    ]
    const acts = {1:'Le portrait de la province',4:'Les écarts entre territoires',9:'Les trajectoires locales'}
    const button = (id,label) => `<button id="${id}">${label}</button>`
    const controls = {3:button('volume','Afficher les effectifs'),5:button('exclude','Sans Settat'),9:years.map(y=>button('y'+y,y)).join('')+button('play','▶ Lecture')+button('omit','Sans Settat'),10:button('index','Base 100 en 2004')}
    const stats = [['Population en 2024',fmt(province[2]),'habitants dans la province'],['Croissance sur 20 ans',signed(100*(province[2]/province[0]-1),true),'+57 127 habitants'],['Part urbaine',fmt(100*urban[2]/province[2],2)+' %','30,95 % en 2004'],['Ville de Settat',fmt(100*gain(city)/(province[2]-province[0]),2)+' %','du gain net provincial']]
    const map = shapes.map(s=>`<path d="${s.path}" class="${s.name==='Settat'?'city':''}"><title>${s.name}</title></path>`).join('')
    root.innerHTML = `<link rel="stylesheet" href="${storyBase}recit.css">
    <nav><div class="wrap"><button id="home">SETTAT <span>/ 04–24</span></button>
    <select id="jump" aria-label="Aller au chapitre"><option value="0">Sommaire</option>${names.map((x,i)=>`<option value="${i+1}">${i+1} · ${x}</option>`).join('')}<option value="12">Explorateur</option></select>
    <div class="links">${button('a1','Province')+button('a4','Classements')+button('a9','Trajectoires')+button('a12','Explorateur')}</div>
    ${button('jury','Mode jury')}</div></nav>
    <div id="pager" hidden>${button('prev','← Retour')}<b></b>${button('next','Suite →')}</div>
    <header><div class="wrap hero"><div><small>Maroc &nbsp; / &nbsp; Province de Settat &nbsp; / &nbsp; RGPH</small>
    <h1>Settat, vingt ans de<br><em>mutation démographique</em></h1>
    <p>Entre 2004 et 2024, la population de la province augmente de 9,6 %. Une seule ville concentre presque toute cette croissance. Que se passe-t-il ailleurs ?</p>
    ${button('start','Explorer le récit ↓')}</div>
    <svg viewBox="100 75 425 362" role="img" aria-label="La commune de Settat dans la province"><g>${map}</g><circle cx="261" cy="180" r="11" fill="#ffc66e" opacity=".35"/><circle cx="261" cy="180" r="5" fill="#ffca75"/><text x="275" y="184">Settat</text></svg></div></header>
    <div class="wrap">
    <div class="kpi">${stats.map(([a,b,c])=>`<div><small>${a}</small><strong>${b}</strong>${c}</div>`).join('')}</div>
    <aside><b>49 unités étudiées</b> &nbsp; 5 communes urbaines, 3 centres urbains comptés séparément et 41 communes rurales. Les contours actuels servent de repères.</aside>
    ${chapters.map(([title,body,caption],i)=>{
      const n=i+1
      return `<article id="c${n}">${acts[n]?`<h2><small>Acte ${n===1?'I':n===4?'II':'III'}</small>${acts[n]}</h2>`:''}
      <div class="spread"><div><small>${String(n).padStart(2,'0')} &nbsp; / &nbsp; ${names[i]}</small><h3>${title}</h3><p>${body}</p>
      <details><summary>Vue Tableau d’origine</summary><a href="${storyBase}tableau/etape-${n}.png" target="_blank" rel="noopener"><img loading="lazy" src="${storyBase}tableau/etape-${n}.png" alt="${title}"></a></details></div>
      <figure><figcaption>${caption}</figcaption><div class="controls">${controls[n]||''}</div><div id="g${n}"></div></figure></div></article>`
    }).join('')}
    <article id="c12"><h2>Explorer les 49 unités</h2><div class="controls"><input type="search" placeholder="Rechercher un territoire" aria-label="Rechercher un territoire">
    <select id="filter" aria-label="Trajectoire"><option value="">Toutes les trajectoires</option>${[...new Set(units.map(group))].map(x=>`<option>${x}</option>`).join('')}</select>
    <select id="sort" aria-label="Trier par"><option>Population 2024</option><option>Gain en habitants</option><option>Variation relative</option><option>Nom</option></select><output></output></div>
    <div class="scroll"><table><thead><tr><th>Unité</th><th>2004</th><th>2014</th><th>2024</th><th>Écart</th><th>Variation</th><th>Ménages 2024</th><th>Trajectoire</th></tr></thead><tbody></tbody></table></div></article>
    <footer>HCP · RGPH 2004, 2014 et 2024 · Contours © <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a></footer></div>`
    function bars(n,rows,pct=false,sign=true) {
      const max=Math.max(...rows.map(r=>Math.abs(r[1])))
      $('#g'+n).innerHTML=rows.map(([name,v])=>`<div class="bar ${v<0?'loss':''}"><span>${name}</span><i><b style="width:${Math.abs(v)*100/max}%"></b></i><strong>${sign?signed(v,pct):fmt(v)}</strong></div>`).join('')
    }
    function split(n,label,a,b){
      $('#g'+n).insertAdjacentHTML('beforeend',`<div class="split"><b>${label}</b><span>${fmt(a)} / ${fmt(b)}</span><div><i style="width:${a*100/(a+b)}%">${fmt(a*100/(a+b),1)} %</i></div></div>`)
    }
    function toggle(id,draw){
      const b=$('#'+id)
      b.setAttribute('aria-pressed','false')
      b.onclick=()=>{
        const active=b.getAttribute('aria-pressed')!=='true'
        b.setAttribute('aria-pressed',String(active))
        draw(active)
      }
      draw(false)
    }
    bars(1,years.map((y,i)=>[y,province[i]]),false,false)
    years.forEach((y,i)=>split(2,y,urban[i],province[i]-urban[i]))
    const classes = {commune_urbaine:'Communes urbaines',centre_urbain:'Centres urbains',commune_rurale:'Communes rurales'}
    const totals = [...Object.keys(classes),...new Set(units.map(u=>u.circle).filter(Boolean))].map(k=>{
      const rows=units.filter(u=>u.kind===k||u.circle===k)
      return {name:classes[k]||k,...Object.fromEntries(years.map(y=>[y,rows.reduce((a,r)=>a+r[y],0)]))}
    })
    const tab = (rows,headers)=>`<div class="scroll"><table><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    toggle('volume',active=>{
      $('#volume').textContent=active?'Afficher les variations en %':'Afficher les effectifs'
      if(active) $('#g3').innerHTML=tab(totals.map(u=>[u.name,...years.map(y=>fmt(u[y]))]),['Territoire',...years])
      else bars(3,totals.map(u=>[u.name,rate(u)]),true)
    })
    for(const [a,b] of [[2004,2014],[2014,2024],[2004,2024]]) {
      const up=units.filter(u=>u[b]>u[a]).length
      split(4,a+'–'+b,up,units.filter(u=>u[b]<u[a]).length)
    }
    function ranking(n,without=false){
      const fn=n<7?gain:rate
      const dir=n%2?1:-1
      const rows=units.filter(u=>!without||u!==city).sort((a,b)=>dir*(fn(b)-fn(a)))
      bars(n,rows.slice(0,10).map(u=>[u.name,fn(u)]),n>=7)
    }
    toggle('exclude',value=>ranking(5,value))
    ;[6,7,8].forEach(n=>ranking(n))
    let year=2024,omit=false
    function race(){
      years.forEach(y=>$('#y'+y).setAttribute('aria-pressed',String(y===year)))
      const rows=units.filter(u=>!omit||u!==city).sort((a,b)=>b[year]-a[year])
      bars(9,rows.slice(0,10).map(u=>[u.name,u[year]]),false,false)
    }
    const stop=()=>{clearInterval(this.timer);this.timer=null;$('#play').textContent='▶ Lecture'}
    years.forEach(y=>$('#y'+y).onclick=()=>{stop();year=y;race()})
    toggle('omit',active=>{omit=active;race()})
    $('#play').onclick=()=>{
      if(this.timer) return stop()
      $('#play').textContent='Ⅱ Pause'
      year=2004
      race()
      this.timer=setInterval(()=>{year+=10;race();if(year===2024)stop()},1900)
    }
    const colors=['#204e92','#00826d','#c46c0d','#b73759']
    const defaults=['Settat','Ben Ahmed','El Borouj','Sidi Hajjaj']
    const options=[...units].sort((a,b)=>a.name.localeCompare(b.name,'fr'))
    $('#g10').innerHTML=`<div class="pick">${defaults.map((name,i)=>`<select aria-label="Territoire ${i+1}" style="border-left:5px solid ${colors[i]}">${options.map(u=>`<option ${u.name===name?'selected':''}>${u.name}</option>`).join('')}</select>`).join('')}</div><div id="lines"></div>`
    function graph(){
      const indexed=$('#index').getAttribute('aria-pressed')==='true'
      const rows=all('.pick select').map(s=>options[s.selectedIndex]).map(u=>[u.name,...years.map(y=>indexed?100*u[y]/u[2004]:u[y])])
      const values=rows.flatMap(r=>r.slice(1))
      const floor=indexed?Math.min(...values)-5:0
      const ceiling=Math.max(...values)+1
      const y=v=>175-(v-floor)/(ceiling-floor)*150
      const ticks=Array.from({length:4},(_,i)=>floor+i*(ceiling-floor)/3)
      $('#lines').innerHTML=`<svg viewBox="0 0 500 210" role="img" aria-label="Trajectoires des quatre unités">${ticks.map(v=>`<path d="M80 ${y(v)}H470" stroke="#dae3ef"/><text x="0" y="${y(v)+4}">${fmt(v)}</text>`).join('')}
      ${years.map((yr,i)=>`<text x="${65+190*i}" y="202">${yr}</text>`).join('')}
      ${rows.map(([label,...vs],i)=>`<g stroke="${colors[i]}" stroke-width="3" fill="white"><polyline fill="none" points="${vs.map((v,j)=>[80+190*j,y(v)].join(',')).join(' ')}"/>${vs.map((v,j)=>`<circle cx="${80+190*j}" cy="${y(v)}" r="4"><title>${label} · ${years[j]} · ${fmt(v,indexed?1:0)}</title></circle>`).join('')}</g>`).join('')}</svg>`+tab(rows.map(([name,...vs])=>[name,...vs.map(v=>fmt(v,indexed?1:0))]),[indexed?'Indice':'Habitants',...years])
    }
    all('.pick select').forEach(s=>s.onchange=graph)
    toggle('index',graph)
    $('#g11').innerHTML=`<p>En 2004, la somme des 49 unités atteint 595 166 habitants. Le total légal provincial retenu est de 595 165. L’écart d’une personne est conservé.</p><p>Les classements comparent 2024 à 2004. Le taux de variation rapporte l’écart à l’effectif initial. Les centres urbains sont distincts des communes rurales dont ils portent le nom.</p><a href="https://public.tableau.com/views/volutiondmographiqueprojetanalysededonne/Settat20ansdvolutiondmographique20042024" target="_blank" rel="noreferrer">Consulter la publication Tableau ↗</a>`
    const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    function search(){
      const rows=units.filter(u=>normalize(u.name).includes(normalize($('input').value))&&(!$('#filter').value||group(u)===$('#filter').value))
      rows.sort((a,b)=>[b[2024]-a[2024],gain(b)-gain(a),rate(b)-rate(a),a.name.localeCompare(b.name,'fr')][$('#sort').selectedIndex])
      $('output').textContent=rows.length+' / 49'
      $('#c12 tbody').innerHTML=rows.map(u=>`<tr><td>${u.name}</td>${years.map(y=>`<td>${fmt(u[y])}</td>`).join('')}<td>${signed(gain(u))}</td><td>${signed(rate(u),true)}</td><td>${fmt(u.households)}</td><td>${group(u)}</td></tr>`).join('')
    }
    all('#c12 input,#c12 select').forEach(el=>el.oninput=search)
    search()
    let current=1
    const go = n => {
      stop()
      if(n===0||n===12) this.classList.remove('jury')
      const jury=this.classList.contains('jury')
      current=n
      $('#jump').value=String(n)
      $('#pager').hidden=!jury
      $('#jury').textContent=jury?'Quitter le jury':'Mode jury'
      all('article').forEach(a=>a.hidden=jury&&a.id!=='c'+n)
      $('#prev').disabled=n<=1
      $('#next').disabled=n>=11
      $('#pager b').textContent=n+' / 11'
      ;(n&&!jury?$('#c'+n):this).scrollIntoView({block:'start'})
    }
    $('#jury').onclick=()=>{this.classList.toggle('jury');go(current>0&&current<=11?current:1)}
    $('#prev').onclick=()=>go(current-1)
    $('#next').onclick=()=>go(current+1)
    $('#jump').onchange=e=>go(Number(e.target.value))
    $('#home').onclick=()=>go(0)
    $('#start').onclick=()=>go(1)
    for(const n of [1,4,9,12]) $('#a'+n).onclick=()=>go(n)
    this.observer=new IntersectionObserver(entries=>{
      for(const e of entries) if(e.isIntersecting&&!this.classList.contains('jury')){
        current=Number(e.target.id.slice(1)||0)
        $('#jump').value=String(current)
      }
    },{rootMargin:'-12% 0px -65% 0px'})
    all('article,header').forEach(x=>this.observer.observe(x))
  }
  disconnectedCallback(){clearInterval(this.timer);this.observer?.disconnect()}
}
customElements.define('settat-recit',SettatRecit)
