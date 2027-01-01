/* lock: the search opens after the visitor pastes the link to one of these X posts and follows FOLLOW.
   POSTS: the first one is behind the button "Find the post", the links to the others work too. id = the number at the end of the post link.
   BEFORE: ids of earlier posts; people who opened the site with them stay in. */
const POSTS=[{user:'x4zer',id:'2138974697672839619'},{user:'genneelcool',id:'2138638101677293645'}],BEFORE=['any'],FOLLOW='x4zer';
const store={get(k){try{return localStorage.getItem('degree-'+k)||''}catch{return''}},set(k,v){try{localStorage.setItem('degree-'+k,v)}catch{}}},byId=id=>POSTS.find(p=>p.id===id);
let opened=store.get('open'),post=byId(store.get('link')),went=!!post&&store.get('went')===post.id,wait=null,left=false;
export const isOpen=()=>!!byId(opened)||BEFORE.includes(opened);
// false when the browser saves nothing: then the button is always there, or the visitor would go in circles
const saves=(store.set('test','1'),store.get('test')==='1');
const unlock=()=>{opened=post.id;store.set('open',post.id)},keep=what=>what&&store.set('for',Date.now()+'|'+what);
// X takes the visitor away from the page. On a phone the page may load again after that, so the step and the degree are saved
// back(): the visitor pressed Follow and came back to the same page. The result opens by itself
const back=()=>{if(!left||!went||!wait)return;const f=wait;wait=null;unlock();f()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)left=true;else back()});
addEventListener('pageshow',e=>{if(e.persisted){left=true;back()}});
// the page was loaded again: gives the name of the degree the visitor was opening within the last hour, once
export function resume(){if(went&&!isOpen())unlock();const[t,n]=store.get('for').split('|');if(!n)return'';store.set('for','');return Date.now()-t<36e5?n:''}
export const LOCK='<svg class="lk" viewBox="0 0 12 14" role="img" aria-label="locked"><path d="M3.2 6V4.2a2.8 2.8 0 0 1 5.6 0V6"/><rect x="1.2" y="6" width="9.6" height="7" rx="1.8"/></svg>';
function check(v){const m=v.trim().match(/(?:x|twitter)\.com\/\w+(?:\/web)?\/status(?:es)?\/(\d+)/i);
  if(!m)return v.trim()?'This is not a link to an X post.':'Paste the link first.';
  return byId(m[1])?'':'This is another post. Press Find the post to get the right one.'}
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},out=(href,t,p={})=>el('a',{href,target:'_blank',rel:'noopener',textContent:t,className:'btn',...p});
// fills the box with the step the visitor is on; done() runs when the lock opens
export function gate(box,done,title='This list is locked',what=''){
  wait=null;
  if(!post){
    const i=el('input',{type:'text',inputMode:'url',autocomplete:'off',spellcheck:false,placeholder:'https://x.com/…',ariaLabel:'Link to the X post'}),err=el('p',{className:'err',role:'alert'});
    return box.replaceChildren(el('form',{noValidate:true,onsubmit:e=>{e.preventDefault();const t=check(i.value);err.textContent=t;if(t)return i.focus();post=byId(i.value.match(/status(?:es)?\/(\d+)/i)[1]);store.set('link',post.id);gate(box,done,title,what);box.querySelector('a').focus()}},
      el('h3',{textContent:title}),el('p',{textContent:`It’s free. Press Find the post, copy its link and paste it here. Then follow @${FOLLOW} on X. The link to the post about this site works too.`}),i,err,
      el('div',{className:'acts'},el('button',{className:'btn hot',textContent:'Next'}),out(`https://x.com/${POSTS[0].user}/status/${POSTS[0].id}`,'Find the post',{onclick:()=>keep(what)}))))}
  // step 2: the site cannot see who follows whom, so it trusts the visitor's word
  const yes=el('button',{type:'button',className:'btn',textContent:'I followed, open it',hidden:!went&&saves,onclick:()=>{wait=null;unlock();done()}});wait=done;left=false;
  box.replaceChildren(el('h3',{textContent:'One step left'}),el('p',{textContent:`The link works. Follow @${FOLLOW} on X, then come back here.`}),
    el('div',{className:'acts'},out('https://x.com/intent/follow?screen_name='+FOLLOW,'Follow @'+FOLLOW,{className:'btn hot',onclick:()=>{went=true;left=false;store.set('went',post.id);keep(what);yes.hidden=false}}),yes))}
