/* Keep the earlier wording available so a reader can recover an older text highlight.
   The only script names passed here are the fixed data filenames in index.html. */
(function(){
  const allowed=new Set(['content.js','deepdives.js','library.js','masterclasses.js','visual-tours.js','handbook-data.js','enterprise-guides.js','enterprise-lessons.js','workshop-data.js','cli-playbook.js','study-foundations.js','study-landscape.js','study-agents.js','study-production.js','study-enterprise.js','podcast-latent.js','podcast-dwarkesh.js','podcast-nopriors.js','podcast-cognitive.js','podcast-science.js','podcast-training.js']);
  let saved='plain';try{saved=localStorage.getItem('academy-reading-style')||'plain'}catch{}
  const requested=new URL(location.href).searchParams.get('reading');
  window.academyReadingMode=(requested==='original'||requested==='plain')?requested:saved==='original'?'original':'plain';
  window.academyDataScript=function(file){
    if(!allowed.has(file))throw Error('Unknown Academy data file');
    const path=(window.academyReadingMode==='original'?'original/':'')+file;
    document.write('<script src="'+path+'"><\/script>');
  };
})();
