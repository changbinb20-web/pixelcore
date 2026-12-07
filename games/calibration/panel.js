let gauge, message, counter, overlay, previous = 0, sound;
const held = new Map();

export function connectPanel(app, mode) {
  gauge = document.querySelector('#meters');
  message = document.querySelector('#task');
  counter = document.querySelector('#count');
  overlay = document.querySelector('#marks').getContext('2d');
  document.querySelector('#mode').textContent = mode;
  const soundButton = document.querySelector('#sound');
  soundButton.onclick = async () => {
    if (!sound) sound = new AudioContext();
    if (soundButton.getAttribute('aria-pressed') === 'true') await sound.suspend();
    else await sound.resume();
    const enabled = sound.state === 'running';
    soundButton.setAttribute('aria-pressed', String(enabled));
    soundButton.textContent = enabled ? '소리 켬' : '소리 끔';
    if (enabled) ping();
  };
  for (const button of document.querySelectorAll('[data-action]')) {
    const action = button.dataset.action;
    button.onpointerdown = e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      held.set(e.pointerId, action);
      if (action === 'jump' || action === 'interact') app.input.script.tap(action, 2);
      else app.input.script.hold(action);
      button.classList.add('held');
    };
    button.onlostpointercapture = e => {
      held.delete(e.pointerId);
      if (![...held.values()].includes(action)) {
        if (action === 'left' || action === 'right') app.input.script.release(action);
        button.classList.remove('held');
      }
    };
  }
  window.addEventListener('blur', () => {
    for (const action of held.values()) app.input.script.release(action);
    held.clear();
    document.querySelectorAll('.held').forEach(b => b.classList.remove('held'));
  });
  document.querySelector('#reset').onclick = () => location.reload();
}

function ping() {
  if (sound?.state !== 'running') return;
  const tone = sound.createOscillator(), gain = sound.createGain(), now = sound.currentTime;
  tone.type = 'sine';
  tone.frequency.setValueAtTime(520,now);
  tone.frequency.exponentialRampToValueAtTime(780,now+.12);
  gain.gain.setValueAtTime(.06,now);
  gain.gain.exponentialRampToValueAtTime(.001,now+.22);
  tone.connect(gain).connect(sound.destination);
  tone.start(now); tone.stop(now+.23);
}

export function showState(sim, stations, width, height) {
  if (!overlay) return;
  const active = sim.active.size;
  if (active !== previous) { if (active > previous) ping(); previous = active; }
  const x = sim.ctl.anim.x;
  const next = stations.findIndex((_,i) => !sim.active.has(i));
  const inReach = stations.some((at,i) => Math.abs(at-x)<=28 && !sim.active.has(i));
  const text = sim.done ? '검사 완료 · 모든 계기가 정상입니다' : next < 0 ? '오른쪽 출구로 이동하세요 →' :
    inReach ? '계기 앞에서 작동 버튼을 누르세요' : '점멸하는 계기로 이동하세요';
  if (message.textContent !== text) message.textContent = text;
  counter.textContent = String(active).padStart(2,'0')+' / 03';
  overlay.clearRect(0,0,width,height);
  stations.forEach((at,i) => {
    const on = sim.active.has(i);
    gauge.children[i].classList.toggle('on',on);
    const sx = Math.round(at-sim.cam.x), sy = Math.round(189-sim.cam.y);
    overlay.fillStyle = on ? '#98ffd0' : '#ffd17b';
    const bob = on ? 0 : Math.round(Math.sin(sim.ticks/14)*2);
    overlay.fillRect(sx-3,sy-6+bob,7,2);
    overlay.fillRect(sx-1,sy-4+bob,3,2);
    overlay.fillRect(sx,sy-2+bob,1,1);
  });
}
