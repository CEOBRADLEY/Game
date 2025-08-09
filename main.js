const qTotal = 10;
const qNumEl = document.getElementById('qNum');
const qTotalEl = document.getElementById('qTotal');
const scoreEl = document.getElementById('score');
const questionEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const nextBtn = document.getElementById('next');
const restartBtn = document.getElementById('restart');
const modeSel = document.getElementById('mode');
const streakEl = document.getElementById('streak');
const barEl = document.getElementById('bar');
const cheetahRun = document.getElementById('cheetahRun');
const sndCorrect = document.getElementById('snd-correct');
const sndWrong = document.getElementById('snd-wrong');
const confetti = document.getElementById('confetti');

qTotalEl.textContent = qTotal;

let score = 0, qIndex = 0, currentAnswer = null, lock = false, streak = 0;

function rand(min, max){ return Math.floor(Math.random()*(max-min+1))+min; }

function updateProgress(){
  const pct = ((qIndex) / qTotal) * 100;
  barEl.style.width = pct + '%';
  cheetahRun.style.transform = `translateX(${pct*0.9}%)`;
}

function celebrate(){
  for(let i=0;i<16;i++){
    const span = document.createElement('span');
    span.className='paw';
    span.textContent = Math.random() < 0.5 ? '🐾' : '⭐';
    span.style.left = rand(10, 90) + 'vw';
    span.style.top = rand(-10, 10) + 'vh';
    confetti.appendChild(span);
    setTimeout(()=>span.remove(), 1300);
  }
}

function makeQuestion(){
  const mode = modeSel.value;
  let a,b,op,ans;
  const pick = mode === 'mix' ? ['add','sub','mul','div'][rand(0,3)] : mode;
  if (pick==='add'){ a = rand(10, 999); b = rand(10, 999); ans = a + b; op = '+'; }
  else if (pick==='sub'){ a = rand(50, 999); b = rand(10, a); ans = a - b; op = '−'; }
  else if (pick==='mul'){ a = rand(2, 12); b = rand(2, 12); ans = a * b; op = '×'; }
  else { b = rand(2, 12); ans = rand(2, 12); a = b * ans; op = '÷'; }
  return { text: `${a} ${op} ${b} = ?`, answer: ans };
}

function makeChoices(answer){
  const set = new Set([answer]);
  while (set.size < 4){
    const delta = rand(1, 10) * (Math.random() < 0.5 ? -1 : 1);
    set.add(answer + delta);
  }
  return Array.from(set).sort(()=>Math.random()-0.5);
}

function renderQuestion(){
  lock = false;
  const q = makeQuestion();
  currentAnswer = q.answer;
  questionEl.textContent = q.text;
  choicesEl.innerHTML = '';
  qNumEl.textContent = qIndex + 1;
  const choices = makeChoices(q.answer);

  choices.forEach(val => {
    const btn = document.createElement('button');
    btn.textContent = val;
    btn.onclick = () => pickAnswer(btn, val);
    choicesEl.appendChild(btn);
  });
  nextBtn.disabled = true;
  updateProgress();
}

function pickAnswer(btn, val){
  if (lock) return;
  lock = true;
  const correct = val === currentAnswer;
  if (correct){
    score++; scoreEl.textContent = score;
    btn.classList.add('correct');
    sndCorrect.currentTime = 0; sndCorrect.play();
    streak++; streakEl.textContent = streak;
    if (streak >= 3){ celebrate(); } // party on 3+ streak
  } else {
    btn.classList.add('wrong');
    sndWrong.currentTime = 0; sndWrong.play();
    streak = 0; streakEl.textContent = streak;
    // highlight the correct one
    [...choicesEl.children].forEach(b=>{
      if (parseInt(b.textContent) === currentAnswer) b.classList.add('correct');
    });
  }
  nextBtn.disabled = false;
}

nextBtn.onclick = () => {
  qIndex++;
  if (qIndex >= qTotal){ endGame(); } else { renderQuestion(); }
};

restartBtn.onclick = start;
modeSel.onchange = start;

function endGame(){
  questionEl.textContent = `Nice job! Final score: ${score}/${qTotal}`;
  choicesEl.innerHTML = '';
  nextBtn.disabled = true;
  celebrate();
}

function start(){
  score = 0; qIndex = 0; streak = 0;
  scoreEl.textContent = '0'; streakEl.textContent = '0';
  renderQuestion();
}
start();
