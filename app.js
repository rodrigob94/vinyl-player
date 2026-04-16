/* ============================================================
   VINYL PLAYER — app.js
   ============================================================ */

const songs = [
  {
    title: 'SoundHelix Song 1',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: ''
  },
  {
    title: 'SoundHelix Song 2',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: ''
  },
  {
    title: 'SoundHelix Song 3',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: ''
  },
  {
    title: 'SoundHelix Song 4',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    duration: ''
  },
  {
    title: 'SoundHelix Song 5',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    duration: ''
  }
];

/* ---------- elementos del DOM ---------- */
const vinyl        = document.getElementById('vinyl');
const tonearm      = document.getElementById('tonearm');
const labelTitle   = document.getElementById('label-title');
const labelArtist  = document.getElementById('label-artist');
const songTitle    = document.getElementById('song-title');
const songArtist   = document.getElementById('song-artist');
const playBtn      = document.getElementById('play-btn');
const prevBtn      = document.getElementById('prev-btn');
const nextBtn      = document.getElementById('next-btn');
const progressBar  = document.getElementById('progress-bar');
const volumeBar    = document.getElementById('volume-bar');
const currentTime  = document.getElementById('current-time');
const totalTime    = document.getElementById('total-time');
const playlistEl   = document.getElementById('playlist');

/* ---------- estado ---------- */
const audio     = new Audio();
let currentIdx  = 0;
let isPlaying   = false;
let isSeeking   = false;

/* ---------- utilidades ---------- */
function formatTime(sec) {
  if (isNaN(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function updateRangeTrack(input, cssVar) {
  const val = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty(cssVar, val + '%');
  input.style.background = `linear-gradient(to right,
    ${cssVar === '--progress' ? 'var(--gold)' : 'var(--amber)'} 0%,
    ${cssVar === '--progress' ? 'var(--gold)' : 'var(--amber)'} ${val}%,
    #3a2208 ${val}%, #3a2208 100%)`;
}

/* ---------- carga de canción ---------- */
function loadSong(idx, autoplay = false) {
  currentIdx = idx;
  const song = songs[idx];

  audio.src = song.url;
  audio.volume = volumeBar.value / 100;
  audio.load();

  songTitle.textContent  = song.title;
  songArtist.textContent = song.artist;
  labelTitle.textContent = song.title;
  labelArtist.textContent = song.artist;

  progressBar.value = 0;
  currentTime.textContent = '0:00';
  totalTime.textContent   = '0:00';
  updateRangeTrack(progressBar, '--progress');

  updatePlaylistHighlight();

  if (autoplay) {
    // pequeño delay para que el DOM actualice la clase antes de reproducir
    setTimeout(startPlay, 50);
  }
}

/* ---------- play / pause ---------- */
function startPlay() {
  audio.play().then(() => {
    isPlaying = true;
    vinyl.classList.add('playing');
    tonearm.classList.add('playing');
    playBtn.textContent = '⏸';
  }).catch(err => {
    console.warn('No se pudo reproducir:', err);
  });
}

function pausePlay() {
  audio.pause();
  isPlaying = false;
  vinyl.classList.remove('playing');
  tonearm.classList.remove('playing');
  playBtn.textContent = '▶';
}

function togglePlay() {
  if (isPlaying) {
    pausePlay();
  } else {
    startPlay();
  }
}

/* ---------- navegación ---------- */
function changeSong(newIdx) {
  pausePlay();
  // El brazo vuelve a reposo brevemente antes de saltar a la nueva canción
  tonearm.classList.remove('playing');
  setTimeout(() => {
    loadSong(newIdx, true);
  }, 400);
}

function prevSong() {
  const idx = (currentIdx - 1 + songs.length) % songs.length;
  changeSong(idx);
}

function nextSong() {
  const idx = (currentIdx + 1) % songs.length;
  changeSong(idx);
}

/* ---------- progreso ---------- */
audio.addEventListener('timeupdate', () => {
  if (isSeeking) return;
  const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  progressBar.value = pct;
  updateRangeTrack(progressBar, '--progress');
  currentTime.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  totalTime.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  nextSong();
});

/* Seek */
progressBar.addEventListener('mousedown', () => { isSeeking = true; });
progressBar.addEventListener('touchstart', () => { isSeeking = true; }, { passive: true });

progressBar.addEventListener('input', () => {
  updateRangeTrack(progressBar, '--progress');
  currentTime.textContent = formatTime((progressBar.value / 100) * (audio.duration || 0));
});

progressBar.addEventListener('change', () => {
  if (audio.duration) {
    audio.currentTime = (progressBar.value / 100) * audio.duration;
  }
  isSeeking = false;
});

/* ---------- volumen ---------- */
volumeBar.addEventListener('input', () => {
  audio.volume = volumeBar.value / 100;
  updateRangeTrack(volumeBar, '--volume');
});

/* ---------- botones ---------- */
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);

/* ---------- playlist ---------- */
function buildPlaylist() {
  playlistEl.innerHTML = '';
  songs.forEach((song, i) => {
    const li = document.createElement('li');
    li.dataset.idx = i;
    li.innerHTML = `
      <span class="track-num">${i + 1}</span>
      <span class="playing-indicator" style="visibility:hidden">♪</span>
      <div class="track-info">
        <div class="track-name">${song.title}</div>
        <div class="track-artist">${song.artist}</div>
      </div>
      <span class="track-duration" id="dur-${i}">—</span>
    `;
    li.addEventListener('click', () => {
      if (i === currentIdx) {
        togglePlay();
      } else {
        changeSong(i);
      }
    });
    playlistEl.appendChild(li);
  });
}

function updatePlaylistHighlight() {
  document.querySelectorAll('.playlist li').forEach((li, i) => {
    const indicator = li.querySelector('.playing-indicator');
    li.classList.toggle('active', i === currentIdx);
    indicator.style.visibility = (i === currentIdx) ? 'visible' : 'hidden';
  });
}

/* Pre-carga durations de cada canción */
function preloadDurations() {
  songs.forEach((song, i) => {
    const a = new Audio();
    a.preload = 'metadata';
    a.src = song.url;
    a.addEventListener('loadedmetadata', () => {
      const dur = document.getElementById(`dur-${i}`);
      if (dur) dur.textContent = formatTime(a.duration);
      songs[i].duration = formatTime(a.duration);
    });
  });
}

/* ---------- arranque ---------- */
buildPlaylist();
loadSong(0, false);
updateRangeTrack(volumeBar, '--volume');
preloadDurations();
