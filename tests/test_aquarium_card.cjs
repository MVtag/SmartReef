// Run: node --test tests/test_aquarium_card.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../custom_components/smartreef/frontend/smartreef-aquarium-card.js'),'utf8');
const registry=new Map();
class Element {attachShadow(){this.shadowRoot={innerHTML:''};}}
const window={};
vm.runInNewContext(source.replace(/\}\)\(\);\s*$/,'window.__test={readRole,roleByKey,picture,L};})();'),{HTMLElement:Element,customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)},window,Intl,Date});
const {readRole,roleByKey,picture,L}=window.__test;
test('missing/unavailable and off never count as on',()=>{
 const role=roleByKey('return_pump');
 const cfg={entities:{return_pump:'switch.pump'}};
 assert.equal(readRole(role,{},{}).status,'notSet');
 assert.equal(readRole(role,cfg,{states:{}}).status,'unavailable');
 for(const state of ['off','unknown','unavailable','idle']){
  const r=readRole(role,cfg,{states:{'switch.pump':{state}}});
  assert.notEqual(r.status,'on');
  assert.ok(!picture({return_pump:r},L.da,true).includes('class="flow"'));
 }
 assert.ok(picture({return_pump:{status:'on'}},L.da,true).includes('class="flow"'));
 assert.ok(!picture({return_pump:{status:'on'}},L.da,false).includes('class="flow"'));
});
test('numeric zero, units and demo isolation',()=>{
 const role=roleByKey('ato_level'),cfg={entities:{ato_level:'sensor.ato'}};
 const state=(value,unit)=>({states:{'sensor.ato':{state:value,attributes:{unit_of_measurement:unit}}}});
 assert.equal(readRole(role,cfg,state('0','%')).value,0);
 assert.equal(readRole(role,cfg,state('101','%')).status,'unknown');
 assert.equal(readRole(role,cfg,state('33','W')).status,'badUnit');
 assert.equal(readRole(role,{...cfg,demo_mode:true},state('0','%')).value,62);
});
test('card registers and renders demo and live without hardware calls',()=>{
 const Card=registry.get('smartreef-aquarium-card');
 const card=new Card();
 card.setConfig({title:'<test>',demo_mode:true});
 card.hass={language:'da',states:{}};
 assert.ok(card.shadowRoot.innerHTML.includes('Simulerede værdier'));
 assert.ok(card.shadowRoot.innerHTML.includes('&lt;test&gt;'));
 card.setConfig({demo_mode:false});
 assert.ok(card.shadowRoot.innerHTML.includes('Ikke tilknyttet'));
 assert.ok(!card.shadowRoot.innerHTML.includes('class="flow"'));
});
