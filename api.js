import { $, safeUrl, storage } from './core.js';
export function validGasUrl(url) { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url); }
export function initSubmission(config,content,getAnswers,getProgress,startedAt){
 const button=$('#submit'),status=$('#submit-status'),consent=$('#consent'); let busy=false;
 const configured=validGasUrl(config.gasUrl); const update=()=>{button.disabled=!configured||!consent.checked||busy;};
 consent.addEventListener('change',update);update();
 status.textContent=configured?'提出は任意です。別画面で保存結果を表示します。保存成功の表示を確認してください。':'回答提出は準備中です。入力内容はこの端末に保存でき、設定カードも作れます。';
 $('#workbook-form').addEventListener('submit',event=>{
  event.preventDefault(); if(!configured||!consent.checked||busy)return;
  if(!$('#workbook-form').reportValidity())return;
  const answers=getAnswers();
  const fingerprint=JSON.stringify(answers),key=`rl:submission:${content.id}`,old=storage.get(key,{});
  const submissionId=old.fingerprint===fingerprint?old.id:crypto.randomUUID();
  if(!storage.set(key,{id:submissionId,fingerprint})){status.textContent='二重送信防止のため、保存可能なブラウザで提出してください。';return;}
  const payload={submission_id:submissionId,content_id:content.id,answers,watch_percent:getProgress(),consent:true,consent_version:config.consentVersion,consent_at:new Date().toISOString(),started_at:startedAt,website:$('#workbook-form [name=website]').value};
  busy=true;update();status.textContent='保存結果を別画面で確認してください。通信に失敗した場合は、この画面から同じ回答を再送信できます。回答は消えません。';
  const form=document.createElement('form');form.method='POST';form.action=safeUrl(config.gasUrl);form.target='_blank';form.rel='noopener';
  const field=document.createElement('input');field.type='hidden';field.name='payload';field.value=JSON.stringify(payload);form.append(field);document.body.append(form);form.submit();form.remove();
  setTimeout(()=>{busy=false;button.textContent='保存結果を確認済みでなければ再送する';update();},10000);
 });
}
