// node render.js timing.json outdir [t1,t2,... stills]
const{chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process'),p=require('path');
(async()=>{const[,,tj,out,st]=process.argv,j=JSON.parse(fs.readFileSync(tj)),FPS=30;fs.mkdirSync(out,{recursive:true});
const font=fs.readFileSync(p.join(__dirname,'f/package/files/instrument-sans-latin-wght-normal.woff2')).toString('base64');
const b=await chromium.launch();const mk=async()=>{const q=await b.newPage();q.on('pageerror',e=>console.log('ERR',e.message));await q.setContent(`<style>@font-face{font-family:IS;font-weight:400 700;src:url(data:font/woff2;base64,${font})}</style>`);await q.addScriptTag({path:p.join(__dirname,'scene.js')});await q.evaluate(j=>boot(j),j);return q};
if(st){const q=await mk();for(const t of st.split(',')){const s=Date.now();fs.writeFileSync(`${out}/${(+t).toFixed(1).padStart(5,'0')}.jpg`,Buffer.from(await q.evaluate(t=>shot(t),+t),'base64'));console.log(t,Date.now()-s)}await b.close();return}
const N=Math.round(j.dur*FPS),w=4;await Promise.all([...Array(w)].map(async(_,k)=>{const q=await mk(),a=Math.floor(N*k/w),e=Math.floor(N*(k+1)/w);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`${out}/p${k}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=a;i<e;i++){const d=Buffer.from(await q.evaluate(t=>shot(t),i/FPS),'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r));if((i-a)%150==0)console.log(k,i-a,'/',e-a)}
ff.stdin.end();await new Promise(r=>ff.on('close',r))}));await b.close();
fs.writeFileSync(`${out}/list.txt`,[...Array(w)].map((_,k)=>`file 'p${k}.mp4'`).join('\n'));console.log('done')})();
