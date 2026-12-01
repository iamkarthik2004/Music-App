const tracks = [
  { name: 'Malikapuram Pamba', artist: 'RingtoneMasterMalayalam', src: 'tracks/malikapuram-pamba.mp3', thumb: 'thumbnails/malikapuram-pamba.jpg', color: 'linear-gradient(135deg,#7358b5,#20274e)', seconds: 14, url: 'https://youtube.com/shorts/aBAbOWJ9RUg?si=Ai2l84VByzceIi4f' },
  { name: 'Golden Hour', artist: 'Rhythm Originals', src: 'tracks/golden.wav', thumb: 'thumbnails/golden-hour.svg', color: 'linear-gradient(135deg,#e9a44e,#8c395a)', seconds: 24 },
  { name: 'NGB Violin BGM', artist: 'Sreejesh Manarcadu', src: 'tracks/ngb-violin-bgm.mp3', thumb: 'thumbnails/ngb-violin-bgm.jpg', color: 'linear-gradient(135deg,#c94b6d,#42183a)', seconds: 28, url: 'https://youtu.be/QTbL4g4145M?si=oXLpVgdI0Qwtnqfv' },
  { name: 'Ocean Echoes', artist: 'Rhythm Originals', src: 'tracks/ocean.wav', thumb: 'thumbnails/ocean-echoes.svg', color: 'linear-gradient(135deg,#2bb9ad,#18376a)', seconds: 24 },
  { name: 'Neon Skyline', artist: 'Rhythm Originals', src: 'tracks/neon.wav', thumb: 'thumbnails/neon-skyline.svg', color: 'linear-gradient(135deg,#b9ff79,#215c55)', seconds: 24 }
];

const $ = id => document.getElementById(id), audio = $('audio');
let index = 0, shuffle = false, repeat = false;

const format = s => Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';

const ytIcon = '<svg class="yt-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>';
const extIcon = '<svg class="ext-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function render() {
  $('track-count').textContent = `${tracks.length} TRACKS`;
  $('playlist').replaceChildren(...tracks.map((t, i) => {
    const item = document.createElement('div');
    item.className = 'track' + (i === index ? ' active' : '');
    item.setAttribute('role', 'button');
    item.tabIndex = 0;

    const linkHtml = t.url
      ? `<a class="track-link" href="${t.url}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${t.name} on YouTube">${ytIcon}<span>Watch on YouTube</span>${extIcon}</a>`
      : '';

    item.innerHTML = `<span class="thumb" style="background:${t.color}"><img src="${t.thumb}" alt="${t.name} cover" loading="lazy" decoding="async"></span><span class="track-info"><strong>${t.name}</strong><small>${t.artist}</small>${linkHtml}</span><span class="length">${format(t.seconds)}</span>`;

    item.onclick = () => load(i, true);
    item.onkeydown = e => {
      if (e.target.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        load(i, true);
      }
    };

    const link = item.querySelector('.track-link');
    if (link) {
      link.onclick = e => e.stopPropagation();
    }

    return item;
  }));
}

function load(i, autoplay = false) {
  index = (i + tracks.length) % tracks.length;
  const t = tracks[index];
  audio.src = t.src;
  $('title').textContent = t.name;
  $('artist').textContent = t.artist;
  $('art').style.background = t.color;
  const artImg = $('art-img');
  artImg.src = t.thumb;
  artImg.alt = `${t.name} cover art`;

  const sourceLink = $('source-link');
  if (t.url) {
    sourceLink.href = t.url;
    sourceLink.hidden = false;
  } else {
    sourceLink.hidden = true;
  }

  $('seek').value = 0;
  $('elapsed').textContent = '0:00';
  $('duration').textContent = format(t.seconds);
  $('status').textContent = '';
  render();
  if (autoplay) start();
}

async function start() {
  try {
    await audio.play();
    $('status').textContent = '';
  } catch (e) {
    $('status').textContent = 'Unable to play. Please try again.';
  }
}

function next() {
  let n = index + 1;
  if (shuffle) {
    n = (index + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length;
  }
  load(n, true);
}

$('play').onclick = () => audio.paused ? start() : audio.pause();
$('next').onclick = next;
$('prev').onclick = () => load(index - 1, true);
$('shuffle').onclick = () => {
  shuffle = !shuffle;
  $('shuffle').classList.toggle('active', shuffle);
  $('shuffle').setAttribute('aria-pressed', shuffle);
};
$('repeat').onclick = () => {
  repeat = !repeat;
  audio.loop = repeat;
  $('repeat').classList.toggle('active', repeat);
  $('repeat').setAttribute('aria-pressed', repeat);
};
$('seek').oninput = () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * $('seek').value / 100;
};
$('volume').oninput = () => {
  audio.volume = Number($('volume').value);
  audio.muted = false;
  updateVolume();
};
$('mute').onclick = () => {
  audio.muted = !audio.muted;
  updateVolume();
};

function updateVolume() {
  $('mute').textContent = audio.muted || audio.volume === 0 ? '🔇' : '🔊';
  $('mute').setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
}

audio.onplay = () => {
  $('play').textContent = 'Ⅱ';
  $('play').setAttribute('aria-label', 'Pause');
  document.body.classList.add('is-playing');
};
audio.onpause = () => {
  $('play').textContent = '▶';
  $('play').setAttribute('aria-label', 'Play');
  document.body.classList.remove('is-playing');
};
audio.ontimeupdate = () => {
  $('elapsed').textContent = format(audio.currentTime);
  if (audio.duration) $('seek').value = 100 * audio.currentTime / audio.duration;
};
audio.onloadedmetadata = () => {
  $('duration').textContent = format(audio.duration);
};
audio.onended = next;
audio.volume = 0.7;
load(0);
