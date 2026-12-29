// Verify the static WhatsApp flow without sending a message or contacting WhatsApp.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../assets/redesign.js'),'utf8');
function test(values,query=''){
 let submit,focus='',dest='',prevented=false,button={disabled:true};
 const status={textContent:''}, service={value:'',options:[{value:'Website Development'},{value:'GST Registration'}]};
 const form={querySelector:()=>button,addEventListener:(name,fn)=>{if(name==='submit')submit=fn;},reportValidity:()=>true};
 const document={documentElement:{classList:{add(){}}},querySelector:(q)=>({'#enquiry-form':form,'#service':service,'#form-status':status,'#mobile':{focus(){focus='phone'}},'#full-name':{focus(){focus='name'}}}[q]||null),querySelectorAll:()=>[]};
 const ctx={document,matchMedia:()=>({matches:false,addEventListener(){}}),location:{search:query,assign(s){dest=s}},URLSearchParams,FormData:class{get(k){return values[k]}},window:{},setTimeout,encodeURIComponent};
 vm.runInNewContext(source,ctx);
 assert.equal(button.disabled,false);
 submit({preventDefault(){prevented=true}});
 assert(prevented);
 return {dest,focus,status:status.textContent,service:service.value};
}
let r=test({name:'QA Test',phone:'',service:'GST Registration',message:'Test & check'},'?service=GST%20Registration');
assert.equal(r.service,'GST Registration');assert(r.dest.startsWith('https://wa.me/917597616454?text='));
const text=new URL(r.dest).searchParams.get('text');
assert(text.includes('Name: QA Test'));assert(text.includes('Service: GST Registration'));assert(text.includes('Test & check'));assert(!text.includes('Phone:'));
r=test({name:' ',phone:'',service:'GST Registration'});assert.equal(r.focus,'name');assert.equal(r.dest,'');
r=test({name:'QA',phone:'abc1234567890',service:'GST Registration'});assert.equal(r.focus,'phone');assert.equal(r.dest,'');
r=test({name:'QA',phone:'+91 99999 99999',service:'Website Development'});assert(r.dest.includes(encodeURIComponent('Phone: +91 99999 99999')));
r=test({name:'QA',phone:'123',service:'Website Development'});assert.equal(r.dest,'');
console.log('PASS: enquiry draft, encoding, query preselection, optional phone, invalid phone, empty name. No external message sent.');
