// Headless test of the game: node tools/game-test.js game [960 or 380]. Drives it through a minimal DOM stub.
globalThis.fetch=undefined; // the page must work without the network; the live list is tested through setPrs
const fs=require('fs'),P=process.argv[2],STAGE=+process.argv[3]||960;
const el=()=>({style:{},textContent:'',innerHTML:'',setAttribute(){},getAttribute(){return 'intro'},addEventListener(n,f){this['on'+n]=f},getBoundingClientRect(){return{left:0,top:0,width:this.width||960,height:this.height||576}}});
const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?(s=>({width:s.length*8})):(k in t?t[k]:()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={stage:Object.assign(el(),{clientWidth:STAGE})};const canvas=Object.assign(el(),{width:960,height:576,getContext:()=>ctx});
const H={};let raf=null,store={},opened=[],scrolled=[];
global.window={addEventListener:(n,f)=>H[n]=f,open:u=>opened.push(u)};
global.document={documentElement:{},title:'',getElementById:id=>id==='game'?canvas:(els[id]=els[id]||Object.assign(el(),{scrollIntoView(){scrolled.push(id)}})),querySelectorAll:()=>[]};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]};
global.performance={now:()=>0};global.requestAnimationFrame=f=>{raf=f};
for(const f of ['data.js','rpg.js','texts.js','game.js']) eval(fs.readFileSync(P+'/'+f,'utf8'));
const R=window.__rpg;let now=0,fails=0;
const step=n=>{for(let i=0;i<n;i++){now+=16;raf(now);}};
const key=(k,d=true)=>H[d?'keydown':'keyup']({key:k,preventDefault(){}});
const tap=(x,y)=>canvas.onpointerdown({clientX:x,clientY:y});
const tapTile=(tx,ty)=>{const v=R.view();tap((tx+.5)*v.tile-v.camX,(ty+.5)*v.tile-v.camY+v.hud);};
const expect=(label,cond)=>{if(!cond)fails++;console.log((cond?'ok   ':'FAIL ')+label);};
const D=[[1,0],[-1,0],[0,1],[0,-1]];
function reach(){const seen=new Set(),q=[[R.start.tx,R.start.ty]];seen.add(q[0].join());
  while(q.length){const [x,y]=q.shift();for(const [dx,dy] of D){const k=(x+dx)+','+(y+dy);
    if(!seen.has(k)&&!R.isSolid(x+dx,y+dy)){seen.add(k);q.push([x+dx,y+dy]);}}}return seen;}
const canTouch=(s,t)=>D.some(([dx,dy])=>s.has((t.tx+dx)+','+(t.ty+dy)));
const npcs=R.things.filter(t=>t.type==='npc'),chests=R.things.filter(t=>t.type==='chest'),boards=R.things.filter(t=>t.type==='panel');
const v0=R.view();console.log('canvas',v0.w+'x'+v0.h,'map',R.cols+'x'+R.rows,'boards',boards.length);
// title screen
step(5);key('ArrowRight');step(30);key('ArrowRight',false);
expect('title blocks walking',R.position().tx===R.start.tx&&R.state().title);
key('r');expect('R does nothing on the title screen',R.state().title===true);key('e');step(2);expect('E starts',!R.state().title);
// tap-to-walk with route finding: tap the first NPC from the start, should walk and open dialogue
tapTile(npcs[0].tx,npcs[0].ty);step(400);
expect('tap on far NPC walks there and talks',(R.state().dlg||'').startsWith('UFMG'));
for(let i=0;i<10;i++){tap(100,300);step(40);}
expect('tapping through dialogue completes station',R.stats().count===1&&!R.state().dlg);
// tap into a locked area: must not get through
const far=npcs.find(n=>n.z===2);tapTile(far.tx,far.ty+1);step(900);
expect('tap beyond locked gate stays in unlocked areas',R.position().tx<npcs.find(n=>n.z===2).tx-6);
// gates
store={};els.reset.onclick();R.teleport(R.exit.tx+1,R.exit.ty);step(3);key('ArrowLeft');step(60);key('ArrowLeft',false);expect('final gate locked before the last area is done',R.position().tx===R.exit.tx+1&&!R.state().ending);R.teleport(R.start.tx,R.start.ty);
R.zones.forEach((st,k)=>st.forEach(n=>{const s=reach();const got=npcs.map(x=>canTouch(s,x)?1:0).join(''),want=npcs.map(x=>x.z<=k?1:0).join('');
  expect('zone '+k+' before talk '+n+' '+got,got===want);R.talk(n);}));
