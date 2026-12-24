const {chromium}=require('playwright'),fs=require('fs');(async()=>{const which=(process.argv[2]||'title,100,470,820,end').split(',');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const lib=fs.readFileSync(require.resolve('three/build/three.min.js'));
const ph=which[0]=='phone',p=await b.newPage({viewport:ph?{width:390,height:780}:{width:900,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/shader|WebGL.*rror/i.test(m.text())&&console.log(m.text().slice(0,300)));
await p.addInitScript(()=>{let g;Object.defineProperty(window,'game',{get:()=>g,set:v=>{g=v;g.manual=true}})});
await p.route(/cdnjs/,r=>r.fulfill({contentType:'text/javascript',body:lib}));await p.route(/fonts\./,r=>r.abort());let t0=Date.now();await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href);console.log('load ms',Date.now()-t0);
for(const w of which){await p.evaluate(w=>{const m=game.racers[0],u=game.racers[1];if(w=='title'){game.draw(3);return}
if(w=='end'){game.begin();while(game.mode!='race')game.step(1/60);m.s=940;u.s=935;for(let i=0;i<1700;i++){game.step(1/60);if(i%170==0)game.draw(.1)}for(let i=0;i<40;i++)game.draw(.016);return}
game.begin();while(game.mode!='race')game.step(1/60);const s=+w||100;m.s=s;m.v=16;u.s=s+7;for(let i=0;i<14;i++){m.safe=1;game.step(1/60)}if(w=='100')game.act('jump');if(w=='300')game.act('roll');for(let i=0;i<18;i++)game.step(1/60);m.safe=0;game.draw(.016)},w);await p.screenshot({path:require('path').join(__dirname,'screenshots',w+'.png'),timeout:50000})}
await b.close()})()
