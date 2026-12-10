// node src/render.js image <name> | node src/render.js reel <name> <seconds> <outdir> [t1,t2,.. = still frames only]
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
(async()=>{const [,,kind,name,secs,out,stills]=process.argv;const b=await chromium.launch();
for(const lang of ['he','en']){const suf=lang=='en'?'-en':'';
 const p=await b.newPage({viewport:{width:1080,height:kind=='image'?1080:1920}});
 p.on('pageerror',e=>console.log(name,lang,e.message));
 await p.goto('file://'+path.join(__dirname,kind=='image'?'posts':'reels',name+'.html')+'?lang='+lang);await p.evaluate(()=>document.fonts.ready);
 if(kind=='image'){await p.screenshot({path:path.join(__dirname,'../posts',name+suf+'.jpg'),type:'jpeg',quality:93});continue}
 const set=t=>p.evaluate(t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t}),t);
 if(stills){for(const s of stills.split(',')){await set(s*1000);await p.screenshot({path:`${out}/${name}${suf}-${s}.jpg`,type:'jpeg',quality:80})}continue}
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-r','30',`${out}/${name}${suf}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<secs*30;i++){await set(i*1000/30);const s=await p.screenshot({type:'jpeg',quality:96});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));}
await b.close()})();
