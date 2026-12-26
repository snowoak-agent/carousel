// 音樂盒華爾滋: 自己寫的一段旋律,用正弦波疊出鐘聲
const f=n=>440*2**((n-69)/12);
const mel='76 - 79 84 - 83 81 - 79 76 - - 74 - 77 81 - 79 77 - 76 74 - - 76 - 79 84 - 86 88 - 84 81 - - 79 77 74 76 - 71 72 - - - - -  79 - 81 79 - 76 77 - 79 77 - 74 76 - 77 76 - 72 74 - 76 79 - - 84 - 83 84 - 88 86 - 81 83 - 79 77 - 74 71 - 74 72 - - - - -'.split(/\s+/);
const bass=[48,48,45,45,50,50,43,43,48,48,41,41,43,43,48,48,48,48,50,50,48,48,43,43,48,48,50,50,43,43,48,48];const third={48:[64,67],45:[60,64],50:[62,65],43:[62,65],41:[60,65]};
let ac,out,tm,i=0,next=0,on=false;const B=.36;
function ping(n,t,g,d){for(const[m,a,k]of[[1,1,1],[2.01,.35,.6],[4.1,.12,.28]]){const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f(n)*m;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*a,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+d*k);o.connect(v).connect(out);o.start(t);o.stop(t+d*k+.05);}}
function sched(){while(next<ac.currentTime+.35){const s=i%mel.length,b=bass[Math.floor(s/3)%bass.length];if(mel[s]!='-')ping(+mel[s],next,.16,1.7);if(s%3==0)ping(b+12,next,.12,1.4);else for(const n of third[b])ping(n,next,.035,.6);next+=B;i++;}}
export const music={toggle(){on=!on;if(on){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.55;const d=ac.createDelay(),g=ac.createGain();d.delayTime.value=.27;g.gain.value=.22;out.connect(ac.destination);out.connect(d);d.connect(g).connect(ac.destination);g.connect(d);}ac.resume();next=ac.currentTime+.08;tm=setInterval(sched,100);sched();}else{clearInterval(tm);ac.suspend();}return on;}};
document.addEventListener('visibilitychange',()=>{if(!ac||!on)return;if(document.hidden){clearInterval(tm);ac.suspend();}else{ac.resume();next=Math.max(next,ac.currentTime+.08);tm=setInterval(sched,100);}});
