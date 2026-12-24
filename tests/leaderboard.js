// Finishes races in a real browser and checks the leaderboard, name entry, saving and sharing.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),lib=fs.readFileSync(require.resolve('three/build/three.min.js')),url=require('url').pathToFileURL(path.join(__dirname,'..','index.html')).href,dir=path.join(__dirname,'screenshots');fs.mkdirSync(dir,{recursive:true});
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
const c=await b.newContext({viewport:{width:900,height:600}});await c.addInitScript(()=>{let g;Object.defineProperty(window,'game',{get:()=>g,set:v=>{g=v;g.manual=true}});window.shared=[];navigator.share=async d=>{shared.push(d)}});
await c.route(/cdnjs/,r=>r.fulfill({contentType:'text/javascript',body:lib}));await c.route(/fonts\./,r=>r.abort());
const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
const race=(late=0)=>p.evaluate(late=>{game.begin();while(game.mode!='race')game.step(1/60);for(let i=0;i<late*60;i++)game.step(1/60);const m=game.racers[0];m.s=Math.max(m.s,945);game.racers[1].s=m.s+4;while(game.mode!='end')game.step(1/60);for(let i=0;i<4;i++)game.draw(.4)},late);
const rows=s=>p.$$eval(s+' li',l=>l.map(x=>(x.querySelector('input')?.value||'')+x.textContent));
const secs=r=>r.map(x=>{const m=x.match(/(\d):(\d\d\.\d\d)$/);return m[1]*60+ +m[2]});
await p.goto(url);
if(process.argv[2]!=='layout'){await p.click('#times');ok('empty board message',(await rows('#top'))[0].includes('No times yet'));
await race(6);ok('first time is a record',await p.isVisible('#rec'));await p.keyboard.type('Ana Space');ok('typing a name does not start a race',await p.evaluate(()=>game.mode)==='end');await p.keyboard.press('Enter');ok('Enter keeps the results open',await p.evaluate(()=>game.mode)==='end');
await race(0);ok('faster time is a record',await p.isVisible('#rec'));await p.fill('#name','<b>Bo</b>');ok('time to beat shows',/\d:\d\d/.test(await p.textContent('#beat')));await p.screenshot({path:path.join(dir,'board.png')});
await race(12);ok('slower time is not a record',!await p.isVisible('#rec'));
for(let i=0;i<4;i++)await race(2+i);let l=await rows('#table'),s=secs(l);ok('turtle plus five rows',l.length===6,l.join(' | '));ok('sorted, turtle first',l[0].includes('Turtle')&&s.every((x,i)=>!i||x>=s[i-1]));
await p.click('#share');const d=(await p.evaluate(()=>shared))[0];ok('share text and link',/Beat that!/.test(d?.text)&&/^https:/.test(d?.url),d&&d.text+' '+d.url);
await p.evaluate(()=>{navigator.share=async()=>{throw new DOMException('x','NotAllowedError')};navigator.clipboard.writeText=async t=>{window.copied=t}});await p.click('#share');ok('falls back to copying',await p.textContent('#share')==='Copied!'&&/Beat that/.test(await p.evaluate(()=>copied)));
await p.reload();await p.click('#times');const after=await rows('#top');ok('saved after reload',after.length===6&&after[1].includes('<b>Bo</b>'),after[1]);}
if(process.argv[2]!=='board'){await race(8);await p.fill('#name','Bo');for(let i=0;i<4;i++)await race(i);await p.reload();await p.click('#times');
for(const[n,w,h]of[['phone',390,780],['landscape',780,360]]){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>{game.draw(.05)});await p.screenshot({path:path.join(dir,n+'-title.png')});await race(0);const o=await p.evaluate(()=>['res','table','best','again','share'].filter(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth}));ok(n+' results fit the screen',!o.length,o.join());await p.screenshot({path:path.join(dir,n+'-end.png')});await p.reload();await p.click('#times')}
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('hurdle-hare-best','70.5')});await p.reload();await p.click('#times');ok('old best time carried over',(await rows('#top'))[1].includes('1:10.50'))}
await b.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})()
