import type { WebsiteDesign } from "./types";

const faces = `<g fill="#423753"><ellipse cx="50" cy="61" rx="4" ry="6"/><ellipse cx="78" cy="61" rx="4" ry="6"/>
  <path d="M58 67q6 9 12 0" fill="none" stroke="#423753" stroke-width="4" stroke-linecap="round"/></g>`;
const sun = `<path d="M64 6v12m0 92v12M6 64h12m92 0h12M23 23l9 9m64 64 9 9M23 105l9-9m64-64 9-9" stroke="#ffaf19" stroke-width="10" stroke-linecap="round"/>
  <circle cx="64" cy="64" r="36" fill="#ffce33"/><path d="M40 53q7-13 20-14" fill="none" stroke="#ffed85" stroke-width="7" stroke-linecap="round"/>${faces}`;
const cloud = `<g transform="translate(0 9)"><path d="M31 90a24 24 0 0 1 2-48 33 33 0 0 1 64 0 24 24 0 0 1 0 48Z" fill="#6bcfff"/>
  <path d="M12 80h105q-5 13-20 13H31q-14 0-19-13" fill="#3badf4"/><path d="M46 38q6-13 19-13" stroke="#b4ecff" stroke-width="8" stroke-linecap="round" fill="none"/>${faces}</g>`;
const moon = `<path d="M80 15A51 51 0 1 0 114 89Q49 82 80 15" fill="#a27cff"/><path d="M29 55q4-19 22-24" fill="none" stroke="#d6bdff" stroke-width="7" stroke-linecap="round"/>
  <g transform="translate(-4 15) rotate(-13 55 56)">${faces}</g><path d="M98 26l5 13 15 6-15 5-5 15-6-15-14-5 14-6Z" fill="#ffca20"/>`;

const fox = `<svg viewBox="0 0 160 145" aria-hidden="true">
  <path d="M56 136Q7 150 6 78q38 4 50 58" fill="#f67516"/><path d="M6 78q20 1 28 12l-22 18Q7 97 6 78" fill="#ffdb99"/>
  <ellipse cx="82" cy="138" rx="64" ry="6" fill="var(--line)"/>
  <rect x="47" y="61" width="78" height="76" rx="30" fill="#e86118"/>
  <path d="M28 58Q14-19 63 25H107Q156-20 144 58q12 50-58 50T28 58" fill="#ff8e28"/>
  <path d="M35 38Q28 7 50 28M137 38Q144 7 122 28" fill="#9e4219"/>
  <path d="M28 73Q46 51 86 81Q118 53 145 72Q144 108 86 108T28 73" fill="#fff1d6"/>
  <g fill="#452930"><ellipse cx="62" cy="55" rx="8" ry="12"/><ellipse cx="110" cy="55" rx="8" ry="12"/><path d="M78 73q8-4 16 0-8 18-16 0"/></g>
  <g fill="white"><circle cx="65" cy="50" r="3"/><circle cx="113" cy="50" r="3"/></g>
  <path d="M75 85q6 7 11-4 5 11 12 4" fill="none" stroke="#452930" stroke-width="3" stroke-linecap="round"/>
  <path d="M43 96 86 107 129 96V132L86 142 43 132Z" fill="#30b6f6"/><path d="M86 107 129 96V132L86 142Z" fill="#2288da"/>
  <g fill="#ffae33"><circle cx="44" cy="117" r="10"/><circle cx="128" cy="117" r="10"/></g></svg>`;

