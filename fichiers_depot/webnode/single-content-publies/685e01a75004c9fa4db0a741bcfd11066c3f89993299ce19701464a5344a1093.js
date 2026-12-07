(()=>{'use strict';
const root=document.getElementById('evo-plasma');if(!root)return;
const stage=root.querySelector('.evo-plasma-stage'),back=root.querySelector('.evo-plasma-back'),front=root.querySelector('.evo-plasma-front'),btn=root.querySelector('button'),status=root.querySelector('.evo-plasma-status');
const contexts=[back.getContext('2d'),front.getContext('2d')];if(contexts.some(c=>!c)){btn.hidden=true;return}
const media=matchMedia('(prefers-reduced-motion: reduce)');let userPaused=media.matches,inView=true,raf=0,previous=0,phase=0,width=600,height=500,scale=1,offsetX=0,offsetY=0;
const colors=[{rgb:'38,208,219',core:'#a7ffff',tone:'#21cbd5'},{rgb:'224,68,162',core:'#ffd0ed',tone:'#de55a5'}];
function point(u,side){const angle=u*Math.PI*6.5+side*Math.PI+phase*.24,radius=16+66*Math.pow(1-u,.72),flow=2.6*Math.sin(u*28-phase*1.1);return {x:300+(radius+flow)*Math.sin(angle),y:168+u*295,z:Math.cos(angle),u,angle}}
function path(ctx,points,shift=0){ctx.beginPath();points.forEach((p,i)=>{const x=p.x+shift*Math.sin(p.u*41+phase*1.25),y=p.y+shift*.5*Math.cos(p.u*35-phase);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)})}
function tube(ctx,points,col){if(points.length<2)return;const mid=points[Math.floor(points.length/2)],depth=mid.z>0?1:.48;
ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='rgba('+col.rgb+','+(.16*depth)+')';ctx.lineWidth=22;ctx.shadowColor='rgba('+col.rgb+',.75)';ctx.shadowBlur=17;path(ctx,points);ctx.stroke();ctx.shadowBlur=0;
ctx.strokeStyle='rgba('+col.rgb+','+(.73*depth)+')';ctx.lineWidth=10.5;path(ctx,points);ctx.stroke();
ctx.strokeStyle='rgba('+col.rgb+','+(.9*depth)+')';ctx.lineWidth=5;path(ctx,points,1.6);ctx.stroke();
ctx.strokeStyle=col.core;ctx.globalAlpha=.8*depth;ctx.lineWidth=1.35;path(ctx,points,2);ctx.stroke();ctx.globalAlpha=.28*depth;ctx.lineWidth=.9;path(ctx,points,-3);ctx.stroke();ctx.globalAlpha=1;
}
function head(ctx,p,col){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(295,Math.cos(p.angle)*1700)-Math.PI/2);ctx.shadowColor=col.tone;ctx.shadowBlur=13;ctx.fillStyle=col.tone;ctx.beginPath();ctx.ellipse(0,0,6.8,10.6,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle=col.core;ctx.globalAlpha=.72;ctx.beginPath();ctx.ellipse(-1,-2,1.4,4.7,-.18,0,Math.PI*2);ctx.fill();ctx.restore()}
function paint(){contexts.forEach(c=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.setTransform(scale,0,0,scale,offsetX,offsetY)});
for(let side=0;side<2;side++){const col=colors[side];let run=[],which=null;for(let i=0;i<=180;i++){const p=point(i/180,side),layer=p.z>=0?1:0;if(which!==null&&layer!==which){run.push(p);tube(contexts[which],run,col);run=[p]}else run.push(p);which=layer}tube(contexts[which],run,col);
for(let j=0;j<9;j++){const u=((j/9+phase*.026)%1),p=point(u,side),c=contexts[p.z>=0?1:0];c.save();c.fillStyle=col.core;c.globalAlpha=(p.z>=0?.72:.32)*Math.sin(Math.PI*u);c.shadowColor=col.tone;c.shadowBlur=5;c.beginPath();c.ellipse(p.x,p.y,1.7,4.3,Math.atan2(1,Math.cos(p.angle)*4),0,Math.PI*2);c.fill();c.restore()}
const h=point(0,side);head(contexts[h.z>=0?1:0],h,col)
}}
function resize(){const rect=stage.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);const dpr=Math.min(devicePixelRatio||1,2);for(const c of [back,front]){c.width=Math.round(width*dpr);c.height=Math.round(height*dpr)}scale=Math.min(width/600,height/500)*dpr;offsetX=(width*dpr-600*scale)/2;offsetY=(height*dpr-500*scale)/2;paint()}
function running(){return !userPaused&&inView&&!document.hidden}
function frame(t){raf=0;if(!running())return;const dt=previous?Math.min((t-previous)/1000,.05):0;previous=t;phase+=dt;paint();raf=requestAnimationFrame(frame)}
function sync(){const on=running();if(!on&&raf){cancelAnimationFrame(raf);raf=0;previous=0}if(on&&!raf){previous=0;raf=requestAnimationFrame(frame)}btn.textContent=userPaused?'▶ Animer':'Ⅱ Pause';btn.setAttribute('aria-pressed',String(!userPaused));btn.setAttribute('aria-label',userPaused?'Animer les deux fluides plasmiques':'Mettre en pause les deux fluides plasmiques');root.dataset.state=userPaused?'paused':(on?'playing':'suspended')}
btn.addEventListener('click',()=>{userPaused=!userPaused;status.textContent=userPaused?'Animation en pause.':'Animation activée.';sync()});media.addEventListener?.('change',e=>{if(e.matches){userPaused=true;status.textContent='Animation figée selon votre préférence de mouvement réduit.'}sync()});document.addEventListener('visibilitychange',sync);new ResizeObserver(resize).observe(stage);new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync()},{threshold:.02}).observe(root);root.addEventListener('evo-plasma:pause',()=>{userPaused=true;sync()});resize();sync();
})();
