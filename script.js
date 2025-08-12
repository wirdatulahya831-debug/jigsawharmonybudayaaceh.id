let state = {theme:null, hints:2, time:300, timer:null, score:0};
const IMAGES = {
  keragaman: 'tari saman.jpg',
  meugang: 'tradisi-meugang-aceh-8wby-dom.jpg',
  gotong: 'peusijuk-tradisi-warisan-leluhur-masyarakat-aceh-Er3ThqQ5eV.jpg'
};

function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}
function openWelcome(){ showPage('page-welcome'); }
function openMenu(){ showPage('page-menu'); }
function startPuzzle(theme){
  state.theme=theme; state.hints=2; state.time=300;
  document.getElementById('theme-title').textContent=theme==='keragaman'?'Keragaman Budaya':theme==='meugang'?'Tradisi Meugang':'Gotong Royong';
  document.getElementById('hints').textContent=state.hints;
  buildPuzzle();
  startTimer();
  showPage('page-puzzle');
}
function buildPuzzle(){
  const board=document.getElementById('board'), pool=document.getElementById('pool');
  board.innerHTML=''; pool.innerHTML='';
  for(let i=0;i<9;i++){
    const cell=document.createElement('div');
    cell.className='cell'; cell.dataset.index=i;
    cell.addEventListener('dragover',e=>e.preventDefault());
    cell.addEventListener('drop',dropPiece);
    board.appendChild(cell);
  }
  let order=[...Array(9).keys()].sort(()=>Math.random()-0.5);
  order.forEach(i=>{
    let piece=document.createElement('div');
    piece.className='piece'; piece.draggable=true;
    piece.dataset.piece=i;
    piece.style.backgroundImage=`url('${IMAGES[state.theme]}')`;
    piece.style.backgroundPosition=`-${(i%3)*100}px -${Math.floor(i/3)*100}px`;
    piece.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',piece.dataset.piece));
    pool.appendChild(piece);
  });
}
function dropPiece(e){
  const pieceIndex=e.dataTransfer.getData('text/plain');
  const piece=document.querySelector(`.piece[data-piece='${pieceIndex}']`);
  e.target.innerHTML=''; e.target.appendChild(piece);
  piece.style.width='100%'; piece.style.height='100%';
  checkComplete();
}
function checkComplete(){
  const cells=document.querySelectorAll('#board .cell');
  if([...cells].every((c,i)=>c.firstChild && c.firstChild.dataset.piece==i)){
    clearInterval(state.timer);
    setTimeout(()=>{prepareReflection(); showPage('page-reflection');},500);
  }
}
function giveHint(){
  if(state.hints>0){ 
    alert('Clue: Perhatikan ciri khas gambar budaya Aceh.'); 
    state.hints--; 
    document.getElementById('hints').textContent=state.hints;
  }
}
function startTimer(){
  clearInterval(state.timer);
  updateTimer();
  state.timer=setInterval(()=>{
    state.time--; 
    updateTimer(); 
    if(state.time<=0){
      clearInterval(state.timer); 
      prepareReflection(); 
      showPage('page-reflection');
    }
  },1000);
}
function updateTimer(){
  const m=String(Math.floor(state.time/60)).padStart(2,'0'), s=String(state.time%60).padStart(2,'0');
  document.getElementById('timer').textContent=`${m}:${s}`;
}
function restartToMenu(){clearInterval(state.timer); openMenu();}
function prepareReflection(){
  const qs={
    keragaman:['Bagaimana keragaman budaya mempengaruhi kehidupanmu?'],
    meugang:['Apa makna Tradisi Meugang bagi keluargamu?'],
    gotong:['Bagaimana gotong royong membantu masyarakatmu?']
  };
  document.getElementById('reflection-question').textContent=qs[state.theme][0];
}
function submitReflection(){
  if(document.getElementById('reflection-answer').value.length<10){
    alert('Minimal 10 karakter');return;
  }
  prepareEval(); 
  showPage('page-eval');
}
function prepareEval(){
  const qBank=[
    {q:'Apa tujuan tradisi Meugang?',o:['Merayakan panen','Menyambut Ramadhan'],a:1},
    {q:'Apa manfaat gotong royong?',o:['Mempererat persatuan','Menghabiskan waktu'],a:0},
    {q:'Keragaman budaya menyebabkan?',o:['Saling belajar','Satu bahasa'],a:0}
  ];
  const c=document.getElementById('eval-container'); c.innerHTML='';
  qBank.forEach((s,i)=>{
    let div=document.createElement('div'); div.className='soal'; div.innerHTML=`<p>${i+1}. ${s.q}</p>`;
    s.o.forEach((opt,oi)=>{div.innerHTML+=`<label><input type="radio" name="q${i}" value="${oi}"> ${opt}</label>`});
    c.appendChild(div);
  });
  state.evalQuestions=qBank;
}
function finishEval(){
  let sc=0;
  state.evalQuestions.forEach((s,i)=>{
    const v=document.querySelector(`input[name=q${i}]:checked`);
    if(v&&+v.value===s.a)sc+=Math.floor(100/state.evalQuestions.length);
  });
  state.score=sc;
  document.getElementById('final-score').textContent=sc;
  document.getElementById('final-badge').src=sc>=80?'badge-emas.png':sc>=50?'badge-perak.png':'badge-perunggu.png';
  showPage('page-end');
}
document.getElementById('toggle-music').addEventListener('click',()=>{
  const audio=document.getElementById('bg-music');
  if(audio.paused){
    audio.play();
    document.getElementById('toggle-music').textContent='⏸ Musik';
  } else {
    audio.pause();
    document.getElementById('toggle-music').textContent='▶ Musik';
  }
});
function finishEval(score) {
  document.getElementById('final-score').textContent = score;

  let badge = document.getElementById('final-badge');
  if (score >= 80) {
    badge.src = 'badge-emas.png';
  } else if (score >= 50) {
    badge.src = 'badge-perak.png';
  } else {
    badge.src = 'badge-perunggu.png';
  }

  showPage('page-end');
}