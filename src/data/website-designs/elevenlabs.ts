import type { WebsiteDesign } from "./types";

const sans = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const clips = [
  ["Glass garden", "A bright cascade of glass chimes", [659, 988, 784, 1175, 1319, 988, 784, 659]],
  ["Low orbit", "A slow pulse of deep, rounded bass", [110, 165, 220, 165, 131, 165, 131, 98]],
  ["Paper keys", "A soft melody on a felt piano", [392, 494, 587, 523, 392, 330, 294, 392]],
];

export const elevenlabs: WebsiteDesign = {
  slug: "elevenlabs", brand: "ElevenLabs", category: "AI", example: "Sonafold",
  summary: "An audio studio with textured color spheres, a playable waveform and adjustable sound effects.",
  light: ["#fafafa", "#ffffff", "#101010", "#616167", "#dedee1", "#121213", "#ffffff"],
  dark: ["#0d0d0e", "#19191c", "#f6f6f7", "#b2b2be", "#38383b", "#f5f5f6", "#141416"],
  font: sans, display: sans, weight: 500, radius: 24,
  rules: [
    "Use monochrome navigation and a centered headline with tight tracking. Set the heading between 42px and 78px at medium weight.",
    "Reserve color for sound identity. Repeat one textured sphere in the active player and the matching preset button.",
    "Keep one large player inside an 820px column. Use a 1px hairline, 24px corners and a broad, faint shadow.",
    "Scale vertical bars to the sample envelope. Draw elapsed time in solid ink and make the full waveform a keyboard-accessible seek control.",
    "Align a round play button, tabular time and speed selector on one baseline. Keep looping optional and off by default.",
    "At 640px, shrink the sphere and stack the preset buttons below the player. Keep transport controls visible while switching sounds.",
    "Pair the listening view with an edge-to-edge dark sequencer. Use an eight-column grid of round controls that reflect the same ordered notes as the waveform above.",
    "Let users hear a pattern without losing their changes. Keep preset selection, playback and reset tied to a single local audio buffer and announce the current mix.",
    "Follow the editor with an oversized textured orb and spare rows of sound recipes. Explain one concrete listening use for each timbre and link it directly to the player.",
  ],
  body: `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>
    <filter id="marble" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .023" numOctaves="3" seed="19" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="48" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="speckle"><feTurbulence baseFrequency=".67" numOctaves="3" type="fractalNoise"/></filter>
    </defs></svg>
    <header id="sounds"><b><i aria-hidden="true"></i>Sonafold</b><a href="#pattern">Sequencer</a><a href="#library">Library</a><button id="help">How it works ↗</button></header>
    <main><h1>Sound effects</h1><p>Choose a sound and shape its rhythm.</p>
      <section aria-label="Sample player" data-tone="0">
        <div class="track"><div class="orb" aria-hidden="true"></div><div aria-live="polite"><h2></h2><p id="description"></p></div></div>
        <label class="wave"><span aria-hidden="true"></span><input type="range" min="0" max="6" value="0" step=".01" aria-label="Playback position in seconds"/></label>
        <div class="controls"><button id="play" aria-label="Play"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2 18 10 5 18Z"/></svg></button>
        <time>0:00</time><span>/ 0:06</span>
        <select aria-label="Playback speed"><option value=".75">0.75×</option><option selected value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select>
        <button id="loop" aria-pressed="false"><svg width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6" aria-hidden="true"><path d="M3 11V7q0-3 4-3h10m-4-3 4 3-4 3m4 2v4q0 3-4 3H3m4 3-4-3 4-3"/></svg> Loop</button></div>
      </section>
      <div class="clips" role="group" aria-label="Sound effect presets">
        ${clips.map(([name],i)=>`<button data-tone="${i}" aria-pressed="${!i}"><span class="orb"></span>${name}</button>`).join("")}
      </div>
    </main>
    <dialog aria-label="About the sounds"><h2>About the sounds</h2><p>Each six-second sample plays eight notes synthesized in this browser. Drag the waveform to seek or use the arrow keys. Change the speed to shift both pitch and tempo.</p><button>Close</button></dialog>
    <div class="studio" id="pattern"><div class="inner">
      <div class="intro"><div><small>01 &nbsp; / &nbsp; SEQUENCER</small><h2>Write a melody.</h2></div>
        <p>Choose one pitch in each column. Play the sequence, then change a note to hear the difference.</p></div>
      <div class="machine" data-tone="0">
        <div class="channel"><div class="orb"></div><span id="instrument"></span><button id="restore">Reset notes ↺</button></div>
        <div id="pads" role="group" aria-label="Choose a pitch for each beat"></div>
        <div class="channel"><button id="listen">Play pattern</button><output id="mix">Original pattern</output><a href="#sounds">Open player ↑</a></div>
      </div>
    </div></div>
    <div class="inner" id="library">
      <div class="planet" data-tone="0"><div class="orb"></div></div>
      <div><small>02 &nbsp; / &nbsp; SOUND LIBRARY</small><h2>Pick a texture.</h2>
      ${['Add a glassy accent to a title reveal.','Set a deep pulse behind a night scene.','Give a quiet interlude a soft piano line.'].map((text,i)=>`
        <button data-tone="${i}"><span class="orb"></span><span>${clips[i][0]}<span>${text}</span></span>↗</button>`).join('')}
      </div>
    </div>
    <footer><b>Sonafold</b><span>Synthesized in your browser</span><a href="#sounds">Back to player ↑</a></footer>`,
  css: `header,header b,.track,.controls,.clips,.clips button,#loop{display:flex;align-items:center}
    header{width:min(90%,1200px);margin:auto;justify-content:space-between;height:78px;font-size:14px}
    header b{font-size:23px;letter-spacing:-.055em;gap:9px}header i{width:21px;height:23px;background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 8px);transform:skewY(-16deg)}
    button,select{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:0}button:hover{opacity:.78}
    main{width:min(92%,820px);margin:clamp(32px,4.5vw,78px) auto 48px;text-align:center}
    h1{font-size:clamp(42px,7vw,78px);letter-spacing:-.068em;line-height:1.02}
    p{color:var(--muted);line-height:1.5}main>p{font-size:18px;margin:16px 0 35px;letter-spacing:-.015em}
    section,dialog{background:var(--surface);color:var(--ink);padding:28px 32px;border-radius:var(--radius);border:1px solid var(--line);box-shadow:0 14px 42px -16px #22213b1f,0 2px 4px #0c001408}
    .track{text-align:left;gap:19px}h2{font-size:25px;letter-spacing:-.04em}.track p{font-size:15px;margin-top:5px}
    [data-tone="0"]{--a:#76dffc;--b:#e6ccff;--c:#3643ed;--d:#6010cb}
    [data-tone="1"]{--a:#defabb;--b:#ddfff9;--c:#20b9c8;--d:#0a4f61}
    [data-tone="2"]{--a:#ffe599;--b:#ffcfdf;--c:#fe7618;--d:#d40854}
    .orb{width:80px;aspect-ratio:1;border-radius:50%;position:relative;overflow:hidden;flex:none;background:var(--a);box-shadow:inset 0 -1px 3px #0002}
    .orb::before,.orb::after{content:"";position:absolute;inset:-25%}
    .orb::before{background:radial-gradient(ellipse at 45% 23%,#fff7,transparent 32%),conic-gradient(from 50deg,var(--b),var(--d),var(--a),var(--c),var(--b),var(--a),var(--b));filter:url(#marble)}
    .orb::after{filter:url(#speckle);mix-blend-mode:overlay;opacity:.72}
    .wave{display:block;height:86px;position:relative;margin:15px 0 12px}
    .wave span{display:flex;align-items:center;justify-content:space-between;height:100%}
    .wave i{border-radius:3px;width:.55%;background:var(--ink);opacity:.4}.wave i.elapsed{opacity:1}
    input{position:absolute;inset:0;opacity:0;cursor:pointer;margin:0;width:100%;height:100%}
    .wave:focus-within{outline:2px solid var(--ink);outline-offset:2px}
    .controls{font-size:14px;gap:7px;font-variant-numeric:tabular-nums}.controls span{color:var(--muted)}
    #play{display:grid;place-items:center;width:45px;height:45px;border-radius:50%;margin-right:9px;background:var(--accent);color:var(--on-accent)}
    #play:focus-visible,dialog button:focus-visible{outline-color:var(--ink)}
    select,#loop,.clips button{padding:9px 12px;border:1px solid var(--line);border-radius:40px;gap:7px;background:var(--surface)}select{margin-left:auto}
    #loop[aria-pressed=true],dialog button{background:var(--accent);color:var(--on-accent)}
    .clips{justify-content:center;gap:12px;margin-top:23px}.clips .orb{width:26px}.clips button{font-size:14px;gap:10px;padding:8px 17px 8px 9px}
    .clips button[aria-pressed=true]{border-color:var(--ink);box-shadow:0 0 0 .5px var(--ink)}
    dialog{width:min(92%,420px)}dialog p{margin:12px 0 20px}dialog::backdrop{background:#0006}dialog button{border-radius:20px;padding:10px 21px}
    @media(max-width:640px){header{height:64px}.clips{flex-direction:column;gap:8px}.clips button{width:100%}.track{gap:13px}.track p{font-size:14px}h2{font-size:21px}.orb{width:60px}section{padding:20px 15px}.controls{font-size:12px;gap:4px}select,#loop{padding:8px 5px}#play{width:37px;height:37px;margin-right:3px}.wave{height:68px}main>p{font-size:16px;margin:12px auto 25px}}
    header b{margin-right:auto}header{gap:26px}a:hover{text-decoration:underline}
    .inner,footer{width:min(88%,1050px);margin:auto}
    .studio{margin-top:90px;padding:90px 0;background:#101012;color:#fafafa}
    .intro,.channel,footer,#library button{display:flex;justify-content:space-between;align-items:center;gap:18px}
    .inner h2{font-size:clamp(40px,5.3vw,68px);line-height:1;letter-spacing:-.065em;margin:17px 0 24px}
    .intro p{font-size:17px;color:#c1c1cb;max-width:340px}
    .inner small{font:12px monospace;letter-spacing:.06em}
    .machine{background:#1c1c20;border:1px solid #343438;border-radius:24px;padding:clamp(14px,3vw,36px);margin-top:38px}
    .channel{font-size:14px;gap:13px}.channel .orb{width:34px}.channel span,.channel output{margin-right:auto}
    .channel button{border:1px solid #49494f;border-radius:28px;padding:11px 18px}
    .channel output{font-variant-numeric:tabular-nums;color:#ababba}
    #listen{background:white;color:#17171b}
    #pads{display:grid;grid-template-columns:repeat(8,1fr);gap:9px;padding:26px 0}
    #pads div{display:grid;gap:8px;text-align:center;font:12px monospace;color:#adadb6}
    #pads button{border-radius:9px;background:#2e2e33;color:#cccbd2;font-size:12px;min-height:40px;font-variant-numeric:tabular-nums}
    #pads button[aria-pressed=true]{color:#111;background:linear-gradient(145deg,var(--a),var(--b));box-shadow:0 0 28px -6px var(--c);font-weight:700}
    .machine button:focus-visible{outline-color:white}
    #library{display:grid;grid-template-columns:45% 48%;align-items:center;justify-content:space-between;padding:108px 0}
    .planet{padding:9%;position:relative;isolation:isolate}
    .planet::before,.planet::after{content:'';position:absolute;inset:4%;border:1px solid var(--line);border-radius:50%;z-index:-1}
    .planet::after{inset:0}
    .planet .orb{width:100%}
    #library button{width:100%;text-align:left;padding:22px 0;border-top:1px solid var(--line);font-size:20px;letter-spacing:-.035em}
    #library button .orb{width:44px}
    #library button>span:nth-child(2){margin-right:auto}
    #library button span span{display:block;margin-top:5px;font-size:15px;letter-spacing:0;line-height:1.4;color:var(--muted)}
    footer{padding:32px 0 50px;border-top:1px solid var(--line);font-size:14px}
    footer b{font-size:24px;letter-spacing:-.06em}footer span{color:var(--muted)}
    @media(max-width:760px){header a,footer span{display:none}.studio{padding:60px 0;margin-top:64px}.intro{display:block}.machine{margin-top:28px}
    #pads{gap:4px}#pads div{gap:5px}#pads button{min-height:34px;font-size:11px;border-radius:6px}.channel{gap:7px;font-size:12px}.channel button{padding:9px 11px}.channel output{display:none}
    #library{grid-template-columns:100%;padding:58px 0}.planet{margin:0 auto 42px;width:75%;max-width:295px}#library button{gap:12px}
    .inner{width:92%}.channel .orb{width:25px}.intro p{font-size:16px}}
  `,
  js: `const $=s=>document.querySelector(s), clips=${JSON.stringify(clips)};
    const play=$('#play'), seek=$('input'), loop=$('#loop'), speed=$('select'), presets=document.querySelectorAll('.clips button');
    const bars=Array.from({length:128},()=>$('.wave span').appendChild(document.createElement('i')));
    let context,source,samples,start,position=0,frame;
    function generate(i){
      active=i;
      const [title,description]=clips[i], notes=pattern[i];
      $('h2').textContent=title+(changes[i]?' · Edit':'');$('#description').textContent=description;
      $('section').dataset.tone=i;
      presets.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
      samples=new Float32Array(24000*6);
      notes.forEach((hz,n)=>{
        for(let k=n*18000;k<samples.length && k<(n+3)*18000;k++){
          const t=k/24000-n*.75, angle=t*hz*Math.PI*2;
          const gain=.18*Math.min(1,t*42)*Math.exp(-t*[3,2,4][i])*Math.min(1,(samples.length-k)/900);
          samples[k]+=gain*(Math.sin(angle)+.4*Math.sin(angle*[2.72,1.5,2][i])+.18*Math.sin(4.01*angle));
        }
      });
      bars.forEach((bar,n)=>{
        let peak=0;
        for(let k=n*1125;k<(n+1)*1125;k++)peak=Math.max(peak,Math.abs(samples[k]));
        bar.style.height=(6+peak*300)+'%';
      });
      display(0);syncGrid();
    }
    function display(t){
      seek.value=t;$('time').textContent='0:0'+Math.floor(t);
      bars.forEach((bar,n)=>bar.classList.toggle('elapsed',n<bars.length*t/6));
    }
    function icon(playing){
      play.setAttribute('aria-label',playing?'Pause':'Play');$('#listen').textContent=playing?'Pause pattern':'Play pattern';
      $('#play path').setAttribute('d',playing?'M4 3h4v14H4zM12 3h4v14h-4Z':'M5 2 18 10 5 18Z');
    }
    function stop(t){
      cancelAnimationFrame(frame);
      if(source){source.onended=null;source.stop();source.disconnect();source=null}
      icon(false);position=t;display(t);
    }
    function tick(){
      display(((context.currentTime-start)*source.playbackRate.value+position)%6);
      frame=requestAnimationFrame(tick);
    }
    function begin(){
      context??=new AudioContext();
      context.resume();
      source=context.createBufferSource();
      source.buffer=context.createBuffer(1,samples.length,24000);
      source.buffer.copyToChannel(samples,0);
      source.loop=loop.getAttribute('aria-pressed')==='true';
      source.playbackRate.value=Number(speed.value);
      source.connect(context.destination);
      source.onended=()=>stop(0);
      start=context.currentTime;source.start(0,position);icon(true);tick();
    }
    play.onclick=()=>source?stop(Number(seek.value)):begin();
    seek.oninput=speed.onchange=()=>{
      const resume=!!source;
      stop(Number(seek.value)%6);
      if(resume)begin();
    };
    loop.onclick=()=>{
      const enabled=loop.getAttribute('aria-pressed')!=='true';
      loop.setAttribute('aria-pressed',String(enabled));
      if(source)source.loop=enabled;
    };
    presets.forEach((b,i)=>b.onclick=()=>{stop(0);generate(i)});
    $('#help').onclick=()=>$('dialog').showModal();$('dialog button').onclick=()=>$('dialog').close();

    let active=0;
    const pattern=clips.map(clip=>[...clip[2]]),changes=clips.map(()=>0);
    function syncGrid(){
      const pitched=[...new Set(clips[active][2])].sort((a,b)=>b-a);
      $('.machine').dataset.tone=$('.planet').dataset.tone=active;
      $('#instrument').textContent=clips[active][0];
      $('#mix').textContent=changes[active]?changes[active]+' of 8 notes changed':'Original pattern';
      $('#pads').replaceChildren();
      pattern[active].forEach((note,n)=>{
        const column=document.createElement('div');
        pitched.forEach(hz=>{
          const b=document.createElement('button');
          const midi=Math.round(69+12*Math.log2(hz/440));
          b.textContent=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][midi%12]+(Math.floor(midi/12)-1);
          b.ariaLabel='Beat '+(n+1)+', '+b.textContent;
          b.ariaPressed=String(hz===note);
          b.onclick=()=>{
            const resume=!!source;
            pattern[active][n]=hz;
            changes[active]=pattern[active].filter((v,k)=>v!==clips[active][2][k]).length;
            stop(0);generate(active);
            $('#pads').children[n].children[pitched.indexOf(hz)].focus({preventScroll:true});
            if(resume)begin();
          };
          column.append(b);
        });
        column.append('0'+(n+1));$('#pads').append(column);
      });
    }
    $('#restore').onclick=()=>{stop(0);pattern[active]=[...clips[active][2]];changes[active]=0;generate(active)};
    $('#listen').onclick=()=>play.click();
    document.querySelectorAll('#library button').forEach((b,i)=>b.onclick=()=>{
      presets[i].click();$('#sounds').scrollIntoView();play.focus({preventScroll:true});
    });
    generate(0);`,
};
