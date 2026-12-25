/* Reading style switches the study data, not the route, lesson progress or note storage. */
(function(){
  const prev=portalAfterRender;
  portalAfterRender=function(){
    prev();
    if(view.querySelector('.reading-style'))return;
    if(window.academyReadingMode!=='original'&&typeof Intl.Segmenter==='function'){
      const segmentation=new Intl.Segmenter('en',{granularity:'sentence'});
      const nodes=view.querySelectorAll('.study-reading > p,.study-worked > p,.study-mistake > p,.study-quick-recap > p,.ref-section > p,.ref-exercise > p,.pod-lesson section > p');
      for(const node of nodes){
        if(node.children.length||node.textContent.trim().split(/\s+/).length<75)continue;
        const chunks=[];let group=[],count=0;
        for(const sentence of segmentation.segment(node.textContent)){
          const part=sentence.segment.trim();if(!part)continue;
          const words=part.split(/\s+/).length;
          if(group.length&&(count+words>64||group.length>=4)){chunks.push(group.join(' '));group=[];count=0}
          group.push(part);count+=words;
        }
        if(group.length)chunks.push(group.join(' '));
        if(chunks.length<2)continue;
        const paras=chunks.map(t=>{const p=node.cloneNode(false);p.removeAttribute('id');p.textContent=t;return p});
        node.replaceWith(...paras);
      }
    }
    const original=window.academyReadingMode==='original';
    const box=document.createElement('div');
    box.className='reading-style';
    box.setAttribute('role','group');
    box.setAttribute('aria-label','Reading style');
    box.innerHTML='<div class="reading-label"><span class="reading-kicker">Reading style</span><strong>'+(original?'Original wording':'Simplified English')+'</strong><span class="reading-help">'+(original?'Earlier lesson text':'Short sentences. Clear terms.')+'</span></div><div class="reading-actions"><button type="button" class="reading-toggle">'+(original?'Use simplified English':'Read original wording')+'</button><details><summary>About</summary><div class="reading-info">The simplified edition follows selected <a href="https://www.asd-ste100.org/about.html" target="_blank" rel="noopener noreferrer">ASD-STE100 principles</a>. It uses shorter sentences, clear actions and consistent terminology. It keeps the technical terms you need to learn. This is not formally certified STE100 text. Your progress and notes stay in this browser. If an older highlight does not match the new wording, switch to the original edition.</div></details></div>';
    const h=view.querySelector('.crumb');
    if(h)h.after(box);else view.prepend(box);
    box.querySelector('button').addEventListener('click',()=>{
      const next=original?'plain':'original';
      try{localStorage.setItem('academy-reading-style',next)}catch{}
      const u=new URL(location.href);u.searchParams.set('reading',next);location.assign(u.href);
    });
  };
})();