const s=reach();expect('all chests reachable',chests.every(c=>canTouch(s,c)));expect('panel reachable',boards.length===1&&boards.every(c=>canTouch(s,c)));
// ending
step(60);expect('no ending right after last stop',!R.state().ending);
expect('quest points to the golden gate',els.quest.innerHTML.includes('golden gate'));
R.teleport(R.exit.tx+4,R.exit.ty);step(3);tapTile(R.exit.tx,R.exit.ty);step(200);
expect('walking into the final gate shows the ending',R.state().ending&&R.position().tx===R.exit.tx);
key('l');key('g');expect('L and G open LinkedIn and GitHub',opened.length===2&&opened[0].includes('linkedin.com')&&opened[1]==='https://github.com/joaopamaral');
key('o');expect('O scrolls to contributions and closes ending',scrolled.includes('oss-section')&&!R.state().ending);
// contributions panel
const panel=R.things.find(x=>x.type==='panel');
R.teleport(panel.tx,panel.ty+1);step(3);key('e');step(3);
expect('panel opens contributions screen',R.state().contrib===0);
let bs=R.buttons();expect('screen has close + 6 tabs + 7 rows',bs.length===14);
tap(bs[2].x+5,bs[2].y+5);step(2);expect('tab tap switches project',R.state().contrib===1);
bs=R.buttons();const before=opened.length;tap(bs[7].x+20,bs[7].y+10);
expect('row tap opens the PR on GitHub',opened.length===before+1&&opened[before].includes('github.com/open-metadata/OpenMetadata/pull/'));
key('ArrowRight');step(2);expect('arrow key changes project',R.state().contrib===2);
tap(bs[7].x+20,bs[7].y+bs[7].h+2);step(2);expect('near miss inside panel keeps it open',R.state().contrib===2);
key('Escape');step(2);expect('Esc closes',R.state().contrib===-1);
const robot=R.things.find(x=>x.type==='robot');R.teleport(robot.tx,robot.ty+1);step(3);key('e');step(3);
expect('robot talks about AI work',R.state().dlg==='AI at work'&&(els.card.innerHTML.match(/<li>/g)||[]).length===5);
for(let i=0;i<12&&R.state().dlg;i++){key('e');step(40);}expect('robot dialogue ends',!R.state().dlg);
// live list from GitHub
const fake=[];for(let i=0;i<12;i++)fake.push({repository_url:'https://api.github.com/repos/apache/airflow',number:50000+i,title:'fix(core): `thing` '+i,pull_request:{merged_at:'2027-01-'+String(10+i)+'T00:00:00Z'}});
fake.push({repository_url:'https://api.github.com/repos/apache/airflow',number:42844,title:'raw',pull_request:{merged_at:'2024-10-25T00:00:00Z'}});
fake.push({repository_url:'https://api.github.com/repos/acme/new-thing',number:7,title:'feat: add x',pull_request:{merged_at:'2027-02-01T00:00:00Z'}});
fake.push({repository_url:'https://api.github.com/repos/MeltanoLabs/tap-foo',number:3,title:'Fixes #2: bar',pull_request:{merged_at:'2027-02-02T00:00:00Z'}});
expect('live list applies',R.setPrs(fake)===true);
expect('list below map regrouped',/Apache Airflow[\s\S]*Singer taps[\s\S]*acme\/new-thing/.test(els.oss.innerHTML)&&!els.oss.innerHTML.includes('OpenMetadata'));
expect('curated title kept, raw titles cleaned',els.oss.innerHTML.includes('Fix revoke Dag stale permission')&&els.oss.innerHTML.includes('>Thing 11<')&&els.oss.innerHTML.includes('>Bar<')&&els.oss.innerHTML.includes('>Add x<'));
R.teleport(panel.tx,panel.ty+1);step(3);key('e');step(3);bs=R.buttons();
expect('long project is capped with a GitHub row',R.state().contrib===0&&bs.length<1+3+13);
const b4=opened.length;tap(bs[4].x+20,bs[4].y+10);
expect('more row opens GitHub search',opened.length===b4+1&&opened[b4].includes('github.com/pulls?q='));
key('Escape');step(2);expect('empty live list is refused',R.setPrs([])===false);

expect('panel card lists all PR links',(els.card.innerHTML.match(/\/pull\//g)||[]).length===15);
// HUD tap opens inventory, then draw everything in all states
tap(40,30);step(3);expect('tap on HUD opens inventory',R.state().inv);key('i');
chests.forEach(c=>R.open(c.i));const st=R.stats();expect('final xp 960, 32 skills, AI in, PyTorch out',st.xp===960&&st.skills.length===32&&st.skills.includes('AI Agents')&&!st.skills.includes('PyTorch')&&!st.skills.includes('Patent'));expect('last level title',st.title.en==='Senior Data Engineer at Automattic');
expect('PR list follows the live list',(els.oss.innerHTML.match(/<li>/g)||[]).length===15);
for(const k of ['ArrowRight','ArrowUp','ArrowLeft','ArrowDown']){key(k);step(300);key(k,false);}
console.log(fails?('FAILED '+fails):'ALL OK');
