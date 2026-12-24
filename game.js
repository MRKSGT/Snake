(() => {
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const speedEl = document.getElementById('speed');
  const statusEl = document.getElementById('status');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayText = document.getElementById('overlayText');
  const mainBtn = document.getElementById('mainBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const restartBtn = document.getElementById('restartBtn');
  const soundBtn = document.getElementById('soundBtn');

  const SIZE = 18, CELL = 20;
  let snake, direction, queuedDirection, food, score, best, timer, running, paused, ended, soundOn = false, audio;
  best = Number(localStorage.getItem('pocketSnakeBest') || 0);
  bestEl.textContent = format(best);

  function format(n){ return String(n).padStart(3,'0'); }
  function randomCell(){ return Math.floor(Math.random()*SIZE); }
  function placeFood(){
    let p;
    do { p = {x:randomCell(),y:randomCell()}; }
    while(snake.some(s=>s.x===p.x&&s.y===p.y));
    return p;
  }
  function start(){
    clearInterval(timer);
    snake=[{x:8,y:9},{x:7,y:9},{x:6,y:9}];
    direction={x:1,y:0}; queuedDirection={x:1,y:0};
    score=0; running=true; paused=false; ended=false;
    food=placeFood(); updateStats(); overlay.classList.add('hidden');
    pauseBtn.disabled=false; pauseBtn.innerHTML='Ⅱ <span>Pause</span>';
    statusEl.textContent='IN PLAY'; draw(); schedule();
  }
  function schedule(){
    clearInterval(timer);
    const interval=Math.max(65,145-score*1.2);
    timer=setInterval(tick,interval);
    speedEl.textContent=String(Math.min(9,1+Math.floor(score/50))).padStart(2,'0');
  }
  function tick(){
    if(!running||paused)return;
    direction=queuedDirection;
    const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
    const ate=head.x===food.x&&head.y===food.y;
    const body=ate?snake:snake.slice(0,-1);
    if(head.x<0||head.x>=SIZE||head.y<0||head.y>=SIZE||body.some(s=>s.x===head.x&&s.y===head.y)){
      gameOver();return;
    }
    snake.unshift(head);
    if(ate){score+=10;food=placeFood();updateStats();if(score%50===0)schedule();beep(620,.055);}
    else snake.pop();
    draw();
  }
  function updateStats(){scoreEl.textContent=format(score);bestEl.textContent=format(best);speedEl.textContent=String(Math.min(9,1+Math.floor(score/50))).padStart(2,'0');}
  function gameOver(){
    clearInterval(timer);running=false;ended=true;statusEl.textContent='RUN COMPLETE';
    if(score>best){best=score;localStorage.setItem('pocketSnakeBest',String(best));}
    updateStats();pauseBtn.disabled=true;
    overlayTitle.textContent='Game over';
    overlayText.textContent=`You scored ${score}. ${score>=best&&score>0?'A new personal best.':'Your best is '+best+'.'} Fancy another run?`;
    mainBtn.innerHTML='Play again <span>→</span>';overlay.classList.remove('hidden');beep(180,.18);
  }
  function togglePause(){
    if(!running)return;
    paused=!paused;
    pauseBtn.innerHTML=paused?'▶ <span>Resume</span>':'Ⅱ <span>Pause</span>';
    statusEl.textContent=paused?'PAUSED':'IN PLAY';
    if(paused){overlayTitle.textContent='Paused';overlayText.textContent='Take your time. Your run is waiting.';mainBtn.innerHTML='Resume <span>→</span>';overlay.classList.remove('hidden');}
    else overlay.classList.add('hidden');
  }
  function setDirection(name){
    const map={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    const next=map[name];if(!next||!running||paused)return;
    if(next.x===-direction.x&&next.y===-direction.y)return;
    queuedDirection=next;
  }
  function draw(){
    ctx.clearRect(0,0,360,360);
    ctx.fillStyle='#121c16';ctx.fillRect(0,0,360,360);
    ctx.strokeStyle='#1d2b22';ctx.lineWidth=1;
    for(let i=0;i<=SIZE;i++){ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,360);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*CELL);ctx.lineTo(360,i*CELL);ctx.stroke();}
    // Food
    ctx.fillStyle='#f18b67';ctx.shadowColor='#f18b67';ctx.shadowBlur=13;
    rounded(food.x*CELL+5,food.y*CELL+5,10,10,3);ctx.shadowBlur=0;
    snake.forEach((part,i)=>{
      const pad=i===0?2:3;
      ctx.fillStyle=i===0?'#c5f58a':`rgba(139,207,91,${Math.max(.42,1-i*.025)})`;
      rounded(part.x*CELL+pad,part.y*CELL+pad,CELL-pad*2,CELL-pad*2,i===0?5:4);
      if(i===0){ctx.fillStyle='#172319';const ex=part.x*CELL+(direction.x===1?14:direction.x===-1?5:direction.x===0?7:7);const ey=part.y*CELL+(direction.y===1?14:direction.y===-1?5:direction.y===0?7:7);ctx.beginPath();ctx.arc(ex,ey,1.5,0,Math.PI*2);ctx.fill();}
    });
  }
  function rounded(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function beep(freq,duration){if(!soundOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.value=.045;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}catch(e){}}

  mainBtn.addEventListener('click',()=>{if(paused){togglePause();return;}start();});
  pauseBtn.addEventListener('click',togglePause);
  restartBtn.addEventListener('click',start);
  soundBtn.addEventListener('click',()=>{soundOn=!soundOn;soundBtn.textContent=soundOn?'♫':'♪';});
  document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>setDirection(b.dataset.dir)));

  let touchStart=null;
  canvas.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});
  canvas.addEventListener('touchend',e=>{
    if(!touchStart)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
    setDirection(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
  },{passive:true});
  document.addEventListener('keydown',e=>{const k={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};if(k[e.key]){e.preventDefault();setDirection(k[e.key]);}if(e.key===' '){e.preventDefault();togglePause();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!paused)togglePause();});

  // Initial board and start screen
  snake=[{x:8,y:9},{x:7,y:9},{x:6,y:9}];food={x:12,y:9};score=0;updateStats();draw();
})();
