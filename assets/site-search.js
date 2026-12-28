(() => {
  'use strict';
  const input=document.querySelector('#directory-search');
  if(!input) return;
  const control=input.closest('.site-directory-search');
  const items=[...document.querySelectorAll('[data-directory-page]')];
  const groups=[...document.querySelectorAll('.directory-group')];
  const status=document.getElementById('directory-status');
  const empty=document.getElementById('directory-empty');
  const normalize=value=>value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const fallback=new Map(items.map(item=>[item.dataset.directoryPage,normalize(item.textContent)]));
  let index=fallback,loading=false,loaded=false;
  function render(){
    const words=normalize(input.value).split(/\s+/).filter(Boolean);
    let count=0;
    for(const item of items){
      const match=words.every(word=>(index.get(item.dataset.directoryPage)||'').includes(word));
      item.hidden=!match;
      if(match) count++;
    }
    groups.forEach(group=>group.hidden=!group.querySelector('li:not([hidden])'));
    empty.hidden=count!==0;
    status.textContent=count+' of '+items.length+' pages'+(loading?' · Loading full text…':'')+(!loaded&&!loading&&input.value?' · Title and description search':'');
  }
  async function load(){
    if(loading||loaded)return;
    loading=true;render();
    try{
      const response=await fetch('/assets/site-search-index.json');
      if(!response.ok)throw new Error('index');
      const data=await response.json();
      if(data.length!==items.length)throw new Error('count');
      index=new Map(data.map(e=>[e.path,normalize(e.title+' '+e.description+' '+e.text)]));
      loaded=true;
    }catch {index=fallback;}
    finally{loading=false;render();}
  }
  control.hidden=false;
  input.addEventListener('focus',load);
  input.addEventListener('input',()=>{render();load();});
  const q=new URLSearchParams(location.search).get('q');
  if(q){input.value=q;load();}
  render();
})();
