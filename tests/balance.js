const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const lib=fs.readFileSync(require.resolve('three/build/three.min.js'));
const N=+process.argv[2]||16,base=process.argv[3];
const one=async miss=>{const p=await b.newPage({viewport:{width:200,height:150}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/cdnjs/,r=>r.fulfill({contentType:'text/javascript',body:lib}));await p.route(/fonts\./,r=>r.abort());await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href);
return p.evaluate(([miss,N,base])=>{game.manual=true;if(base)game.TUNE.turtle=+base;const m=game.racers[0],u=game.racers[1];let win=0,tm=0,D={fun:0,stun:0,dash:0,mud:0,run:0},lo=99,hi=-99;
for(let k=0;k<N;k++){game.begin();while(game.mode!='race')game.step(1/60);let pl;for(let i=0;i<20000&&!m.done;i++){const t=game.things.find(t=>t.s>m.s&&t.lane==m.lane&&(t.type=='hurdle'||t.type=='banner'));if(t&&t!==pl&&t.s-m.s<m.v*.25){pl=t;if(Math.random()>miss)game.act(t.type=='hurdle'?'jump':'roll')}
for(const d of game.drops)if(!d.used&&!d.seen&&d.lane==m.lane&&d.s>m.s&&d.s-m.s<3.5){d.seen=1;if(Math.random()>miss)game.act('jump')}
game.step(1/60);if(!u.done)D[u.fun>0?'fun':u.stun>0?'stun':u.dash>0?'dash':u.mud>0?'mud':'run']+=1/60}
if(!u.done)lo=-99;if(game.order()[0]===m)win++;tm+=m.done/N;const g=u.done?(m.done-u.done):-99;lo=Math.min(lo,g);hi=Math.max(hi,g)}
for(const k in D)D[k]=+(D[k]/N).toFixed(1);return `miss ${miss}: wins ${win}/${N}, time ${tm.toFixed(1)}, turtle ahead by ${lo.toFixed(2)} to ${hi.toFixed(2)}s, turtle secs ${JSON.stringify(D)}`},[miss,N,base])};
console.log((await Promise.all([0,.1,.2,.35,1].map(one))).join('\n'));await b.close()})()