const rounded = 'ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
export const duolingo: WebsiteDesign = {
  slug: "duolingo", brand: "Duolingo", category: "Education", example: "LingoPod",
  summary: "A bite-sized Spanish lesson with illustrated choices, raised buttons and instant feedback.",
  light: ["#ffffff", "#e6f7ff", "#343740", "#656870", "#e1e4e8", "#66cc10", "#173400"],
  dark: ["#12232d", "#164264", "#f6fafd", "#b4c4cd", "#334958", "#83e629", "#14340a"],
  font: rounded, display: rounded, weight: 800, radius: 16,
  rules: [
    "Keep a single exercise in a centered column no wider than 630px. Place the step counter at the end of a rounded progress track.",
    "Pair a friendly illustrated guide with a short instruction in a speech bubble. Keep the target word bold and distinct.",
    "Use three equal answer buttons with 2px outlines, a 4px lower edge and 16px corners. Depress the selected option and add a blue fill and stroke.",
    "Size each illustration to 128px and give every option a short text label. Keep all three choices in one row down to 320px.",
    "Reserve green for progress, success and the next action. Use explicit retry text alongside red feedback so the message works without color.",
    "At 560px, shorten the guide and gaps and move feedback above a full-width action. Preserve the question on a missed attempt.",
    "Keep the first view focused on one exercise. Carry its guide and rounded buttons into a lesson trail, using a dotted path between illustrated stops and a completion mark for each lesson.",
    "Reuse the artwork for both the quiz and review deck. Hide the translation until the card is turned over and always provide a text alternative to the picture.",
    "Make topic switching reset only the active question. Retain completed lessons while the page is open and use a single live status for lesson feedback.",
  ],
  body: `<div class="lesson" id="lesson"><header><b>lingopod</b><div role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><i></i></div>
    <span id="count">1 / 3</span><a href="#trail">Lessons ↓</a></header>
    <main><h1>Spanish <span>·</span> <span id="topic">The sky</span></h1>
    <div class="question">${fox}<p aria-live="polite">Which one means <strong lang="es">el sol</strong>?</p></div>
    <section aria-label="Choose the translation">
      ${[["Cloud", cloud], ["Sun", sun], ["Moon", moon]].map(([name, art])=>`<button aria-pressed="false"><svg viewBox="0 0 128 128" aria-hidden="true">${art}</svg>${name}</button>`).join("")}
    </section>
    </main>
    <footer><div><output>Pick a picture to begin.</output><button disabled id="check">Check</button></div></footer></div>
    <template id="pictures">
      <svg viewBox="0 0 128 128"><path stroke="#87421b" stroke-width="8" d="M63 40Q68 16 55 9"/><ellipse transform="rotate(-27 84 20)" cx="84" cy="20" rx="19" ry="10" fill="#68c520"/>
      <path d="M64 37C124 8 127 129 64 112C4 130 4 7 64 37" fill="#ff5961"/><path d="M30 57Q35 43 45 46" stroke="#ffb5ae" fill="none" stroke-width="7" stroke-linecap="round"/><g transform="translate(0 8)">${faces}</g></svg>
      <svg viewBox="0 0 128 128"><circle cx="64" cy="70" r="48" fill="#ff981e"/><ellipse transform="rotate(27 48 18)" cx="48" cy="18" rx="21" ry="10" fill="#5fbe1e"/>
      <path d="M31 53Q36 40 48 39" stroke="#ffd67d" stroke-width="7" stroke-linecap="round" fill="none"/><g transform="translate(0 7)">${faces}</g></svg>
      <svg viewBox="0 0 128 128"><path stroke="#824112" stroke-width="8" d="M64 35Q56 12 76 8"/><path d="M43 38C51 14 78 14 85 38C93 64 109 64 109 87C109 131 19 131 19 87C19 64 35 64 43 38" fill="#a2d625"/>
      <ellipse transform="rotate(27 46 20)" cx="46" cy="20" rx="15" ry="8" fill="#5db620"/><g transform="translate(0 16)">${faces}</g></svg>
      <svg viewBox="0 0 128 128"><path fill="#ffcd29" stroke="#ffcd29" stroke-linejoin="round" stroke-width="11" d="M64 11L78 45 116 48 87 75 96 111 64 91 32 111 41 75 12 48 50 45Z"/>${faces}</svg>
      <svg viewBox="0 0 128 128"><path fill="#ffae17" d="M51 91L64 127 78 91"/><path fill="#ff515a" d="M49 57Q20 65 26 109L64 91 102 109Q108 65 80 57Z"/>
      <path fill="#6fcff5" d="M45 97Q24 50 64 6Q104 50 83 97Z"/><path fill="#ef445d" d="M46 34Q50 21 64 6Q78 21 82 34Z"/><circle cx="64" cy="62" r="21" fill="#e3f9ff"/>${faces}</svg>
      <svg viewBox="0 0 128 128"><circle cx="64" cy="63" r="44" fill="#ad89fc"/><path d="M25 53C-24 79 32 94 95 81Q145 66 104 52" fill="none" stroke="#fbc735" stroke-width="9"/><g transform="translate(0 -6)">${faces}</g></svg>
    </template>
    <div class="chapter" id="trail">
      <div><small>SPANISH &nbsp; / &nbsp; UNIT ONE</small><h2>A little Spanish every day.</h2>
        <div class="copy">Pick a lesson to start a new round. Each one teaches three words with pictures.</div>
        <output id="score">0 of 3 lessons complete</output>
      </div>
      <div class="trail" role="group" aria-label="Choose a lesson">
        <svg viewBox="0 0 320 340" aria-hidden="true"><path d="M100 54Q328 44 205 169Q100 302 97 282" fill="none" stroke="var(--line)" stroke-width="12" stroke-linecap="round" stroke-dasharray="4 20"/></svg>
        <button aria-pressed="true"><span>The sky<small>Lesson 1</small></span></button>
        <button aria-pressed="false"><span>Fruit<small>Lesson 2</small></span></button>
        <button aria-pressed="false"><span>Space<small>Lesson 3</small></span></button>
      </div>
    </div>
    <div class="study"><div class="chapter">
      <div class="deck">
        <button id="turn" aria-label="Flip flashcard"><svg aria-hidden="true" viewBox="0 0 128 128"></svg><span></span><small>Flip card ↻</small></button>
        <div><button id="prev" aria-label="Previous flashcard">←</button><span id="card-number"></span><button id="next" aria-label="Next flashcard">→</button></div>
      </div>
      <div><small>WORD REVIEW</small><h2>Do you remember?</h2>
        <div class="copy">Try all nine flashcards. Say each word in English, then flip the card to check your answer.</div>
        <output id="read" aria-live="polite"></output>
      </div>
    </div></div>
    <nav><b>lingopod</b><a href="#lesson">Practice again ↑</a></nav>`,
  css: `body{font-weight:650}.lesson{min-height:min(100svh,850px);display:flex;flex-direction:column}
    header,footer div,.question,section{display:flex;align-items:center;gap:24px}
    header,footer div{width:min(90%,900px);margin:auto;justify-content:space-between}
    header{min-height:84px;font-size:17px}header b{color:#488600;font-size:29px;font-weight:900;letter-spacing:-.055em}
    [data-theme=dark] header b{color:var(--accent)}header div{height:17px;flex:1;border-radius:20px;background:var(--line)}
    i{display:block;height:100%;border-radius:inherit;background:var(--accent);width:0;transition:width .25s}
    i::after{content:"";display:block;position:relative;top:4px;left:5%;width:90%;height:5px;background:#fff5;border-radius:10px}
    #count{color:var(--muted);font-weight:800}
    main{width:min(92%,630px);margin:auto;padding:18px 0 44px}
    h1{font-size:clamp(26px,3vw,33px);letter-spacing:-.035em}h1 span{color:var(--muted)}
    .question{margin:16px 0 25px 4px}.question svg{width:136px;flex:none}
    p{border:2px solid var(--line);border-radius:var(--radius);font-size:clamp(18px,2.3vw,23px);padding:15px 21px;position:relative;text-wrap:balance}
    p::before{content:"";position:absolute;width:15px;height:15px;left:-10px;top:calc(50% - 8px);background:var(--bg);border:solid var(--line);border-width:0 0 2px 2px;transform:rotate(45deg)}
    strong{white-space:nowrap;font-weight:900;border-bottom:2px dashed var(--muted)}
    section{gap:16px}button{border:2px solid var(--line);border-radius:var(--radius);box-shadow:0 4px var(--line);background:var(--bg);color:inherit;font-weight:800}
    section button{flex:1;padding:18px 0;font-size:19px}button svg{width:min(80%,128px);display:block;margin:0 auto 14px}
    section button:enabled:hover{background:var(--surface)}section button[aria-pressed=true]{border-color:#28b4fa;box-shadow:0 2px #189edb;background:var(--surface);transform:translateY(2px)}
    button:disabled{cursor:default}footer{border-top:2px solid var(--line);margin-top:auto}
    footer div{min-height:112px;padding:22px 0 26px}output{color:var(--muted);font-size:18px}
    #check{padding:14px 20px;min-width:155px;text-transform:uppercase;letter-spacing:1px;color:var(--on-accent);background:var(--accent);border:none;box-shadow:0 4px #459904}
    #check:focus-visible{outline:3px solid var(--ink);outline-offset:6px}
    #check:enabled:hover{filter:brightness(1.07)}#check:disabled{color:var(--muted);box-shadow:none;background:var(--line)}
    footer[data-state=correct]{background:color-mix(in srgb,var(--accent) 18%,var(--bg))}footer[data-state=correct] output{color:var(--ink)}
    footer[data-state=retry]{background:color-mix(in srgb,#ff4a58 12%,var(--bg))}footer[data-state=retry] output{color:var(--ink)}
    @media(max-width:560px){header{gap:14px;min-height:65px}header b{font-size:22px}.question{gap:16px;margin:26px 0}.question svg{width:26%}p{padding:12px}section{gap:8px}section button{font-size:16px;padding:15px 0}footer div{flex-direction:column;gap:18px;text-align:center}#check{width:100%}output{font-size:16px}}
    header a,nav a,.chapter>div>small{font-size:14px;font-weight:850;color:#18769d}
    [data-theme=dark] header a,[data-theme=dark] nav a,[data-theme=dark] .chapter>div>small{color:#76d4ff}
    #topic{color:inherit}
    .chapter,nav{width:min(88%,900px);margin:auto}
    .chapter{display:grid;grid-template-columns:44% 44%;gap:12%;align-items:center;padding:80px 0}
    #trail{border-top:2px solid var(--line)}
    h2{font-size:clamp(36px,4.5vw,54px);line-height:1.06;letter-spacing:-.045em;margin:14px 0 24px}
    .copy{color:var(--muted);font-size:18px;line-height:1.55;font-weight:550;margin-bottom:20px}
    .chapter output{font-size:16px;font-weight:800;color:#428000}[data-theme=dark] .chapter output{color:var(--accent)}
    .trail{max-width:356px;position:relative;display:grid;gap:26px}
    .trail>svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
    .trail button{display:flex;width:72%;align-items:center;gap:16px;padding:10px 15px;text-align:left;font-size:19px}
    .trail button svg{width:68px;margin:0;flex:none}.trail button:nth-of-type(2){margin-left:auto}
    .trail small,#turn small{display:block;font-size:14px;color:var(--muted);margin-top:4px}
    .trail button[aria-pressed=true]{box-shadow:0 4px #489600;border-color:var(--accent)}
    .study{background:var(--surface)}
    .deck{display:grid;gap:34px;justify-items:center}
    #turn{position:relative;width:min(86%,272px);padding:24px;box-shadow:0 4px var(--line),8px 12px var(--bg),9px 14px var(--line),16px 20px var(--bg);font-size:28px}
    #turn svg{width:144px}#turn small{margin-top:16px}
    .deck div,nav{display:flex;align-items:center;justify-content:space-between;gap:18px}
    .deck div button{font-size:22px;padding:5px 13px;border-radius:13px}
    .chapter button:hover{border-color:#42bafa}
    nav{padding:36px 0}nav b{font-size:24px;color:#488600;letter-spacing:-.04em}[data-theme=dark] nav b{color:var(--accent)}
    @media(max-width:680px){.chapter{grid-template-columns:100%;gap:28px;padding:58px 0}.trail{width:100%;margin:auto}.trail button{width:78%;font-size:17px}.deck{order:2}.copy{font-size:16px}header a{font-size:12px}header{gap:10px}}

  `,
  js: `const $=s=>document.querySelector(s);
    const lessons=[
      [['el sol',1,'Sun'],['la luna',2,'Moon'],['la nube',0,'Cloud']],
      [['la pera',2,'Pear'],['la manzana',0,'Apple'],['la naranja',1,'Orange']],
      [['la estrella',0,'Star'],['el planeta',2,'Planet'],['el cohete',1,'Rocket']]
    ];
    let questions=lessons[0];
    const choices=[...document.querySelectorAll('section button')], check=$('#check');
    let step=0, selected=-1, correct=false, mistakes=0;
    function message(state,text){
      $('footer').dataset.state=state;
      $('output').textContent=text;
    }
    function progress(completed){
      $('header div').setAttribute('aria-valuenow',completed);
      $('header i').style.width=completed*100/questions.length+'%';
    }
    choices.forEach((choice,i)=>choice.onclick=()=>{
      selected=i;
      choices.forEach((b,index)=>b.setAttribute('aria-pressed',String(i===index)));
      check.disabled=false;
      message('','Ready to check?');
    });
    check.onclick=()=>{
      if(correct){
        step=(step+1)%questions.length;
        if(step===0)mistakes=0;
        correct=false;selected=-1;
        choices.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false')});
        $('strong').textContent=questions[step][0];$('#count').textContent=(step+1)+' / '+questions.length;
        check.textContent='Check';check.disabled=true;
        progress(step);message('','Pick a picture.');choices[0].focus();
      }else if(selected!==questions[step][1]){
        mistakes++;message('retry','Try again. Choose another picture.');
        check.disabled=true;choices[selected].focus();
      }else{
        correct=true;
        choices.forEach(b=>b.disabled=true);
        progress(step+1);
        const done=step+1===questions.length;
        if(done){
          completed.add(topic);
          stops[topic].querySelector('small').textContent='✓ Complete';
          $('#score').textContent=completed.size+' of 3 lessons complete';
        }
        message('correct',done?'Lesson complete! '+(mistakes?'All three words learned.':'Perfect score!'):'Correct! '+questions[step][0]+' means '+choices[selected].textContent.toLowerCase()+'.');
        check.textContent=done?'Play again':'Continue';
      }
    };
    const stops=[...document.querySelectorAll('.trail button')], completed=new Set();
    const art=[...choices.map(b=>b.querySelector('svg')),...$('#pictures').content.querySelectorAll('svg')].map(svg=>svg.innerHTML);
    let topic=0;
    stops.forEach((b,n)=>{
      const svg=choices[0].querySelector('svg').cloneNode(false);svg.innerHTML=art[[1,3,8][n]];b.prepend(svg);
      b.onclick=()=>{
        topic=n;questions=lessons[n];correct=false;step=mistakes=0;selected=-1;
        stops.forEach(t=>t.ariaPressed=String(t===b));
        $('#topic').textContent=['The sky','Fruit','Space'][n];
        choices.forEach((choice,j)=>{
          choice.querySelector('svg').innerHTML=art[n*3+j];
          choice.lastChild.textContent=questions.find(q=>q[1]===j)[2];choice.disabled=false;choice.ariaPressed='false';
        });
        $('strong').textContent=questions[0][0];$('#count').textContent='1 / 3';
        check.textContent='Check';check.disabled=true;
        progress(0);message('','Pick a picture to begin.');$('#lesson').scrollIntoView();choices[0].focus({preventScroll:true});
      };
    });
    const deck=lessons.flat(),turn=$('#turn');let card=0;
    function flip(answer){
      const [es,index,en]=deck[card],word=answer?en:es;
      $('#turn svg').innerHTML=art[Math.floor(card/3)*3+index];
      $('#turn span').textContent=word;$('#turn span').lang=answer?'en':'es';
      turn.ariaPressed=String(answer);turn.ariaLabel='Flip flashcard, '+word;
      $('#card-number').textContent=(card+1)+' / '+deck.length;
      $('#read').textContent=answer?es+' = '+en:'';
    }
    turn.onclick=()=>flip(turn.ariaPressed!=='true');
    $('#next').onclick=()=>{card=(card+1)%deck.length;flip(false)};
    $('#prev').onclick=()=>{card=(card+deck.length-1)%deck.length;flip(false)};
    flip(false);`,
};
