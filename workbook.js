import { $, el, storage, toast } from './core.js';
import { initCard } from './card.js';
import { initSubmission } from './api.js';
export function initWorkbook(config,content,getProgress){
 const form=$('#workbook-form'),key=`rl:answers:${content.id}`,startedAt=Date.now();
 let current;
 for(const [index,q] of content.questions.entries()){
  if(q.section){current=el('fieldset');current.append(el('legend',q.section));$('#questions').append(current);}
  if(!current){current=el('fieldset');$('#questions').append(current);}
  const label=el('label',`Q${index+1}. ${q.label}`),input=el('textarea');input.name=q.id;input.maxLength=q.maxLength;input.required=q.required;input.rows=4;label.append(input);if(q.hint)label.append(el('span',q.hint,'fine'));current.append(label);
 }
 $('#consent-text').textContent=config.consentText;
 const getAnswers=()=>Object.fromEntries([...new FormData(form)].filter(([key])=>key!=='website'));
 const saved=storage.get(key,{});
 for(const [name,value] of Object.entries(saved)){const field=form.elements.namedItem(name);if(field&&typeof value==='string'){if(field instanceof RadioNodeList)field.value=value;else field.value=value;}}
 // Consent is deliberately never restored.
 $('#consent').checked=false;
 if(Object.keys(saved).length)$('#save-status').textContent='この端末に保存した回答を復元しました';
 const render=initCard(content,getAnswers);
 const save=()=>{const ok=storage.set(key,getAnswers());$('#save-status').textContent=ok?`この端末に保存しました ${new Date().toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'})}`:'保存できません。プライベートモードや空き容量をご確認ください。';render();};
 form.addEventListener('input',save);form.addEventListener('change',save);
 $('#clear').addEventListener('click',()=>{if(!confirm('この端末に保存した、このワークの回答を削除しますか？提出済みの回答と視聴進捗は削除されません。'))return;form.reset();const ok=storage.remove(key);storage.remove(`rl:submission:${content.id}`);render();$('#consent').dispatchEvent(new Event('change'));$('#save-status').textContent=ok?'保存した回答をクリアしました':'保存データを削除できません。ブラウザのサイトデータを削除してください。';toast(ok?'回答をクリアしました':'削除できませんでした');});
 initSubmission(config,content,getAnswers,getProgress,startedAt);
}
