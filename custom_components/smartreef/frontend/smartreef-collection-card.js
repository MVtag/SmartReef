/* SmartReef Collection Card v0.2.0 alpha. No external dependencies. */
(() => {
  const TAG = 'smartreef-collection-card';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels = {
    da:{title:'My Reef Collection', fish:'Fisk', coral:'Koraller', invertebrate:'Hvirvelløse', other:'Øvrige', all:'Alle', active:'I akvariet', quarantine:'Karantæne', sold:'Solgt', deceased:'Død', refresh:'Opdatér', add:'Tilføj dyr', spent:'Samlet købspris', purchases:'Køb', demo:'Demotilstand', empty:'Ingen dyr i denne kategori.', loading:'Henter samling…', error:'Kunne ikke hente data', species:'Latinsk artsnavn', common:'Dansk navn', name:'Individnavn', category:'Kategori', quantity:'Antal', date:'Købsdato', price:'Samlet pris (DKK)', shop:'Forhandler', notes:'Noter', cancel:'Annuller', save:'Gem', saving:'Gemmer…', unknown:'Ukendt pris', aquarium:'Akvarie-ID (valgfrit ved ét akvarium)', heading:'Kortets titel', saved:'Registrering gemt', saveFailed:'Kunne ikke gemme', retry:'Prøv igen', history:'Alle registreringer', onlyActive:'Kun aktive', notSaved:'Gemning kunne ikke bekræftes. Kontrollér samlingen inden du prøver igen.'},
    en:{title:'My Reef Collection', fish:'Fish', coral:'Corals', invertebrate:'Invertebrates', other:'Other', all:'All', active:'In aquarium', quarantine:'Quarantine', sold:'Sold', deceased:'Deceased', refresh:'Refresh', add:'Add livestock', spent:'Total purchase cost', purchases:'Purchases', demo:'Demo mode', empty:'No livestock in this category.', loading:'Loading collection…', error:'Unable to load collection', species:'Scientific name', common:'Common name', name:'Individual name', category:'Category', quantity:'Quantity', date:'Purchase date', price:'Total price (DKK)', shop:'Shop', notes:'Notes', cancel:'Cancel', save:'Save', saving:'Saving…', unknown:'Unknown price', aquarium:'Aquarium ID (optional for one aquarium)', heading:'Card title', saved:'Record saved', saveFailed:'Unable to save', retry:'Retry', history:'All records', onlyActive:'Active only', notSaved:'Save could not be confirmed. Check the collection before retrying.'}
  };
  const categories=['fish','coral','invertebrate','other'];
  const icons={fish:'mdi:fish',coral:'mdi:flower',invertebrate:'mdi:snail',other:'mdi:star-four-points'};
  const dateToday=()=>{ const now=new Date(); return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'); };
  class SmartReefCollectionCard extends HTMLElement {
    constructor(){
      super(); this.attachShadow({mode:'open'}); this._filter='all'; this._history=false;
      this._data=null; this._open=new Set(); this._loading=false; this._formOpen=false;
      this._error=''; this._notice=''; this._busy=false; this._generation=0;
    }
    static getStubConfig(){return {type:'custom:'+TAG,title:'My Reef Collection'};}
    static getConfigElement(){return document.createElement('smartreef-collection-card-editor');}
    getCardSize(){return 5;}
    getGridOptions(){return {columns:12,min_columns:6,rows:'auto'};}
    get locale(){return (this._hass?.language || 'en').startsWith('da')?'da-DK':'en-GB';}
    get t(){return labels[this.locale==='da-DK'?'da':'en'];}
    setConfig(config){
      if(!config || typeof config !== 'object') throw new Error('Invalid SmartReef card configuration');
      const changed=this._config?.aquarium_id!==config.aquarium_id;
      this._config={...config};
      if(changed){this._generation++;this._data=null;this._loading=false;this._formOpen=false;this._open.clear();this._error='';}
      if(this.isConnected && this._hass && !this._data) this.load(); else this.render();
    }
    set hass(hass){
      this._hass=hass;
      if(this.isConnected && this._config && !this._data && !this._loading && !this._error) this.load();
    }
    connectedCallback(){
      this.render();
      if(this._config && this._hass) this.load();
      if(!this._timer) this._timer=setInterval(()=>{if(!this._formOpen&&!this._busy&&!this._loading&&this.isConnected) this.load(true);},30000);
    }
    disconnectedCallback(){clearInterval(this._timer);this._timer=null;}
    async action(service,data={}){
      const aquarium=this._config?.aquarium_id || this._data?.aquarium_id;
      const result=await this._hass.callWS({type:'call_service',domain:'smartreef',service,
        service_data:{...data,...(aquarium?{aquarium_id:aquarium}:{})},return_response:true});
      if(!result || !result.response) throw new Error('Missing SmartReef response');
      return result.response;
    }
    async load(quiet=false){
      if(!this._hass || !this._config || this._loading || this._busy || this._formOpen) return;
      this._loading=true; const generation=this._generation;
      if(!quiet || !this._data) this.render();
      try{
        const data=await this.action('get_collection');
        if(generation!==this._generation)return;
        if(!Array.isArray(data.records)||!data.summary) throw new Error('Invalid collection response');
        this._data=data; this._error='';
      }catch(e){if(generation===this._generation)this._error=e?.message||String(e);}
      finally{if(generation===this._generation){this._loading=false;if(!this._formOpen)this.render();}}
    }
    money(ore){return ore==null?this.t.unknown:new Intl.NumberFormat(this.locale,{style:'currency',currency:'DKK',maximumFractionDigits:2}).format(ore/100);}
    date(value){const d=new Date(value+'T12:00:00');return isNaN(d.getTime())?value:new Intl.DateTimeFormat(this.locale,{day:'numeric',month:'long',year:'numeric'}).format(d);}
    groups(){
      const grouped=new Map();
      for(const r of this._data?.records||[]){
        if(this._filter!=='all'&&r.category!==this._filter)continue;
        if(!this._history&&r.status!=='active')continue;
        const key=r.species_key||String(r.species).toLowerCase();
        if(!grouped.has(key))grouped.set(key,[]);
        grouped.get(key).push(r);
      }
      return [...grouped.entries()].sort((a,b)=>a[1][0].species.localeCompare(b[1][0].species,this.locale));
    }
    render(){
      if(!this.shadowRoot || !this._config || this._formOpen)return;
      const t=this.t, summary=this._data?.summary;
      const styles='<style>:host{display:block;color:var(--primary-text-color);font-family:inherit}ha-card{overflow:hidden;background:var(--ha-card-background,var(--card-background-color,#101d2d))}.wrap{padding:16px;display:grid;gap:14px}.top,.line,.actions{display:flex;align-items:center;gap:10px;justify-content:space-between}.top h2{margin:0;font-size:21px;letter-spacing:-.4px}.sub{color:var(--secondary-text-color);font-size:12px}.accent{color:#55bedf}.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.stat{background:rgba(62,157,191,.1);border:1px solid rgba(62,157,191,.2);padding:10px 4px;text-align:center;border-radius:12px;min-width:0}.stat strong{display:block;font-size:21px}.stat small{font-size:10px;overflow-wrap:anywhere}.tabs{display:flex;gap:5px;flex-wrap:wrap}button,select,input,textarea{font:inherit;color:inherit}button{border:1px solid var(--divider-color,#37516a);background:transparent;padding:9px 10px;border-radius:10px;cursor:pointer}button:disabled{opacity:.55;cursor:default}button:focus-visible,summary:focus-visible,input:focus-visible{outline:2px solid #55bedf;outline-offset:2px}.selected,.primary{background:#176988;color:white;border-color:#176988}.primary{width:100%;font-weight:600}.group{border-radius:14px;border:1px solid var(--divider-color,#37516a);overflow:hidden}.group summary{list-style:none;padding:14px;cursor:pointer;display:flex;align-items:center;gap:12px;background:rgba(62,157,191,.09)}.group summary::-webkit-details-marker{display:none}.group summary:after{content:"＋";margin-left:auto}.group[open] summary:after{content:"−"}.icon{width:42px;height:42px;border-radius:12px;background:rgba(62,157,191,.15);display:grid;place-items:center;color:#55bedf;flex-shrink:0}.grow{flex:1;min-width:0;overflow-wrap:anywhere}.group-title{font-size:16px;font-weight:600}.record{padding:12px 14px;border-top:1px solid var(--divider-color,#37516a);display:grid;gap:5px}.record strong{overflow-wrap:anywhere}.record .price{white-space:nowrap}.notice{color:#55bedf}.error{color:var(--error-color,#e55);overflow-wrap:anywhere}.form{display:grid;gap:10px}.form label{display:grid;gap:4px;font-size:12px;color:var(--secondary-text-color)}.form input,.form select,.form textarea{box-sizing:border-box;width:100%;min-width:0;border:1px solid var(--divider-color,#37516a);border-radius:8px;padding:10px;background:var(--card-background-color);color:var(--primary-text-color);font-size:15px}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.demo{font-size:12px;color:#d9a74f}.total{padding:12px;background:rgba(62,157,191,.09);border-radius:12px}.total strong{font-size:20px}.history{font-size:12px}.notes{white-space:pre-wrap;overflow-wrap:anywhere}</style>';
      let html=styles+'<ha-card><div class="wrap"><div class="top"><div><h2>'+esc(this._config.title||t.title)+'</h2><div class="sub">SMARTREEF · COLLECTION</div></div><button id="refresh" aria-label="'+esc(t.refresh)+'" title="'+esc(t.refresh)+'" '+(this._loading?'disabled':'')+'><ha-icon icon="mdi:refresh"></ha-icon></button></div>';
      if(this._data?.demo_mode)html+='<div class="demo"><ha-icon icon="mdi:flask-outline"></ha-icon> '+esc(t.demo)+'</div>';
      if(this._error)html+='<div class="error" role="alert">'+esc(t.error)+': '+esc(this._error)+'</div>';
      if(this._notice)html+='<div class="notice" role="status">'+esc(this._notice)+'</div>';
      if(!summary){html+='<div class="sub">'+esc(this._error?'':t.loading)+'</div></div></ha-card>';this.shadowRoot.innerHTML=html;this.shadowRoot.getElementById('refresh')?.addEventListener('click',()=>this.load());return;}
      html+='<div class="stats">'+categories.map(k=>'<div class="stat"><ha-icon class="accent" icon="'+icons[k]+'"></ha-icon><strong>'+esc(summary.counts[k]||0)+'</strong><small>'+esc(t[k])+'</small></div>').join('')+'</div>';
      html+='<div class="tabs">'+['all',...categories].map(k=>'<button data-filter="'+k+'" class="'+(this._filter===k?'selected':'')+'" aria-pressed="'+(this._filter===k)+'">'+esc(t[k])+'</button>').join('')+'</div><label class="history"><input id="history" type="checkbox" '+(this._history?'checked':'')+'> '+esc(t.history)+'</label>';
      const groups=this.groups();
      for(const [key,items] of groups){
        const first=items.find(r=>r.common_name)||items[0], count=items.reduce((s,r)=>s+r.quantity,0), cost=items.reduce((s,r)=>s+(r.price_ore||0),0), unknown=items.filter(r=>r.price_ore==null).length;
        html+='<details class="group" data-key="'+esc(key)+'" '+(this._open.has(key)?'open':'')+'><summary><div class="icon"><ha-icon icon="'+(icons[first.category]||icons.other)+'"></ha-icon></div><div class="grow"><div class="group-title">'+esc(first.common_name||first.species)+'</div><div class="sub"><i>'+esc(first.species)+'</i></div><div class="sub">'+items.length+' '+esc(t.purchases)+' · '+esc(this.money(cost))+(unknown?' + '+unknown+' '+esc(t.unknown):'')+'</div></div><strong>'+count+'</strong></summary>';
        for(const r of [...items].sort((a,b)=>String(a.purchase_date).localeCompare(String(b.purchase_date)))){
          html+='<div class="record"><div class="line"><strong>'+esc(r.name||r.common_name||r.species)+' × '+esc(r.quantity)+'</strong><strong class="price">'+esc(this.money(r.price_ore))+'</strong></div><div class="sub">'+esc(this.date(r.purchase_date))+(r.shop?' · '+esc(r.shop):'')+'</div><div class="sub">'+esc(t[r.status]||r.status)+'</div>'+(r.notes?'<div class="notes">'+esc(r.notes)+'</div>':'')+'</div>';
        }html+='</details>';
      }
      if(!groups.length)html+='<div class="sub">'+esc(t.empty)+'</div>';
      html+='<div class="line total"><div><div class="sub">'+esc(t.spent)+'</div>'+(summary.unknown_prices?'<small>'+esc(summary.unknown_prices)+' · '+esc(t.unknown)+'</small>':'')+'</div><strong>'+esc(this.money(summary.spent_ore))+'</strong></div><button class="primary" id="add"><ha-icon icon="mdi:plus"></ha-icon> '+esc(t.add)+'</button></div></ha-card>';
      this.shadowRoot.innerHTML=html;
      this.shadowRoot.getElementById('refresh').onclick=()=>this.load();
      this.shadowRoot.getElementById('history').onchange=e=>{this._history=e.target.checked;this.render();};
      this.shadowRoot.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{this._filter=b.dataset.filter;this.render();});
      this.shadowRoot.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)this._open.add(d.dataset.key);else this._open.delete(d.dataset.key);}));
      this.shadowRoot.getElementById('add').onclick=()=>this.showForm();
    }
    showForm(){
      if(this._busy||!this._data)return;this._formOpen=true;
      const t=this.t, wrap=this.shadowRoot.querySelector('.wrap');
      const field=(n,label,attrs='')=>'<label>'+esc(label)+'<input name="'+n+'" '+attrs+'></label>';
      wrap.innerHTML='<div class="top"><h2>'+esc(t.add)+'</h2><button id="cancel">'+esc(t.cancel)+'</button></div><form class="form">'+field('species',t.species,'required maxlength="150"')+field('common_name',t.common)+field('name',t.name)+'<div class="fields"><label>'+esc(t.category)+'<select name="category">'+categories.map(k=>'<option value="'+k+'">'+esc(t[k])+'</option>').join('')+'</select></label>'+field('quantity',t.quantity,'type="number" min="1" max="10000" value="1" required')+field('purchase_date',t.date,'type="date" value="'+dateToday()+'" required')+field('price_dkk',t.price,'type="number" min="0" max="10000000" step="0.01"')+'</div>'+field('shop',t.shop)+'<label>'+esc(t.notes)+'<textarea name="notes" rows="3"></textarea></label><div id="formerror" class="error" role="alert"></div><button type="submit" class="primary" id="save">'+esc(t.save)+'</button></form>';
      wrap.querySelector('#cancel').onclick=()=>{if(!this._busy){this._formOpen=false;this.render();}};
      const form=wrap.querySelector('form');
      form.onsubmit=async e=>{
        e.preventDefault();if(this._busy||!form.reportValidity())return;
        const data=Object.fromEntries(new FormData(form));data.species=data.species.trim();data.quantity=Number(data.quantity);
        if(!data.species){wrap.querySelector('#formerror').textContent=t.species;return;}
        if(data.price_dkk==='')delete data.price_dkk;else data.price_dkk=Number(data.price_dkk);
        this._busy=true;const save=wrap.querySelector('#save');save.disabled=true;save.textContent=t.saving;wrap.querySelector('#cancel').disabled=true;
        try{
          await this.action('add_livestock',data);
          this._formOpen=false;this._notice=t.saved;this._busy=false;this.render();await this.load();
        }catch(e){
          this._busy=false;wrap.querySelector('#formerror').textContent=t.notSaved+' '+(e?.message||String(e));save.disabled=true;wrap.querySelector('#cancel').disabled=false;
        }
      };
    }
  }
  class SmartReefEditor extends HTMLElement {
    constructor(){super();this.attachShadow({mode:'open'});}
    setConfig(config){this._config={...config};this.render();}
    set hass(hass){this._hass=hass;if(!this.shadowRoot.querySelector('input'))this.render();}
    render(){
      if(!this._config)return;
      const t=labels[(this._hass?.language||'en').startsWith('da')?'da':'en'];
      const ids=[...new Set(Object.values(this._hass?.states||{}).filter(s=>s.attributes?.aquarium_id&&typeof s.attributes.demo_mode==='boolean').map(s=>s.attributes.aquarium_id))];
      this.shadowRoot.innerHTML='<style>label{display:grid;gap:5px;margin:12px 0;font:inherit;color:var(--primary-text-color)}input{font:inherit;padding:10px;background:var(--card-background-color);color:inherit;border:1px solid var(--divider-color);border-radius:8px}</style><label>'+esc(t.heading)+'<input id="title" value="'+esc(this._config.title||'')+'"></label><label>'+esc(t.aquarium)+'<input id="aquarium_id" list="aquariums" value="'+esc(this._config.aquarium_id||'')+'"><datalist id="aquariums">'+ids.map(id=>'<option value="'+esc(id)+'"></option>').join('')+'</datalist></label>';
      this.shadowRoot.querySelectorAll('input').forEach(input=>input.onchange=()=>{
        const config={...this._config};if(input.value.trim())config[input.id]=input.value.trim();else delete config[input.id];
        this._config=config;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config},bubbles:true,composed:true}));
      });
    }
  }
  if(!customElements.get('smartreef-collection-card-editor'))customElements.define('smartreef-collection-card-editor',SmartReefEditor);
  if(!customElements.get(TAG))customElements.define(TAG,SmartReefCollectionCard);
  window.customCards=window.customCards||[];
  if(!window.customCards.some(card=>card.type===TAG))window.customCards.push({type:TAG,name:'My Reef Collection',description:'SmartReef livestock, purchases and individual profiles',preview:true});
})();
