import { $,el,storage,percent,watchKey,bindLink,safeUrl,copy,lineUrl } from './core.js';
import { initPlayer } from './player.js';
import { initWorkbook } from './workbook.js';
async function main(){
 const response=await fetch('content.json',{cache:'no-cache'});if(!response.ok)throw new Error('config');const config=await response.json();
 for(const a of document.querySelectorAll('[data-line]'))bindLink(a,config.line.url);
 if($('#privacy-contact')&&safeUrl(config.privacyContactUrl)){$('#privacy-contact').hidden=false;bindLink($('#privacy-contact'),config.privacyContactUrl);}
 if($('#profile')){$('#profile').textContent=config.brand.profile;if(config.brand.profileImage){const img=el('img');img.src=config.brand.profileImage;img.alt='なこ';$('#profile-art').replaceChildren(img);$('#profile-art').classList.add('has-photo');}}
 if(config.brand.logo){const img=el('img');img.src=config.brand.logo;img.alt=config.brand.name;img.className='brand-logo';const mark=$('.header .wordmark');mark.querySelector('.diamond')?.remove();mark.prepend(img);mark.classList.add('has-logo');}
 const contents=config.contents.filter(c=>c.published);
 if($('#gift-list')){const list=$('#gift-list');list.replaceChildren();for(const [i,c] of contents.entries()){
  const card=el('article',null,'gift-card reveal'),img=el('img');img.src=c.thumbnail||'lounge.png';img.alt=c.title;img.loading='lazy';const body=el('div',null,'gift-body');body.append(el('p',`GIFT ${String(i+1).padStart(2,'0')}`,'eyebrow'),el('h3',c.title),el('span',c.subtitle,'fine'));const p=percent(storage.get(watchKey(c),{})),meta=el('div',null,'gift-meta');meta.append(el('span',c.durationLabel),el('span',c.type==='pdf'?'PDF教材':p?`視聴済み ${Math.floor(p)}%`:'未視聴'));const a=el('a',c.type==='pdf'?'プレゼントを開く♡':'▶ ワーク会の動画を見る♡','button');if(c.type==='pdf')bindLink(a,c.resourceUrl);else a.href=`workshop.html?id=${encodeURIComponent(c.id)}`;a.style.width='100%';body.append(a,el('p',c.description),meta);card.append(img,body);list.append(card);
 }if(!contents.length)list.append(el('p','次のプレゼントを準備しています♡'));}
 if($('#workbook')){
 const id=new URLSearchParams(location.search).get('id')||contents.find(c=>c.type==='video')?.id;const c=contents.find(c=>c.id===id&&c.type==='video');
 if(!c){$('#main').replaceChildren(el('h1','このプレゼントは公開されていません。'));return;}
 document.title=`${c.title} | RICH LADY`;$('#title').textContent=c.title;$('#description').textContent=c.description;
 let progress=percent(storage.get(watchKey(c),{})),lastUnlock=null;
 function renderSecret(value){progress=value;const unlocked=value>=c.unlockPercent;if(unlocked===lastUnlock)return;lastUnlock=unlocked;const area=$('#secret');area.replaceChildren(el('p','SECRET PRESENTS','eyebrow'),el('h2',unlocked?'Congratulations♡':'あなたへの、もうひとつの贈りもの。'),el('p',unlocked?'最後までご視聴いただきありがとうございます。今日から理想の私として生きるあなたへ、特別なプレゼントをご用意しました♡':'最後までご視聴いただいたあなたへ、2つの特別なプレゼントをご用意しています♡'));
 const gifts=el('div',null,'secret-gifts');c.gifts.forEach((g,i)=>{const d=el('div');d.append(el('small',`GIFT ${String(i+1).padStart(2,'0')}`),el('span',g.title));gifts.append(d);});area.append(gifts);
 if(unlocked){area.append(el('p','SECRET KEYWORD','eyebrow'),el('div',c.keyword,'keyword'));const group=el('div',null,'button-group'),b=el('button','キーワードをコピーする','button outline');b.type='button';b.addEventListener('click',()=>copy(c.keyword));const a=el('a','公式LINEでプレゼントを受け取る','button line');bindLink(a,lineUrl(config,c.keyword));group.append(b,a);area.append(group,el('p','LINEでキーワードを送信してください。入力済みにならない場合はコピーして貼り付けてください。','fine'));const fallback=el('a','通常の公式LINEリンクを開く','text-link');bindLink(fallback,config.line.url);area.append(fallback);
 }else area.append(el('p',`♢ 視聴率${c.unlockPercent}%で開きます。回答の提出は不要です。`,'fine'));}
 renderSecret(progress);initPlayer(c,renderSecret);initWorkbook(config,c,()=>progress);
 }
}
main().catch(error=>{console.error(error);const target=$('#gift-list')||$('#title')||$('#main');target.replaceChildren(el('p','設定を読み込めませんでした。HTTPサーバーで開き、通信状態をご確認ください。'));});
