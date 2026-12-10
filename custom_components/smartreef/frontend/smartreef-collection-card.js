/* SmartReef Collection Card v0.4.0 alpha. No external dependencies. */
(() => {
  const TAG = 'smartreef-collection-card';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels = {
    da:{title:'My Reef Collection', fish:'Fisk', coral:'Koraller', invertebrate:'Hvirvelløse', other:'Øvrige', all:'Alle', active:'I akvariet', quarantine:'Karantæne', sold:'Solgt', deceased:'Død', refresh:'Opdatér', add:'Tilføj dyr', spent:'Samlet købspris', purchases:'Køb', demo:'Demotilstand', empty:'Ingen dyr i denne kategori.', loading:'Henter samling…', error:'Kunne ikke hente data', species:'Latinsk artsnavn', common:'Dansk navn', name:'Individnavn', category:'Kategori', quantity:'Antal', date:'Købsdato', price:'Samlet pris (DKK)', shop:'Forhandler', notes:'Noter', cancel:'Annuller', save:'Gem', saving:'Gemmer…', unknown:'Ukendt pris', aquarium:'Akvarie-ID (valgfrit ved ét akvarium)', heading:'Kortets titel', saved:'Registrering gemt', saveFailed:'Kunne ikke gemme', retry:'Prøv igen', history:'Alle registreringer', onlyActive:'Kun aktive', notSaved:'Gemning kunne ikke bekræftes. Kontrollér samlingen inden du prøver igen.'},
    en:{title:'My Reef Collection', fish:'Fish', coral:'Corals', invertebrate:'Invertebrates', other:'Other', all:'All', active:'In aquarium', quarantine:'Quarantine', sold:'Sold', deceased:'Deceased', refresh:'Refresh', add:'Add livestock', spent:'Total purchase cost', purchases:'Purchases', demo:'Demo mode', empty:'No livestock in this category.', loading:'Loading collection…', error:'Unable to load collection', species:'Scientific name', common:'Common name', name:'Individual name', category:'Category', quantity:'Quantity', date:'Purchase date', price:'Total price (DKK)', shop:'Shop', notes:'Notes', cancel:'Cancel', save:'Save', saving:'Saving…', unknown:'Unknown price', aquarium:'Aquarium ID (optional for one aquarium)', heading:'Card title', saved:'Record saved', saveFailed:'Unable to save', retry:'Retry', history:'All records', onlyActive:'Active only', notSaved:'Save could not be confirmed. Check the collection before retrying.'}
  };
  const library=[
  {
    "species": "Amphiprion ocellaris",
    "da": "Klovnefisk",
    "en": "Ocellaris clownfish",
    "category": "fish",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Amphiprion_ocellaris01.JPG/960px-Amphiprion_ocellaris01.JPG",
    "author": "H. Zell",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "photoSource": "https://commons.wikimedia.org/wiki/File:Amphiprion_ocellaris01.JPG",
    "source": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-clown-fish/",
    "level": [
      "Begyndervenlig",
      "Beginner"
    ],
    "reef": [
      "Normalt reef safe",
      "Usually reef safe"
    ],
    "temperament": [
      "Kan forsvare sit territorium",
      "May defend its territory"
    ],
    "care": [
      "Varieret marint foder. Anemone er ikke nødvendig. Vælg helst opdrættede fisk.",
      "Varied marine food. An anemone is not required. Prefer captive-bred fish."
    ]
  },
  {
    "species": "Gramma loreto",
    "da": "Royal gramma",
    "en": "Royal gramma",
    "category": "fish",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Gramma_loreto_01.jpg/960px-Gramma_loreto_01.jpg",
    "author": "H. Zell",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "photoSource": "https://commons.wikimedia.org/wiki/File:Gramma_loreto_01.jpg",
    "source": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-basslets-dottybacks/",
    "level": [
      "Begyndervenlig",
      "Beginner"
    ],
    "reef": [
      "Normalt reef safe",
      "Usually reef safe"
    ],
    "temperament": [
      "Territorial omkring skjulested",
      "Territorial around shelter"
    ],
    "care": [
      "Sørg for huler og skjul i stenene samt varieret marint foder.",
      "Provide rock caves and shelters, and a varied marine diet."
    ]
  },
  {
    "species": "Nemateleotris magnifica",
    "da": "Ildkutling",
    "en": "Firefish",
    "category": "fish",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Nemateleotris_magnifica.jpg/500px-Nemateleotris_magnifica.jpg",
    "author": "Jenny (JennyHuang)",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "photoSource": "https://commons.wikimedia.org/wiki/File:Nemateleotris_magnifica.jpg",
    "source": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-jawfish-dartfish/",
    "level": [
      "Begyndervenlig med låg",
      "Beginner with lid"
    ],
    "reef": [
      "Normalt reef safe",
      "Usually reef safe"
    ],
    "temperament": [
      "Forsigtig; kan hoppe",
      "Shy; may jump"
    ],
    "care": [
      "Tætsluttende net eller låg, skjul og småt varieret foder. Undgå aggressive naboer.",
      "Secure mesh or lid, hiding places and small varied foods. Avoid aggressive tankmates."
    ]
  },
  {
    "species": "Lysmata amboinensis",
    "da": "Pudsereje",
    "en": "Skunk cleaner shrimp",
    "category": "invertebrate",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Lysmata_amboinensis_Shrimp.jpg/960px-Lysmata_amboinensis_Shrimp.jpg",
    "author": "Lonnie Huffman",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "photoSource": "https://commons.wikimedia.org/wiki/File:Lysmata_amboinensis_Shrimp.jpg",
    "source": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-invertebrates/how-to-look-after-marine-crustaceans/",
    "level": [
      "Moderat",
      "Moderate"
    ],
    "reef": [
      "Normalt reef safe",
      "Usually reef safe"
    ],
    "temperament": [
      "Fredelig; undgå rovdyr",
      "Peaceful; avoid predators"
    ],
    "care": [
      "Stabil saltholdighed, forsigtig tilvænning, skjul og passende foder. Undgå kobber.",
      "Stable salinity, careful acclimation, shelters and suitable food. Avoid copper."
    ]
  },
  {
    "species": "Euphyllia glabrescens",
    "da": "Torch-koral",
    "en": "Torch coral",
    "category": "coral",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Euphyllia_glabrescens_(Hard_coral)_with_polyps_extended.jpg/960px-Euphyllia_glabrescens_(Hard_coral)_with_polyps_extended.jpg",
    "author": "Nick Hobgood",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "photoSource": "https://commons.wikimedia.org/wiki/File:Euphyllia_glabrescens_(Hard_coral)_with_polyps_extended.jpg",
    "source": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/corals/how-to-look-after-large-polyp-stony-corals/",
    "level": [
      "Moderat",
      "Moderate"
    ],
    "reef": [
      "Kan stikke nabokoraller",
      "May sting nearby corals"
    ],
    "temperament": [
      "LPS med lange tentakler",
      "LPS with long tentacles"
    ],
    "care": [
      "Stabile vandværdier, passende lys og indirekte strøm. Hold afstand til andre koraller.",
      "Stable water chemistry, suitable light and indirect flow. Allow space from other corals."
    ]
  },
  {
    "species": "Paracanthurus hepatus",
    "da": "Paletkirurg",
    "en": "Regal blue tang",
    "category": "fish",
    "aliases": [
      "Dory",
      "Dorry",
      "Blue tang",
      "Hippo tang",
      "Palette surgeonfish",
      "Palette tang",
      "Paletkirurgfisk"
    ],
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Paracanthurus_hepatus_-_Wilhelma_01.jpg/960px-Paracanthurus_hepatus_-_Wilhelma_01.jpg",
    "author": "H. Zell",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "photoSource": "https://commons.wikimedia.org/wiki/File:Paracanthurus_hepatus_-_Wilhelma_01.jpg",
    "source": "https://www.qualitymarine.com/quality-marine/fish/tangs/paracanthurus/blue-hippo-31506/",
    "sourceName": "Quality Marine",
    "level": [
      "Moderat til svær",
      "Moderate to advanced"
    ],
    "reef": [
      "Normalt reef safe",
      "Usually reef safe"
    ],
    "temperament": [
      "Aktiv; kan være territorial over for andre kirurgfisk",
      "Active; may be territorial toward other tangs"
    ],
    "care": [
      "Voksenstørrelse omkring 30 cm. Kræver lang, fri svømmeplads, skjul og varieret marint foder med alger. Anbefalet mindst ca. 680 liter (180 US gallons).",
      "Adult size around 30 cm. Needs long open swimming space, shelter and a varied marine diet including algae. Recommended minimum approximately 680 litres (180 US gallons)."
    ],
    "warning": [
      "Ikke egnet til Aqua Medic Armatus 250 eller tilsvarende små akvarier – heller ikke som permanent hjem for en ung fisk.",
      "Not suitable for Aqua Medic Armatus 250 or similar small aquariums, including as a permanent home for a juvenile."
    ]
  }
];
  const norm = v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
  const findSpecies = v=>library.find(s=>norm(s.species)===norm(v));
  const searchLibrary = v=>library.filter(s=>norm([s.species,s.da,s.en,s.category,...(s.aliases||[])].join(' ')).includes(norm(v)));
  const safePhoto = v=>typeof v==='string' && /^\/local\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp)$/i.test(v) && !v.split('/').some(s=>s==='.'||s==='..');
  Object.assign(labels.da,{library:'Artsbibliotek',search:'Søg på dansk, engelsk eller latin',custom:'Indtast selv en art',care:'Pasning',photo:'Artsfoto (ikke dit eget dyr)',source:'Pasningskilde',edit:'Rediger',status:'Status',statusConfirm:'Skift status for hele registreringen?',photoPath:'Eget billede – /local/… (valgfrit)',photoHelp:'Læg et foto i /config/www/ først. Filer i denne mappe er ikke private.',layout:'Layout',compact:'Kompakt',large:'Store billeder',remote:'Vis eksterne artsfotos (Wikimedia)',back:'Tilbage',noMatch:'Ingen arter fundet. Du kan indtaste en art selv.',careNote:'Vejledende. Kontrollér artens konkrete behov før køb.',ownPhoto:'Eget billede'});
  Object.assign(labels.en,{library:'Species library',search:'Search in Danish, English or Latin',custom:'Enter a species manually',care:'Care',photo:'Species photo (not your animal)',source:'Care source',edit:'Edit',status:'Status',statusConfirm:'Change status for this entire record?',photoPath:'Own photo – /local/… (optional)',photoHelp:'Place an image in /config/www/ first. Files in this folder are not private.',layout:'Layout',compact:'Compact',large:'Large images',remote:'Show external species photos (Wikimedia)',back:'Back',noMatch:'No species found. Enter a species manually.',careNote:'Guidance only. Check species-specific needs before buying.',ownPhoto:'Own photo'});
  Object.assign(labels.da,{growth:'Fotohistorik & vækst',growthAdd:'Ny registrering',growthDate:'Dato',size:'Størrelse (cm)',heads:'Antal koralhoveder',growthNote:'Observation',choosePhoto:'Vælg eller tag billede',growthEmpty:'Ingen registreringer endnu.',growthAdmin:'Fotohistorik kræver en administrator i Home Assistant.',growthBefore:'Første foto',growthAfter:'Seneste foto',growthCompare:'Før & efter',showPhoto:'Vis foto',deleteEntry:'Slet registrering',deleteConfirm:'Slet denne observation og dens foto permanent?',groupGrowth:'Registreringen gælder hele gruppen. Mål kun sammenlignelige dyr eller kolonier.',photoLimit:'Fotos komprimeres til JPEG (maks. 350 KB). Op til 60 fotos og 300 observationer pr. akvarium.',photoError:'Billedet kunne ikke læses eller komprimeres. Prøv JPG eller PNG.',growthPrivate:'Gemmes lokalt i Home Assistant. Kræver administrator.',growthRetry:'Kontrollér historikken inden du prøver igen.',noMeasurement:'Ingen måling',photoPlaceholder:'Indlæser foto…'});
  Object.assign(labels.en,{growth:'Photo history & growth',growthAdd:'New observation',growthDate:'Date',size:'Size (cm)',heads:'Coral head count',growthNote:'Observation',choosePhoto:'Choose or take a photo',growthEmpty:'No observations yet.',growthAdmin:'Photo history requires a Home Assistant administrator.',growthBefore:'First photo',growthAfter:'Latest photo',growthCompare:'Before & after',showPhoto:'Show photo',deleteEntry:'Delete observation',deleteConfirm:'Permanently delete this observation and its photo?',groupGrowth:'This observation applies to the whole group. Compare equivalent animals or colonies only.',photoLimit:'Photos are compressed to JPEG (max. 350 KB). Up to 60 photos and 300 observations per aquarium.',photoError:'Could not read or compress the image. Try JPG or PNG.',growthPrivate:'Stored locally in Home Assistant. Administrator required.',growthRetry:'Check the history before retrying.',noMeasurement:'No measurement',photoPlaceholder:'Loading photo…'});
  const jpegData = value=>typeof value==='string' && value.length<=466668 && /^[A-Za-z0-9+/]+={0,2}$/.test(value);
  async function compressPhoto(file){
    if(!file || file.size>30*1024*1024)throw Error('Image size or format');
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();
      await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});
      if(!image.naturalWidth||!image.naturalHeight)throw Error('Invalid image');
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      if(!ctx)throw Error('No canvas');
      for(const limit of [1280,960,640,480]){
        const ratio=Math.min(1,limit/Math.max(image.naturalWidth,image.naturalHeight));
        canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
        canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
        ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(image,0,0,canvas.width,canvas.height);
        for(const q of [.85,.70,.55]){
          const encoded=canvas.toDataURL('image/jpeg',q);
          if(!encoded.startsWith('data:image/jpeg;base64,'))continue;
          const data=encoded.split(',')[1];
          if(jpegData(data) && Math.floor(data.length*3/4)-(data.endsWith('==')?2:data.endsWith('=')?1:0)<=350000)return data;
        }
      }
      throw Error('Image exceeds limit');
    }finally{URL.revokeObjectURL(url);}
  }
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
      if(changed){this._growthView=null;this._generation++;this._data=null;this._loading=false;this._formOpen=false;this._open.clear();this._error='';}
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
    get langIndex(){return this.locale==='da-DK'?0:1;}
    speciesName(s){return this.langIndex===0?s.da:s.en;}
    speciesPhoto(s,large=false){
      if(!s||this._config?.external_images===false)return '';
      return '<div class="species-photo '+(large?'large':'')+'"><img loading="lazy" referrerpolicy="no-referrer" src="'+esc(s.image)+'" alt="'+esc(this.speciesName(s))+'"><small>'+esc(this.t.photo)+' · <a target="_blank" rel="noopener noreferrer" href="'+esc(s.photoSource)+'">'+esc(s.author)+'</a> · <a target="_blank" rel="noopener noreferrer" href="'+esc(s.licenseUrl)+'">'+esc(s.license)+'</a>'+(large?'':' · crop')+'</small></div>';
    }
    careInfo(s){
      if(!s)return '';
      const t=this.t,i=this.langIndex;
      return '<div class="care"><div class="group-title">'+esc(t.care)+'</div><div class="chips">'+[s.level[i],s.reef[i],s.temperament[i]].map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><div>'+esc(s.care[i])+'</div>'+(s.warning?'<div role="note" style="border-left:3px solid #d9a74f;padding:8px 10px;background:rgba(217,167,79,.10)"><strong>'+esc(s.warning[i])+'</strong></div>':'')+'<small>'+esc(t.careNote)+' · <a target="_blank" rel="noopener noreferrer" href="'+esc(s.source)+'">'+esc(t.source)+' ('+esc(s.sourceName||'OATA')+')</a></small></div>';
    }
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
      const styles='<style>:host{display:block;color:var(--primary-text-color);font-family:inherit}ha-card{overflow:hidden;background:var(--ha-card-background,var(--card-background-color,#101d2d))}.wrap{padding:16px;display:grid;gap:14px}.top,.line,.actions{display:flex;align-items:center;gap:10px;justify-content:space-between}.top h2{margin:0;font-size:21px;letter-spacing:-.4px}.sub{color:var(--secondary-text-color);font-size:12px}.accent{color:#55bedf}.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.stat{background:rgba(62,157,191,.1);border:1px solid rgba(62,157,191,.2);padding:10px 4px;text-align:center;border-radius:12px;min-width:0}.stat strong{display:block;font-size:21px}.stat small{font-size:10px;overflow-wrap:anywhere}.tabs{display:flex;gap:5px;flex-wrap:wrap}button,select,input,textarea{font:inherit;color:inherit}button{border:1px solid var(--divider-color,#37516a);background:transparent;padding:9px 10px;border-radius:10px;cursor:pointer}button:disabled{opacity:.55;cursor:default}button:focus-visible,summary:focus-visible,input:focus-visible{outline:2px solid #55bedf;outline-offset:2px}.selected,.primary{background:#176988;color:white;border-color:#176988}.primary{width:100%;font-weight:600}.group{border-radius:14px;border:1px solid var(--divider-color,#37516a);overflow:hidden}.group summary{list-style:none;padding:14px;cursor:pointer;display:flex;align-items:center;gap:12px;background:rgba(62,157,191,.09)}.group summary::-webkit-details-marker{display:none}.group summary:after{content:"＋";margin-left:auto}.group[open] summary:after{content:"−"}.icon{width:42px;height:42px;border-radius:12px;background:rgba(62,157,191,.15);display:grid;place-items:center;color:#55bedf;flex-shrink:0}.grow{flex:1;min-width:0;overflow-wrap:anywhere}.group-title{font-size:16px;font-weight:600}.record{padding:12px 14px;border-top:1px solid var(--divider-color,#37516a);display:grid;gap:5px}.record strong{overflow-wrap:anywhere}.record .price{white-space:nowrap}.notice{color:#55bedf}.error{color:var(--error-color,#e55);overflow-wrap:anywhere}.form{display:grid;gap:10px}.form label{display:grid;gap:4px;font-size:12px;color:var(--secondary-text-color)}.form input,.form select,.form textarea{box-sizing:border-box;width:100%;min-width:0;border:1px solid var(--divider-color,#37516a);border-radius:8px;padding:10px;background:var(--card-background-color);color:var(--primary-text-color);font-size:15px}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.demo{font-size:12px;color:#d9a74f}.total{padding:12px;background:rgba(62,157,191,.09);border-radius:12px}.total strong{font-size:20px}.history{font-size:12px}.notes{white-space:pre-wrap;overflow-wrap:anywhere}.species-photo{margin:0;display:grid;gap:4px;background:rgba(62,157,191,.06)}.species-photo img{width:100%;height:130px;object-fit:cover;display:block}.species-photo.large img{height:auto;max-height:250px;object-fit:contain;background:#0b1727}.species-photo small{padding:4px 10px;color:var(--secondary-text-color);font-size:10px;overflow-wrap:anywhere}.species-photo a,.care a{color:var(--primary-color,#55bedf)}.care{padding:12px 14px;display:grid;gap:8px;font-size:13px;border-top:1px solid var(--divider-color)}.chips{display:flex;flex-wrap:wrap;gap:5px}.chips span{padding:5px 8px;border-radius:20px;background:rgba(62,157,191,.15);font-size:11px}.own-photo{width:100%;max-height:180px;object-fit:contain;border-radius:10px}.library-list{display:grid;gap:8px}.library-item{display:grid;border:1px solid var(--divider-color);border-radius:12px;overflow:hidden}.library-item button{text-align:left;margin:8px}.search{font:inherit;padding:10px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:inherit;width:100%;box-sizing:border-box}.record-controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.record-controls select{max-width:100%;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);padding:8px}.record-controls button{font-size:12px}.growth-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.growth-panel,.growth-entry{padding:12px;border:1px solid var(--divider-color);border-radius:12px;display:grid;gap:8px;min-width:0}.growth-entry img,.growth-panel img{width:100%;max-height:230px;object-fit:contain;border-radius:8px;background:rgba(62,157,191,.06)}.growth-panel small{overflow-wrap:anywhere}.growth-size{font-size:19px;font-weight:600;color:var(--primary-color,#55bedf)}.growth-note{white-space:pre-wrap;overflow-wrap:anywhere}:host{--sr-accent:#208eac;--sr-tint:rgba(32,142,172,.075);--sr-edge:rgba(32,142,172,.20);container-type:inline-size}ha-card{overflow:hidden}.wrap{gap:14px;padding:16px;box-sizing:border-box}.top{min-width:0;gap:12px;flex-wrap:nowrap;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--divider-color)}.top h2,h2{font-size:clamp(17px,4.7cqw,22px);font-weight:700;letter-spacing:-.4px;line-height:1.25;overflow-wrap:anywhere}.sr-brand,.brand{display:flex;align-items:center;gap:11px;flex:1;min-width:0}.sr-brand>svg,.brand>svg{width:44px;height:44px;flex:none}.sr-brand>div,.brand>div{min-width:0}.top>button{flex:none}.panel,.group,.task{border-radius:16px;border-color:var(--divider-color)}.tile,.stat{border-radius:12px;background:var(--sr-tint);border:1px solid var(--sr-edge)}.tile strong,.stat strong{font-variant-numeric:tabular-nums;letter-spacing:-.4px}.primary,.selected,.done{background:#176988;border-color:#176988;color:#fff}.sub{line-height:1.45}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid #35b8e4;outline-offset:2px}button{min-height:38px}button ha-icon{vertical-align:middle}button:disabled{opacity:.55}.sr-status{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600}.sr-status:before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor;flex:none}.sr-status.ok{color:var(--success-color,#26816c)}.sr-status.low,.sr-status.high,.sr-status.outside{color:var(--warning-color,#b07822)}.sr-status.none,.sr-status.unset,.sr-status.unknown{color:var(--secondary-text-color)}@container (max-width:400px){.wrap{padding:12px;gap:11px}.top{gap:8px}.sr-brand>svg,.brand>svg{width:36px;height:36px}.tile,.stat,.panel{padding:9px}.stats{gap:6px}.top h2,h2{font-size:17px}}.stats{grid-template-columns:repeat(4,minmax(0,1fr))}@container (max-width:400px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.actions,.line{flex-wrap:wrap}}</style>';
      let html=styles+'<ha-card><div class="wrap"><div class="top"><div class="sr-brand"><svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="17" fill="#208eac"/><path d="M12 43 Q22 37 32 43 T52 43 M12 49 Q22 43 32 49 T52 49 M31 38V19 M31 30L23 22 M31 26L39 16 M39 38V29L45 23 M23 38V32L17 27" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg><div><h2>'+esc(this._config.title||t.title)+'</h2><div class="sub">SMARTREEF · COLLECTION</div></div></div><button id="refresh" aria-label="'+esc(t.refresh)+'" title="'+esc(t.refresh)+'" '+(this._loading?'disabled':'')+'><ha-icon icon="mdi:refresh"></ha-icon></button></div>';
      if(this._data?.demo_mode)html+='<div class="demo"><ha-icon icon="mdi:flask-outline"></ha-icon> '+esc(t.demo)+'</div>';
      if(this._error)html+='<div class="error" role="alert">'+esc(t.error)+': '+esc(this._error)+'</div>';
      if(this._notice)html+='<div class="notice" role="status">'+esc(this._notice)+'</div>';
      if(!summary){html+='<div class="sub">'+esc(this._error?'':t.loading)+'</div></div></ha-card>';this.shadowRoot.innerHTML=html;this.shadowRoot.getElementById('refresh')?.addEventListener('click',()=>this.load());return;}
      html+='<div class="stats">'+categories.map(k=>'<div class="stat"><ha-icon class="accent" icon="'+icons[k]+'"></ha-icon><strong>'+esc(summary.counts[k]||0)+'</strong><small>'+esc(t[k])+'</small></div>').join('')+'</div>';
      html+='<div class="tabs">'+['all',...categories].map(k=>'<button data-filter="'+k+'" class="'+(this._filter===k?'selected':'')+'" aria-pressed="'+(this._filter===k)+'">'+esc(t[k])+'</button>').join('')+'</div><label class="history"><input id="history" type="checkbox" '+(this._history?'checked':'')+'> '+esc(t.history)+'</label>';
      html+='<button id="library"><ha-icon icon="mdi:book-open-variant"></ha-icon> '+esc(t.library)+'</button>';
      const groups=this.groups();
      for(const [key,items] of groups){
        const first=items.find(r=>r.common_name)||items[0], count=items.reduce((s,r)=>s+r.quantity,0), cost=items.reduce((s,r)=>s+(r.price_ore||0),0), unknown=items.filter(r=>r.price_ore==null).length;
        const sp=findSpecies(first.species);
        html+='<details class="group" data-key="'+esc(key)+'" '+(this._open.has(key)?'open':'')+'><summary><div class="icon"><ha-icon icon="'+(icons[first.category]||icons.other)+'"></ha-icon></div><div class="grow"><div class="group-title">'+esc(first.common_name||first.species)+'</div><div class="sub"><i>'+esc(first.species)+'</i></div><div class="sub">'+items.length+' '+esc(t.purchases)+' · '+esc(this.money(cost))+(unknown?' + '+unknown+' '+esc(t.unknown):'')+'</div></div><strong>'+count+'</strong></summary>';
        if(sp){html+=this.speciesPhoto(sp,this._config.layout!=='compact')+this.careInfo(sp);}
        for(const r of [...items].sort((a,b)=>String(a.purchase_date).localeCompare(String(b.purchase_date)))){
          html+='<div class="record"><div class="line"><strong>'+esc(r.name||r.common_name||r.species)+' × '+esc(r.quantity)+'</strong><strong class="price">'+esc(this.money(r.price_ore))+'</strong></div><div class="sub">'+esc(this.date(r.purchase_date))+(r.shop?' · '+esc(r.shop):'')+'</div><div class="sub">'+esc(t[r.status]||r.status)+'</div>'+(r.notes?'<div class="notes">'+esc(r.notes)+'</div>':'')+(safePhoto(r.photo_path)?'<img class="own-photo" loading="lazy" src="'+esc(r.photo_path)+'" alt="'+esc(t.ownPhoto)+'">':'')+'<div class="record-controls"><button data-edit="'+esc(r.id)+'"><ha-icon icon="mdi:pencil"></ha-icon> '+esc(t.edit)+'</button><button data-growth="'+esc(r.id)+'"><ha-icon icon="mdi:camera-outline"></ha-icon> '+esc(t.growth)+'</button><label>'+esc(t.status)+' <select data-status="'+esc(r.id)+'">'+['active','quarantine','sold','deceased'].map(k=>'<option value="'+k+'" '+(r.status===k?'selected':'')+'>'+esc(t[k])+'</option>').join('')+'</select></label></div></div>';
        }html+='</details>';
      }
      if(!groups.length)html+='<div class="sub">'+esc(t.empty)+'</div>';
      html+='<div class="line total"><div><div class="sub">'+esc(t.spent)+'</div>'+(summary.unknown_prices?'<small>'+esc(summary.unknown_prices)+' · '+esc(t.unknown)+'</small>':'')+'</div><strong>'+esc(this.money(summary.spent_ore))+'</strong></div><button class="primary" id="add"><ha-icon icon="mdi:plus"></ha-icon> '+esc(t.add)+'</button></div></ha-card>';
      this.shadowRoot.innerHTML=html;
      this.shadowRoot.getElementById('refresh').onclick=()=>this.load();
      this.shadowRoot.getElementById('history').onchange=e=>{this._history=e.target.checked;this.render();};
      this.shadowRoot.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{this._filter=b.dataset.filter;this.render();});
      this.shadowRoot.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)this._open.add(d.dataset.key);else this._open.delete(d.dataset.key);}));
      this.shadowRoot.getElementById('add').onclick=()=>this.showLibrary();
      this.shadowRoot.getElementById('library').onclick=()=>this.showLibrary();
      this.shadowRoot.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const r=this._data.records.find(x=>x.id===b.dataset.edit);if(r)this.showForm(null,r);});
      this.shadowRoot.querySelectorAll('[data-growth]').forEach(b=>b.onclick=()=>{const r=this._data.records.find(x=>x.id===b.dataset.growth);if(r)this.showGrowth(r);});
      this.shadowRoot.querySelectorAll('[data-status]').forEach(el=>el.onchange=async()=>{
        const r=this._data.records.find(x=>x.id===el.dataset.status), status=el.value;
        if(!r)return;
        if(this._busy||!window.confirm(t.statusConfirm)){el.value=r.status;return;}
        this._busy=true;el.disabled=true;
        try{await this.action('set_status',{record_id:r.id,status});this._notice=t.saved;}
        catch(e){this._notice=t.notSaved+' '+(e?.message||String(e));}
        finally{this._busy=false;await this.load();}
      });
      this.shadowRoot.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.style.display='none';}));
    }
    growthAction(record,type,data={}){
      const aquarium=this._config?.aquarium_id||this._data?.aquarium_id;
      if(!aquarium)throw Error('Missing aquarium ID');
      return this._hass.callWS({type:'smartreef/growth/'+type,aquarium_id:aquarium,record_id:record.id,...data});
    }
    growthMeasurement(o){
      const t=this.t, nf=new Intl.NumberFormat(this.locale,{maximumFractionDigits:2});
      return [o.size_cm!=null?nf.format(o.size_cm)+' cm':'',o.heads!=null?nf.format(o.heads)+' · '+t.heads:''].filter(Boolean).join(' · ');
    }
    async growthImage(record,observation,node,view){
      if(!node||!observation?.has_photo)return;
      try{
        const result=await this.growthAction(record,'photo',{observation_id:observation.id});
        if(this._growthView!==view||!node.isConnected)return;
        if(!jpegData(result.photo))throw Error('Invalid JPEG data');
        const image=document.createElement('img');image.alt=this.date(observation.date);
        image.src='data:image/jpeg;base64,'+result.photo;
        image.onerror=()=>{node.textContent=this.t.photoError;};
        node.replaceChildren(image);
      }catch(e){if(this._growthView===view&&node.isConnected)node.textContent=this.t.photoError;}
    }
    async showGrowth(record){
      if(this._busy||!this._data)return;
      const t=this.t,wrap=this.shadowRoot.querySelector('.wrap'),view={};
      this._growthView=view;this._formOpen=true;
      const heading=()=>'<div class="top"><div><h2>'+esc(t.growth)+'</h2><div class="sub">'+esc(record.name||record.common_name||record.species)+'</div></div><button id="growth-back">'+esc(t.back)+'</button></div>';
      const back=()=>{if(this._busy)return;this._growthView=null;this._formOpen=false;this.render();this.load();};
      wrap.innerHTML=heading()+'<div class="sub">'+esc(t.loading)+'</div>';
      wrap.querySelector('#growth-back').onclick=back;
      if(this._hass?.user?.is_admin===false){wrap.innerHTML=heading()+'<div class="sub">'+esc(t.growthAdmin)+'</div>';wrap.querySelector('#growth-back').onclick=back;return;}
      let entries;
      try{
        const result=await this.growthAction(record,'list');
        if(this._growthView!==view)return;
        if(!Array.isArray(result.observations))throw Error('Invalid observations');
        entries=result.observations;
      }catch(e){
        if(this._growthView!==view)return;
        wrap.innerHTML=heading()+'<div class="error">'+esc(e?.message||String(e))+'</div>';
        wrap.querySelector('#growth-back').onclick=back;return;
      }
      const photos=entries.filter(o=>o.has_photo),first=photos[0],last=photos[photos.length-1];
      const measurements=entries.filter(o=>o.size_cm!=null||o.heads!=null);
      const latest=measurements[measurements.length-1];
      const panel=(o,id,label)=>'<div class="growth-panel"><strong>'+esc(label)+'</strong><div id="'+id+'" class="sub">'+esc(t.photoPlaceholder)+'</div><small>'+esc(this.date(o.date))+'</small><small>'+esc(this.growthMeasurement(o)||t.noMeasurement)+'</small></div>';
      wrap.innerHTML=heading()+'<div class="sub">'+esc(t.growthPrivate)+'</div>'+
        (record.quantity>1?'<div class="sub">'+esc(t.groupGrowth)+'</div>':'')+
        (latest?'<div class="growth-size">'+esc(this.growthMeasurement(latest))+'</div><div class="sub">'+esc(this.date(latest.date))+'</div>':'')+
        (photos.length>=2?'<strong>'+esc(t.growthCompare)+'</strong><div class="growth-compare">'+panel(first,'growth-first',t.growthBefore)+panel(last,'growth-last',t.growthAfter)+'</div>':photos.length===1?panel(first,'growth-first',t.growthBefore):'')+
        '<button class="primary" id="growth-add"><ha-icon icon="mdi:camera-plus-outline"></ha-icon> '+esc(t.growthAdd)+'</button>'+
        (entries.length?'':'<div class="sub">'+esc(t.growthEmpty)+'</div>')+
        [...entries].reverse().map(o=>'<div class="growth-entry"><strong>'+esc(this.date(o.date))+'</strong>'+
          (this.growthMeasurement(o)?'<div class="growth-size">'+esc(this.growthMeasurement(o))+'</div>':'')+
          (o.note?'<div class="growth-note">'+esc(o.note)+'</div>':'')+
          (o.has_photo?'<button data-photo="'+esc(o.id)+'">'+esc(t.showPhoto)+'</button><div data-image="'+esc(o.id)+'"></div>':'')+
          '<button data-delete="'+esc(o.id)+'">'+esc(t.deleteEntry)+'</button></div>').join('');
      wrap.querySelector('#growth-back').onclick=back;
      wrap.querySelector('#growth-add').onclick=()=>this.showGrowthForm(record);
      if(first)this.growthImage(record,first,wrap.querySelector('#growth-first'),view);
      if(photos.length>=2)this.growthImage(record,last,wrap.querySelector('#growth-last'),view);
      wrap.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{
        const o=entries.find(x=>x.id===b.dataset.photo);
        const node=[...wrap.querySelectorAll('[data-image]')].find(x=>x.dataset.image===b.dataset.photo);
        if(o&&node){b.disabled=true;node.textContent=t.photoPlaceholder;this.growthImage(record,o,node,view);}
      });
      wrap.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{
        if(this._busy||!window.confirm(t.deleteConfirm))return;
        this._busy=true;b.disabled=true;
        try{await this.growthAction(record,'delete',{observation_id:b.dataset.delete});}
        catch(e){window.alert(e?.message||String(e));}
        finally{this._busy=false;if(this._growthView===view)this.showGrowth(record);}
      });
    }
    showGrowthForm(record){
      if(this._busy)return;
      const t=this.t,wrap=this.shadowRoot.querySelector('.wrap'),view={};
      this._growthView=view;
      wrap.innerHTML='<div class="top"><h2>'+esc(t.growthAdd)+'</h2><button id="growth-cancel">'+esc(t.cancel)+'</button></div><form class="form"><label>'+esc(t.growthDate)+'<input type="date" name="date" required value="'+dateToday()+'"></label><label>'+esc(t.choosePhoto)+'<input name="file" type="file" accept="image/*"></label><small>'+esc(t.photoLimit)+'</small><label>'+esc(t.size)+'<input name="size_cm" type="number" min="0.01" max="1000" step="0.01"></label>'+
        (record.category==='coral'?'<label>'+esc(t.heads)+'<input name="heads" type="number" min="0" max="100000" step="1"></label>':'')+
        '<label>'+esc(t.growthNote)+'<textarea name="note" rows="3" maxlength="2000"></textarea></label><div class="error" id="growth-error" role="alert"></div><button type="submit" class="primary" id="growth-save">'+esc(t.save)+'</button></form>';
      const cancel=wrap.querySelector('#growth-cancel'),form=wrap.querySelector('form'),save=wrap.querySelector('#growth-save'),error=wrap.querySelector('#growth-error');
      cancel.onclick=()=>{if(!this._busy)this.showGrowth(record);};
      form.onsubmit=async e=>{
        e.preventDefault();if(this._busy||!form.reportValidity())return;
        const values=new FormData(form),file=form.elements.namedItem('file').files[0];
        const data={date:values.get('date'),note:String(values.get('note')||'').trim()};
        for(const k of ['size_cm','heads'])if(values.get(k)!=null&&values.get(k)!=='')data[k]=Number(values.get(k));
        if(!file&&!data.note&&data.size_cm==null&&data.heads==null){error.textContent=t.growthEmpty;return;}
        this._busy=true;cancel.disabled=true;save.disabled=true;save.textContent=t.saving;error.textContent='';
        let submitted=false;
        try{
          if(file){try{data.photo=await compressPhoto(file);}catch(e){throw Error(t.photoError);}}
          if(this._growthView!==view)return;
          submitted=true;
          await this.growthAction(record,'add',data);
          this._busy=false;if(this._growthView===view)this.showGrowth(record);
        }catch(e){
          if(this._growthView===view){error.textContent=(submitted?t.growthRetry+' ':'')+(e?.message||String(e));save.disabled=submitted;save.textContent=t.save;cancel.disabled=false;}
        }finally{this._busy=false;}
      };
    }
    showLibrary(){
      if(this._busy||!this._data)return;
      this._formOpen=true;
      const t=this.t,wrap=this.shadowRoot.querySelector('.wrap');
      wrap.innerHTML='<div class="top"><h2>'+esc(t.library)+'</h2><button id="back">'+esc(t.back)+'</button></div><input class="search" id="search" placeholder="'+esc(t.search)+'" aria-label="'+esc(t.search)+'"><div id="results" class="library-list"></div><button id="custom" class="primary">'+esc(t.custom)+'</button>';
      wrap.querySelector('#back').onclick=()=>{this._formOpen=false;this.render();this.load();};
      wrap.querySelector('#custom').onclick=()=>this.showForm();
      const results=wrap.querySelector('#results'),search=wrap.querySelector('#search');
      const draw=()=>{
        const matches=searchLibrary(search.value);
        results.innerHTML=matches.map(s=>'<div class="library-item">'+this.speciesPhoto(s,false)+'<button data-species="'+esc(s.species)+'"><strong>'+esc(this.speciesName(s))+'</strong><br><i>'+esc(s.species)+'</i> · '+esc(t[s.category])+'</button>'+this.careInfo(s)+'</div>').join('')||'<div class="sub">'+esc(t.noMatch)+'</div>';
        results.querySelectorAll('[data-species]').forEach(b=>b.onclick=()=>this.showForm(findSpecies(b.dataset.species)));
        results.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.style.display='none';}));
      };search.oninput=draw;draw();

    }
    showForm(sp=null,record=null){
      if(this._busy||!this._data)return;this._formOpen=true;
      const t=this.t, wrap=this.shadowRoot.querySelector('.wrap');
      const field=(n,label,attrs='')=>'<label>'+esc(label)+'<input name="'+n+'" '+attrs+'></label>';
      wrap.innerHTML='<div class="top"><h2>'+esc(record?t.edit:t.add)+'</h2><button id="cancel">'+esc(t.cancel)+'</button></div><form class="form">'+field('species',t.species,'required maxlength="150"')+field('common_name',t.common)+field('name',t.name)+'<div class="fields"><label>'+esc(t.category)+'<select name="category">'+categories.map(k=>'<option value="'+k+'">'+esc(t[k])+'</option>').join('')+'</select></label>'+field('quantity',t.quantity,'type="number" min="1" max="10000" value="1" required')+field('purchase_date',t.date,'type="date" value="'+dateToday()+'" required')+field('price_dkk',t.price,'type="number" min="0" max="10000000" step="0.01"')+'</div>'+field('shop',t.shop)+field('photo_path',t.photoPath,'maxlength="300"')+'<small>'+esc(t.photoHelp)+'</small><label>'+esc(t.notes)+'<textarea name="notes" rows="3"></textarea></label><div id="formerror" class="error" role="alert"></div><button type="submit" class="primary" id="save">'+esc(t.save)+'</button></form>';
      wrap.querySelector('#cancel').onclick=()=>{if(!this._busy){this._formOpen=false;this.render();}};
      const form=wrap.querySelector('form');
      const preset=record?{...record,price_dkk:record.price_ore==null?'':record.price_ore/100}:sp?{species:sp.species,common_name:this.speciesName(sp),category:sp.category}:{};
      for(const [key,val] of Object.entries(preset)){const field=form.elements.namedItem(key);if(field&&val!=null)field.value=val;}
      form.onsubmit=async e=>{
        e.preventDefault();if(this._busy||!form.reportValidity())return;
        const data=Object.fromEntries(new FormData(form));data.species=data.species.trim();data.quantity=Number(data.quantity);
        if(!data.species){wrap.querySelector('#formerror').textContent=t.species;return;}
        if(data.photo_path&&!safePhoto(data.photo_path)){wrap.querySelector('#formerror').textContent=t.photoPath;return;}
        if(record)data.record_id=record.id;
        if(data.price_dkk==='')delete data.price_dkk;else data.price_dkk=Number(data.price_dkk);
        this._busy=true;const save=wrap.querySelector('#save');save.disabled=true;save.textContent=t.saving;wrap.querySelector('#cancel').disabled=true;
        try{
          await this.action(record?'edit_livestock':'add_livestock',data);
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
      const extra=document.createElement('div');
      extra.innerHTML='<label>'+esc(t.layout)+'<select id="layout"><option value="large">'+esc(t.large)+'</option><option value="compact">'+esc(t.compact)+'</option></select></label><label><span><input id="external_images" type="checkbox" '+(this._config.external_images!==false?'checked':'')+'> '+esc(t.remote)+'</span></label>';
      this.shadowRoot.append(extra);
      extra.querySelector('#layout').value=this._config.layout||'large';
      this.shadowRoot.querySelectorAll('input,select').forEach(input=>input.onchange=()=>{
        const config={...this._config};if(input.type==='checkbox')config[input.id]=input.checked;else if(input.value.trim())config[input.id]=input.value.trim();else delete config[input.id];
        this._config=config;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config},bubbles:true,composed:true}));
      });
    }
  }
  if(!customElements.get('smartreef-collection-card-editor'))customElements.define('smartreef-collection-card-editor',SmartReefEditor);
  if(!customElements.get(TAG))customElements.define(TAG,SmartReefCollectionCard);
  window.customCards=window.customCards||[];
  if(!window.customCards.some(card=>card.type===TAG))window.customCards.push({type:TAG,name:'My Reef Collection',description:'SmartReef livestock, purchases and individual profiles',preview:true});
})();
