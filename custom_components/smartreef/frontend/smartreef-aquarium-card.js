/* SmartReef Live Aquarium & Sump v0.9.0. Read-only Lovelace visualization. */
(()=>{
const TAG='smartreef-aquarium-card';
const ROLES=[{"key":"temperature","da":"Temperatur","en":"Temperature","kind":"metric","units":["°C","°F","K"],"icon":"mdi:thermometer"},{"key":"salinity","da":"Saltholdighed","en":"Salinity","kind":"metric","units":["ppt","‰","PSU","sg"],"icon":"mdi:water-percent"},{"key":"ph","da":"pH","en":"pH","kind":"metric","units":["","pH"],"icon":"mdi:flask-outline"},{"key":"display_level","da":"Vandstand · akvarium","en":"Water level · display","kind":"metric","units":["%","mm","cm","m"],"icon":"mdi:waves-arrow-up"},{"key":"sump_level","da":"Vandstand · sump","en":"Water level · sump","kind":"metric","units":["%","mm","cm","m"],"icon":"mdi:waves"},{"key":"ato_level","da":"Ferskvandsbeholder","en":"Freshwater reservoir","kind":"metric","units":["%","ml","mL","L","l","mm","cm","m"],"icon":"mdi:water-outline"},{"key":"return_flow","da":"Returflow","en":"Return flow","kind":"metric","units":["L/h","l/h","L/min","l/min","m³/h"],"icon":"mdi:water-pump"},{"key":"power","da":"Samlet effekt","en":"Total power","kind":"metric","units":["W","kW"],"icon":"mdi:flash"},{"key":"energy","da":"Energi · målerstand","en":"Energy · meter reading","kind":"metric","units":["Wh","kWh","MWh"],"icon":"mdi:lightning-bolt-outline"},{"key":"return_pump","da":"Returpumpe","en":"Return pump","kind":"device","units":[],"icon":"mdi:pump"},{"key":"circulation_1","da":"Cirkulationspumpe 1","en":"Circulation pump 1","kind":"device","units":[],"icon":"mdi:fan"},{"key":"circulation_2","da":"Cirkulationspumpe 2","en":"Circulation pump 2","kind":"device","units":[],"icon":"mdi:fan"},{"key":"skimmer","da":"Skummer","en":"Skimmer","kind":"device","units":[],"icon":"mdi:air-filter"},{"key":"filter","da":"Filter","en":"Filter","kind":"device","units":[],"icon":"mdi:filter-outline"},{"key":"light_1","da":"ReefLED / lys 1","en":"ReefLED / light 1","kind":"device","units":[],"icon":"mdi:lightbulb-outline"},{"key":"light_2","da":"ReefLED / lys 2","en":"ReefLED / light 2","kind":"device","units":[],"icon":"mdi:lightbulb-outline"},{"key":"heater","da":"Varme","en":"Heater","kind":"device","units":[],"icon":"mdi:radiator"},{"key":"cooler","da":"Køling","en":"Cooling","kind":"device","units":[],"icon":"mdi:snowflake"},{"key":"ato","da":"ATO · efterfyldning","en":"ATO · top-up","kind":"device","units":[],"icon":"mdi:water-pump"}];
const L={
 da:{title:'SmartReef Live Aquarium',demo:'DEMO · Simulerede værdier – ikke dit akvarium',live:'LIVE · Home Assistant-entiteter',unknown:'Ukendt',unavailable:'Utilgængelig',notSet:'Ikke tilknyttet',badUnit:'Ukendt eller forkert enhed',unsupported:'Ikke understøttet tilstand',on:'Signal til',off:'Signal fra',active:'Aktiv',inactive:'Inaktiv',metric:'Vand & energi',equipment:'Udstyr',display:'Akvarium',sump:'Sump',overflow:'Overløb',return:'Retur',filter:'Filter',skimmer:'Skummer',ato:'ATO',heater:'Varme',cooler:'Køling',waterLine:'Skematisk vandstand',legend:'Animation følger tilknyttede til/fra-signaler. Den bekræfter ikke fysisk vandflow, vandstand eller sikker drift.',empty:'Tilknyt entiteter i kortets visuelle editor. Ukendte værdier vises uden animation.',readOnly:'Kun visning – ingen styring af udstyr.',updated:'Seneste HA-opdatering',settings:'Kortets titel',model:'Akvariemodel / navn',demoSetting:'Vis simulerede demoværdier',animate:'Animér signaler',editorHelp:'Vælg en sensor til målinger og et til/fra-signal til udstyr. Et relæsignal er ikke bevis for, at pumpen faktisk kører. Felter kan efterlades tomme.',source:'Entitet',metrics:'Målesensorer',devices:'Udstyrssignaler',demoEdit:'Demotilstand ignorerer alle tilknyttede entiteter.',freshwater:'Ferskvand',status:'Signalstatus'},
 en:{title:'SmartReef Live Aquarium',demo:'DEMO · Simulated values – not your aquarium',live:'LIVE · Home Assistant entities',unknown:'Unknown',unavailable:'Unavailable',notSet:'Not configured',badUnit:'Unknown or incorrect unit',unsupported:'Unsupported state',on:'Signal on',off:'Signal off',active:'Active',inactive:'Inactive',metric:'Water & energy',equipment:'Equipment',display:'Display tank',sump:'Sump',overflow:'Overflow',return:'Return',filter:'Filter',skimmer:'Skimmer',ato:'ATO',heater:'Heater',cooler:'Cooling',waterLine:'Schematic water level',legend:'Animation follows configured on/off signals. It does not confirm physical flow, water level or safe operation.',empty:'Map entities in the visual card editor. Unknown values are displayed without animation.',readOnly:'Display only – no equipment control.',updated:'Latest HA update',settings:'Card title',model:'Aquarium model / name',demoSetting:'Show simulated demo values',animate:'Animate signals',editorHelp:'Choose sensors for measurements and on/off signals for equipment. A relay signal is not proof that the pump is running. Fields may be left blank.',source:'Entity',metrics:'Measurement sensors',devices:'Equipment signals',demoEdit:'Demo mode ignores all mapped entities.',freshwater:'Freshwater',status:'Signal status'}
};
const DEMO={temperature:[25.1,'°C'],salinity:[35,'ppt'],ph:[8.2,'pH'],display_level:[82,'%'],sump_level:[68,'%'],ato_level:[62,'%'],return_flow:[1200,'L/h'],power:[94,'W'],energy:[12.4,'kWh'],return_pump:'on',circulation_1:'on',circulation_2:'on',skimmer:'on',filter:'on',light_1:'on',light_2:'on',heater:'off',cooler:'off',ato:'off'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roleByKey=key=>ROLES.find(r=>r.key===key);
const allowed=(role,id)=>typeof id==='string'&&(role.kind==='metric'?/^sensor\.[a-z0-9_]+$/:/^(sensor|binary_sensor|switch|light|fan)\.[a-z0-9_]+$/).test(id);
function readRole(role,config,hass){
 if(config.demo_mode===true){
  const v=DEMO[role.key];
  return role.kind==='metric'?{status:'value',value:v[0],unit:v[1],demo:true}:{status:v,demo:true};
 }
 const id=config.entities?.[role.key];
 if(!id)return {status:'notSet'};
 if(!allowed(role,id))return {status:'unsupported',id};
 const s=hass?.states?.[id];
 if(!s)return {status:'unavailable',id};
 const base={id,updated:s.last_updated};
 if(s.state==='unavailable')return {...base,status:'unavailable'};
 if(s.state==='unknown'||s.state==null||s.state==='')return {...base,status:'unknown'};
 if(role.kind==='device')return {...base,status:s.state==='on'||s.state==='off'?s.state:'unsupported'};
 const unit=String(s.attributes?.unit_of_measurement??'').trim();
 if(!role.units.includes(unit))return {...base,status:'badUnit'};
 const n=Number(s.state);
 if(typeof s.state!=='string'||!s.state.trim()||!Number.isFinite(n)||(unit==='%'&&(n<0||n>100)))return {...base,status:'unknown'};
 return {...base,status:'value',value:n,unit};
}
function picture(r,t,animate){
 const on=k=>r[k]?.status==='on';
 const flow=on('return_pump')&&animate?'flow':'';
 const circ1=on('circulation_1')&&animate?'flow':'',circ2=on('circulation_2')&&animate?'flow':'';
 const light=on('light_1')||on('light_2');
 const line=k=>on(k)?'#51c8a9':r[k]?.status==='off'?'#7891a4':'#687582';
 const lamp=(x,k)=>'<rect x="'+x+'" y="13" width="72" height="10" rx="4" fill="'+line(k)+'"/><path d="M'+(x+10)+' 24 L'+(x-12)+' 75 H'+(x+84)+' L'+(x+62)+' 24Z" fill="#67cfff" opacity="'+(on(k)?'.24':'0')+'"/>';
 const pump=(x,y,k)=>'<g><rect x="'+x+'" y="'+y+'" width="25" height="31" rx="5" fill="#1e3344" stroke="'+line(k)+'" stroke-width="2"/><circle cx="'+(x+12.5)+'" cy="'+(y+15)+'" r="7" stroke="'+line(k)+'" fill="none"/><path d="M'+(x+8)+' '+(y+10)+'l9 10m0 -10l-9 10" stroke="'+line(k)+'" stroke-width="1.5"/></g>';
 const label=(x,y,v)=>'<text x="'+x+'" y="'+y+'" class="label" text-anchor="middle">'+esc(v)+'</text>';
 const level=(k,x,y,w)=>{const a=r[k];if(a?.status!=='value'||a.unit!=='%')return '';return '<rect x="'+x+'" y="'+(y+40-40*a.value/100)+'" width="'+w+'" height="'+(40*a.value/100)+'" fill="#399aca" opacity=".55"/>';};
 return '<svg class="aquarium" viewBox="0 0 640 490" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(t.display+' / '+t.sump)+'">'+
 '<defs><linearGradient id="ocean" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#1b7198" stop-opacity=".82"/><stop offset="1" stop-color="#09273f" stop-opacity=".92"/></linearGradient><linearGradient id="cabinet" x1="0" x2="1"><stop stop-color="#e9edf0"/><stop offset="1" stop-color="#bccad3"/></linearGradient></defs>'+
 '<rect x="14" y="34" width="612" height="232" rx="9" fill="#0b2337" stroke="#7199b5" stroke-width="2"/><rect x="18" y="57" width="604" height="205" rx="4" fill="url(#ocean)"/>'+
 '<path d="M18 57 Q52 52 86 57 T154 57 T222 57 T290 57 T358 57 T426 57 T494 57 T562 57 T622 57" fill="none" stroke="#66c9ee" stroke-width="2"/>'+
 lamp(156,'light_1')+lamp(406,'light_2')+
 '<path d="M20 249 Q135 232 240 247 T445 242 T620 248 V262 H20Z" fill="#c6b398" opacity=".82"/>'+
 '<path d="M87 244 L103 205 138 194 155 150 184 163 204 211 242 244Z M265 247 L290 201 326 207 341 172 383 185 403 247Z M434 247 L453 217 490 207 514 171 544 199 564 246Z" fill="#526c77" stroke="#78939c" stroke-width="2"/>'+
 '<g fill="none" stroke-linecap="round" stroke-width="5" opacity=".9"><path d="M149 177V139m0 16l-20 -17m20 9l18 -25" stroke="#dc9188"/><path d="M350 199v-42m0 15l-18 -14m18 4l16 -20" stroke="#9bc5a2"/><path d="M510 190v-32m0 14l-20 -22m20 13l20 -18" stroke="#c9a1d9"/></g>'+
 '<g fill="#e1a95e" opacity=".9"><path d="M258 117q22 -16 42 0q-20 16 -42 0l-12 8v-16Z"/><path d="M405 137q17 -12 32 0q-15 12 -32 0l-9 6v-12Z"/></g>'+
 pump(26,83,'circulation_1')+pump(589,103,'circulation_2')+
 '<path class="'+circ1+'" d="M54 98 C130 80 192 98 258 103" stroke="'+(on('circulation_1')?'#73d8f6':'#566b7a')+'" stroke-dasharray="7 9" opacity="'+(on('circulation_1')?'.95':'.25')+'" fill="none" stroke-width="3"/>'+
 '<path class="'+circ2+'" d="M585 118 C524 94 470 110 423 118" stroke="'+(on('circulation_2')?'#73d8f6':'#566b7a')+'" stroke-dasharray="7 9" opacity="'+(on('circulation_2')?'.95':'.25')+'" fill="none" stroke-width="3"/>'+
 '<rect x="280" y="40" width="80" height="39" rx="4" fill="#152938" stroke="#718a9a"/><path d="M289 44v20m10 -20v20m10 -20v20m10 -20v20m10 -20v20m10 -20v20m10 -20v20" stroke="#7796aa" stroke-width="2"/>'+
 '<rect x="14" y="274" width="612" height="208" rx="7" fill="url(#cabinet)"/><rect x="28" y="287" width="584" height="180" rx="7" fill="#102536"/>'+
 '<rect x="51" y="331" width="432" height="116" rx="5" fill="#142e43" stroke="#8ca7b7" stroke-width="2"/><path d="M54 389H480V444H54Z" fill="#267aa4" opacity=".6"/><path d="M54 389H480" stroke="#63c8e8" stroke-width="1.5"/>'+
 '<path d="M132 334v89m8 -55v76m166 -110v89m8 -55v76m78 -110v89m8 -55v76" stroke="#9bb6c5" stroke-width="2" opacity=".8"/>'+
 '<path d="M300 75V305H88V342" fill="none" stroke="#8b9fad" stroke-width="10" stroke-linejoin="round"/><path d="M300 75V305H88V342" fill="none" stroke="#435868" stroke-width="5" stroke-linejoin="round"/>'+
 '<path d="M448 422V291H562V57H542" fill="none" stroke="#8b9fad" stroke-width="10" stroke-linejoin="round"/><path d="M448 422V291H562V57H542" fill="none" stroke="#435868" stroke-width="5" stroke-linejoin="round"/>'+
 '<path class="'+flow+'" d="M448 422V291H562V57H542" fill="none" stroke="'+(on('return_pump')?'#71d9ff':'#8c9ca8')+'" opacity="'+(on('return_pump')?'1':'.22')+'" stroke-width="3" stroke-dasharray="8 12"/>'+
 '<g><rect x="72" y="349" width="40" height="60" rx="6" fill="#314e60" stroke="'+line('filter')+'" stroke-width="2"/><path d="M79 359h26m-26 8h26m-26 8h26m-26 8h26" stroke="#9db0b9"/></g>'+
 '<g><rect x="193" y="344" width="67" height="83" rx="18" fill="#26465c" stroke="'+line('skimmer')+'" stroke-width="2"/><rect x="202" y="330" width="49" height="20" rx="5" fill="#647b88" stroke="'+line('skimmer')+'"/><path d="M215 330V317H238V330" fill="none" stroke="#849ba8" stroke-width="3"/>'+
 (on('skimmer')?'<g class="'+(animate?'bubbles':'')+'" fill="#a5e5f7" opacity=".75"><circle cx="210" cy="391" r="4"/><circle cx="237" cy="375" r="3"/><circle cx="222" cy="405" r="4"/><circle cx="246" cy="396" r="2"/><circle cx="218" cy="362" r="3"/></g>':'')+'</g>'+
 '<rect x="331" y="397" width="47" height="9" rx="4" fill="'+line('heater')+'"/><rect x="331" y="411" width="47" height="9" rx="4" fill="'+line('cooler')+'"/>'+
 pump(435,406,'return_pump')+
 '<rect x="500" y="345" width="93" height="102" rx="6" fill="#1a3549" stroke="#9bb6c5" stroke-width="2"/><rect x="516" y="395" width="61" height="40" fill="#0e2638" stroke="#66879a"/>'+level('ato_level',516,395,61)+
 '<path d="M548 344V319H478V375" fill="none" stroke="'+line('ato')+'" stroke-width="3" stroke-dasharray="5 5" class="'+(on('ato')&&animate?'flow':'')+'"/>'+
 label(78,48,t.display)+label(319,91,t.overflow)+label(532,281,t.return)+label(85,322,t.filter)+label(226,309,t.skimmer)+label(355,384,t.heater)+label(355,435,t.cooler)+label(547,362,t.freshwater)+label(547,378,t.ato)+label(67,459,t.sump)+
 '<text x="605" y="254" text-anchor="end" class="label small">'+esc(t.waterLine)+'</text></svg>';
}
const CSS='<style>:host{display:block;color:var(--primary-text-color);font:inherit}ha-card{overflow:hidden}.wrap{padding:16px;display:grid;gap:14px}.top,.row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}h2,h3{margin:0}h2{font-size:21px}h3{font-size:16px}.sub{color:var(--secondary-text-color);font-size:12px;overflow-wrap:anywhere}.demo{color:var(--warning-color,#d89a39);font-size:12px;font-weight:600}.scene{border:1px solid var(--divider-color);border-radius:14px;background:#0a1d2c;padding:8px;overflow:hidden}.aquarium{width:100%;height:auto;display:block}.label{font:600 13px sans-serif;fill:#d7e8f4;paint-order:stroke;stroke:#0b2337;stroke-width:3px;stroke-linejoin:round}.label.small{font-size:11px}.flow{animation:smartreef-flow 1.4s linear infinite}.bubbles{animation:smartreef-bubble 2.4s ease-in-out infinite}@keyframes smartreef-flow{to{stroke-dashoffset:-40}}@keyframes smartreef-bubble{0%,100%{transform:translateY(3px);opacity:.5}50%{transform:translateY(-8px);opacity:1}}@media(prefers-reduced-motion:reduce){.flow,.bubbles{animation:none}}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px}.tile{border:1px solid var(--divider-color);border-radius:12px;padding:10px;display:grid;gap:6px;min-width:0;background:rgba(38,155,190,.05)}.tile strong{font-size:20px;overflow-wrap:anywhere}.tile ha-icon{color:#38aaca}.status{display:flex;align-items:center;gap:7px;min-width:0;overflow-wrap:anywhere}.dot{width:8px;height:8px;border-radius:50%;background:#7d8791;flex-shrink:0}.dot.on{background:#45af91}.dot.off{background:#7891a4}.dot.unavailable,.dot.badUnit,.dot.unsupported{background:#d89a39}.source{font-size:10px;overflow-wrap:anywhere;color:var(--secondary-text-color)}.device strong{font-size:14px}.device .status{font-size:12px}.muted{color:var(--secondary-text-color)}</style>';
class Card extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});}
 static getStubConfig(){return {type:'custom:'+TAG,title:'SmartReef Live Aquarium',model:'Aqua Medic Armatus 250 White',demo_mode:false,animate:true,entities:{}};}
 static getConfigElement(){return document.createElement(TAG+'-editor');}
 getCardSize(){return 11;}
 getGridOptions(){return {columns:12,min_columns:6,rows:'auto'};}
 get lang(){return this._hass?.language?.startsWith('da')?'da':'en';}
 get t(){return L[this.lang];}
 setConfig(c){if(!c||typeof c!=='object')throw Error('Invalid SmartReef aquarium config');this._config={...c,entities:{...(c.entities||{})}};this.render();}
 set hass(h){const old=this._hass;this._hass=h;if(!old||old.language!==h.language||ROLES.some(r=>{const id=this._config?.entities?.[r.key];return id&&old.states?.[id]!==h.states?.[id];}))this.render();}
 connectedCallback(){this.render();}
 fmt(v){return new Intl.NumberFormat(this.lang==='da'?'da-DK':'en-GB',{maximumFractionDigits:3}).format(v);}
 render(){if(!this._config)return;const t=this.t,c=this._config,readings=Object.fromEntries(ROLES.map(r=>[r.key,readRole(r,c,this._hass)]));
 let body='<div class="top"><div><h2>'+esc(c.title||t.title)+'</h2><div class="sub">'+esc(c.model||'')+'</div></div><ha-icon icon="mdi:fish"></ha-icon></div><div class="'+(c.demo_mode===true?'demo':'sub')+'">'+esc(c.demo_mode===true?t.demo:t.live)+'</div><div class="scene">'+picture(readings,t,c.animate!==false)+'</div><div class="sub">'+esc(t.legend)+'</div>';
 if(c.demo_mode!==true&&!ROLES.some(r=>c.entities?.[r.key]))body+='<div class="sub">'+esc(t.empty)+'</div>';
 body+='<h3>'+esc(t.metric)+'</h3><div class="grid">';
 for(const role of ROLES.filter(r=>r.kind==='metric')){const a=readings[role.key];body+='<div class="tile"><div class="row"><span class="sub">'+esc(role[this.lang])+'</span><ha-icon icon="'+role.icon+'"></ha-icon></div><strong>'+esc(a.status==='value'?this.fmt(a.value):'—')+(a.status==='value'?'<small class="sub"> '+esc(a.unit)+'</small>':'')+'</strong><div class="sub">'+esc(a.status==='value'?(a.demo?'DEMO':t.updated+': '+(a.updated?new Date(a.updated).toLocaleString(this.lang==='da'?'da-DK':'en-GB'):'—')):t[a.status]||t.unknown)+'</div>'+(a.id?'<div class="source">'+esc(a.id)+'</div>':'')+'</div>';}
 body+='</div><h3>'+esc(t.equipment)+'</h3><div class="grid">';
 for(const role of ROLES.filter(r=>r.kind==='device')){const a=readings[role.key];body+='<div class="tile device"><div class="row"><strong>'+esc(role[this.lang])+'</strong><ha-icon icon="'+role.icon+'"></ha-icon></div><div class="status"><span class="dot '+esc(a.status)+'"></span>'+esc(t[a.status]||t.unknown)+'</div>'+(a.id?'<div class="source">'+esc(a.id)+'</div>':'')+'</div>';}
 body+='</div><div class="sub">'+esc(t.readOnly)+'</div>';
 this.shadowRoot.innerHTML=CSS+'<ha-card><div class="wrap">'+body+'</div></ha-card>';
 }
}
class Editor extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});}
 setConfig(c){this._config={...c,entities:{...(c.entities||{})}};this.render();}
 set hass(h){const first=!this._hass;this._hass=h;if(first)this.render();}
 render(){if(!this._config)return;const lang=this._hass?.language?.startsWith('da')?'da':'en',t=L[lang],c=this._config;
 const fields=ROLES.map(r=>'<label>'+esc(r[lang])+'<input data-role="'+r.key+'" list="'+(r.kind==='metric'?'metric-entities':'device-entities')+'" placeholder="sensor.example" value="'+esc(c.entities?.[r.key]||'')+'"></label>');
 const ids=Object.keys(this._hass?.states||{}).sort(),options=kind=>ids.filter(id=>allowed({kind},id)).map(id=>'<option value="'+esc(id)+'">'+esc(this._hass.states[id]?.attributes?.friendly_name||'')+'</option>').join('');
 this.shadowRoot.innerHTML='<style>label{display:grid;gap:4px;margin:12px 0;color:var(--primary-text-color)}input:not([type=checkbox]){font:inherit;box-sizing:border-box;width:100%;padding:9px;border-radius:8px;background:var(--card-background-color);color:inherit;border:1px solid var(--divider-color)}small{color:var(--secondary-text-color)}h3{margin-top:20px}</style><label>'+esc(t.settings)+'<input data-config="title" value="'+esc(c.title||'')+'"></label><label>'+esc(t.model)+'<input data-config="model" value="'+esc(c.model||'')+'"></label><label><span><input type="checkbox" data-config="demo_mode" '+(c.demo_mode===true?'checked':'')+'> '+esc(t.demoSetting)+'</span></label><label><span><input type="checkbox" data-config="animate" '+(c.animate!==false?'checked':'')+'> '+esc(t.animate)+'</span></label><small>'+esc(t.editorHelp)+'</small><p><small>'+esc(t.demoEdit)+'</small></p><datalist id="metric-entities">'+options('metric')+'</datalist><datalist id="device-entities">'+options('device')+'</datalist><h3>'+esc(t.metrics)+'</h3>'+fields.filter((_,i)=>ROLES[i].kind==='metric').join('')+'<h3>'+esc(t.devices)+'</h3>'+fields.filter((_,i)=>ROLES[i].kind==='device').join('');
 this.shadowRoot.querySelectorAll('input').forEach(el=>el.onchange=()=>{const next={...this._config,entities:{...this._config.entities}};if(el.dataset.role){const role=roleByKey(el.dataset.role),id=el.value.trim();if(id&&!allowed(role,id)){el.setCustomValidity(t.unsupported);el.reportValidity();return;}el.setCustomValidity('');if(id)next.entities[role.key]=id;else delete next.entities[role.key];}else{const k=el.dataset.config;next[k]=el.type==='checkbox'?el.checked:el.value.trim();}this._config=next;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));});
 }
}
if(!customElements.get(TAG))customElements.define(TAG,Card);
if(!customElements.get(TAG+'-editor'))customElements.define(TAG+'-editor',Editor);
window.customCards=window.customCards||[];if(!window.customCards.some(c=>c.type===TAG))window.customCards.push({type:TAG,name:'SmartReef Live Aquarium',description:'Read-only live aquarium and sump schematic',preview:true});
})();
