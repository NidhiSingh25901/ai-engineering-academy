const assert=require('assert/strict'),vm=require('vm'),fs=require('fs');
const study=['study-foundations','study-landscape','study-agents','study-production','study-enterprise'];
const pods=['podcast-latent','podcast-dwarkesh','podcast-nopriors','podcast-cognitive','podcast-science','podcast-training'];
function load(original){
 const dir=original?'dist/original/':'dist/',context={window:{academyReadingMode:original?'original':'plain'}};
 vm.createContext(context);
 const run=f=>vm.runInContext(fs.readFileSync(dir+f+'.js','utf8'),context,{filename:f});
 for(const f of ['content','deepdives','library','masterclasses','handbook-data','enterprise-guides','enterprise-lessons','workshop-data','cli-playbook',...study,...pods])run(f);
 if(!original)vm.runInContext(fs.readFileSync('dist/ste-core.js','utf8'),context);
 return JSON.parse(JSON.stringify({...context.window,CLI:vm.runInContext('CLI_TOOLS',context)}));
}
const a=load(true),b=load(false);
const eq=(x,y)=>assert.deepEqual(x,y);
const pick=(x,keys)=>Object.fromEntries(keys.map(k=>[k,x[k]]));
assert.equal(a.COURSE.length,74);eq(a.COURSE.length,b.COURSE.length);
eq(a.COURSE.map(x=>pick(x,['id','phase','title','answer','refs','sim'])),b.COURSE.map(x=>pick(x,['id','phase','title','answer','refs','sim'])));
assert.equal(new Set(b.COURSE.map(x=>x.id)).size,74);
const full=x=>Object.assign({},...Object.keys(x).filter(k=>k.startsWith('STUDY_')).map(k=>x[k]));
const sa=full(a),sb=full(b);assert.equal(Object.keys(sb).length,74);eq(Object.keys(sa).sort(),Object.keys(sb).sort());
for(const k of Object.keys(sa)){eq(sa[k].steps.map(s=>s.slice(0,2)),sb[k].steps.map(s=>s.slice(0,2)));assert.notEqual(sa[k].explanation,sb[k].explanation);}
const p=x=>Object.keys(x).filter(k=>k.startsWith('POD_')).flatMap(k=>x[k]);
assert.equal(p(b).length,43);eq(p(a).map(x=>pick(x,['id','title','guest','date','channel','source','video','basis','topic','related'])),p(b).map(x=>pick(x,['id','title','guest','date','channel','source','video','basis','topic','related'])));
assert.equal(b.HANDBOOK.length,23);eq(a.HANDBOOK.map(x=>[x.id,x.title,x.sections.map(q=>[q[0],q[3]])]),b.HANDBOOK.map(x=>[x.id,x.title,x.sections.map(q=>[q[0],q[3]])]));
const sections=b.HANDBOOK.reduce((n,x)=>n+x.sections.length,0);assert.equal(sections,144);
eq(a.WORKSHOP_STAGES.map(x=>[x.id,x.cmd]),b.WORKSHOP_STAGES.map(x=>[x.id,x.cmd]));
eq(a.CLI.map(x=>pick(x,['id','binary','verify','ask','plan','build','review','headless'])),b.CLI.map(x=>pick(x,['id','binary','verify','ask','plan','build','review','headless'])));
const segmenter=new Intl.Segmenter('en',{granularity:'sentence'});
function lengths(texts){
 let count=0,words=0,ok=0;for(const v of texts.filter(x=>typeof x==='string'))for(const z of segmenter.segment(v)){const n=z.segment.trim().split(/\s+/).filter(Boolean).length;if(n<2)continue;count++;words+=n;if(n<=25)ok++}
 return {sentences:count,mean:Math.round(words/count*10)/10,within25:Number((ok/count*100).toFixed(1))};
}
const prose=x=>[
 ...Object.values(full(x)).flatMap(z=>[z.analogy,z.explanation,z.example,z.mistake,z.quiz.q,z.quiz.a,...z.steps.map(s=>s[2])]),
 ...x.COURSE.flatMap(z=>[z.hook,z.explain,z.expected,z.why,z.interview,...z.concepts,...z.steps.map(q=>q.split('|')[1]),z.lab]),
 ...x.HANDBOOK.flatMap(z=>[z.lead,...z.sections.flatMap(q=>[q[1],q[2]])]),
 ...p(x).flatMap(z=>Object.entries(z).filter(([k,v])=>['takeaway','plain','distinction','lesson','example','question','answer','contrast','evidence','engineering','recall'].includes(k)&&typeof v==='string').map(q=>q[1])),
 ...x.WORKSHOP_STAGES.flatMap(z=>[z.problem,z.goal,z.expect,z.change,z.test,z.learn,...z.steps.map(q=>q[3])])
];
console.log(JSON.stringify({core:b.COURSE.length,expanded:Object.keys(sb).length,podcasts:p(b).length,guides:b.HANDBOOK.length,subtopics:sections,workshops:b.WORKSHOP_STAGES.length,cli:b.CLI.length,auditBefore:lengths(prose(a)),auditAfter:lengths(prose(b)),podKeys:Object.keys(p(b)[0])},null,2));
