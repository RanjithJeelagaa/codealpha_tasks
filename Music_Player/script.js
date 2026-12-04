const tracks = [
  { title: "Track 01", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.34 PM.mpeg" },
  { title: "Track 02", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.35 PM.mpeg" },
  { title: "Track 03", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.36 PM.mpeg" },
  { title: "Track 04", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.37 PM.mpeg" },
  { title: "Track 05", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.38 PM.mpeg" },
  { title: "Track 06", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.39 PM.mpeg" },
  { title: "Track 07", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.43 PM.mp4" },
  { title: "Track 08", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.43 PM.mpeg" },
  { title: "Track 09", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.44 PM.mp4" },
  { title: "Track 10", artist: "Local audio", src: "Music/WhatsApp Audio 2026-12-04 at 12.51.44 PM (1).mp4" },
];

const audio = document.querySelector("#audio");
const title = document.querySelector("#track-title");
const artist = document.querySelector("#track-artist");
const list = document.querySelector("#track-list");
const progress = document.querySelector("#progress");
const volume = document.querySelector("#volume");
const volumeButton = document.querySelector("#volume-button");
const currentTime = document.querySelector("#current-time");
const duration = document.querySelector("#duration");
const playButton = document.querySelector("#play-button");
const autoplayButton = document.querySelector("#autoplay-button");
const shuffleButton = document.querySelector("#shuffle-button");
const playlistPanel = document.querySelector("#playlist-panel");
const listeningPanel = document.querySelector(".listening-panel");
const playlistToggle = document.querySelector("#playlist-toggle");
const toast = document.querySelector("#toast");

let currentTrack = 0;
let autoplay = true;
let shuffle = false;
let previousVolume = Number(volume.value);
let durationErrors = 0;
let toastTimeout;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function showMessage(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function renderPlaylist() {
  list.replaceChildren(...tracks.map((track, index) => {
    const row = document.createElement("li");
    row.className = "track-row";
    row.tabIndex = 0;
    row.setAttribute("role", "button");
    row.setAttribute("aria-label", `Play ${track.title}`);
    row.setAttribute("aria-current", index === currentTrack ? "true" : "false");
    row.innerHTML = `
      <span class="track-main">
        <span class="track-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="track-playing" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="track-thumb" aria-hidden="true">♫</span>
        <span class="track-meta"><strong>${track.title}</strong><small>${track.artist}</small></span>
      </span>
      <span class="track-time" data-track-time="${index}">--:--</span>
      <span aria-hidden="true"></span>`;
    row.addEventListener("click", () => selectTrack(index, true));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectTrack(index, true);
      }
    });
    return row;
  }));
  document.querySelector("#playlist-count").textContent = String(tracks.length).padStart(2, "0");
}

function updatePlaylistSelection() {
  list.querySelectorAll(".track-row").forEach((row, index) => {
    row.setAttribute("aria-current", index === currentTrack ? "true" : "false");
    row.setAttribute("aria-label", `${index === currentTrack && !audio.paused ? "Pause" : "Play"} ${tracks[index].title}`);
  });
}

function updatePlayState() {
  const isPlaying = !audio.paused;
  document.body.classList.toggle("is-playing", isPlaying);
  playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  updatePlaylistSelection();
}

async function playCurrentTrack() {
  try {
    await audio.play();
  } catch (error) {
    updatePlayState();
    showMessage("This audio file could not be played. Try another track.");
    console.error("Audio playback failed:", error);
  }
}

function selectTrack(index, shouldPlay = false) {
  if (index < 0 || index >= tracks.length) return;
  currentTrack = index;
  const track = tracks[currentTrack];
  title.textContent = track.title;
  artist.textContent = track.artist;
  audio.src = track.src;
  audio.load();
  progress.value = "0";
  progress.style.setProperty("--range-progress", "0%");
  currentTime.textContent = "0:00";
  duration.textContent = "0:00";
  updatePlaylistSelection();
  if (shouldPlay) playCurrentTrack();
}

function nextTrack() {
  if (shuffle && tracks.length > 1) {
    let next = currentTrack;
    while (next === currentTrack) next = Math.floor(Math.random() * tracks.length);
    selectTrack(next, true);
    return;
  }
  selectTrack((currentTrack + 1) % tracks.length, true);
}

function previousTrack() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  selectTrack((currentTrack - 1 + tracks.length) % tracks.length, true);
}

renderPlaylist();
selectTrack(0);
audio.volume = Number(volume.value);
volume.style.setProperty("--range-progress", `${Number(volume.value) * 100}%`);

playButton.addEventListener("click", () => {
  if (audio.paused) playCurrentTrack();
  else audio.pause();
});

document.querySelector("#next-button").addEventListener("click", nextTrack);
document.querySelector("#previous-button").addEventListener("click", previousTrack);
document.querySelector("#play-all-button").addEventListener("click", () => selectTrack(0, true));

audio.addEventListener("play", updatePlayState);
audio.addEventListener("pause", updatePlayState);
audio.addEventListener("ended", () => {
  if (autoplay) nextTrack();
  else updatePlayState();
});
audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
  const trackDuration = document.querySelector(`[data-track-time="${currentTrack}"]`);
  if (trackDuration) trackDuration.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  currentTime.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    const percentage = (audio.currentTime / audio.duration) * 100;
    progress.value = String(percentage);
    progress.style.setProperty("--range-progress", `${percentage}%`);
  }
});
audio.addEventListener("error", () => {
  const failedTrack = tracks[currentTrack];
  showMessage(`Unable to load ${failedTrack.title}. Check the local audio file.`);
  console.error(`Audio failed to load: ${failedTrack.src}`, audio.error);
});

progress.addEventListener("input", () => {
  const percentage = Number(progress.value);
  progress.style.setProperty("--range-progress", `${percentage}%`);
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = (percentage / 100) * audio.duration;
  }
});

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
  if (audio.volume > 0) previousVolume = audio.volume;
  volume.style.setProperty("--range-progress", `${audio.volume * 100}%`);
  volumeButton.setAttribute("aria-label", audio.volume === 0 ? "Unmute" : "Mute");
});

volumeButton.addEventListener("click", () => {
  if (audio.volume > 0) {
    previousVolume = audio.volume;
    audio.volume = 0;
  } else {
    audio.volume = previousVolume || 0.8;
  }
  volume.value = String(audio.volume);
  volume.style.setProperty("--range-progress", `${audio.volume * 100}%`);
  volumeButton.setAttribute("aria-label", audio.volume === 0 ? "Unmute" : "Mute");
});

autoplayButton.addEventListener("click", () => {
  autoplay = !autoplay;
  autoplayButton.setAttribute("aria-pressed", String(autoplay));
  autoplayButton.setAttribute("aria-label", `Autoplay ${autoplay ? "on" : "off"}`);
  autoplayButton.title = `Autoplay ${autoplay ? "on" : "off"}`;
  showMessage(`Autoplay ${autoplay ? "on" : "off"}`);
});

shuffleButton.addEventListener("click", () => {
  shuffle = !shuffle;
  shuffleButton.setAttribute("aria-pressed", String(shuffle));
  shuffleButton.setAttribute("aria-label", `Shuffle ${shuffle ? "on" : "off"}`);
  showMessage(`Shuffle ${shuffle ? "on" : "off"}`);
});

document.querySelector("#like-button").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const liked = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(liked));
  button.setAttribute("aria-label", liked ? "Remove from favorites" : "Add to favorites");
  showMessage(liked ? "Added to favorites" : "Removed from favorites");
});

playlistToggle.addEventListener("click", () => {
  const isOpen = playlistPanel.classList.toggle("is-open");
  listeningPanel.classList.toggle("is-hidden", isOpen);
  playlistToggle.setAttribute("aria-expanded", String(isOpen));
  playlistToggle.setAttribute("aria-label", isOpen ? "Show player" : "Show playlist");
});

list.addEventListener("click", (event) => {
  if (event.target.closest(".track-row") && window.innerWidth <= 780) {
    playlistPanel.classList.remove("is-open");
    listeningPanel.classList.remove("is-hidden");
    playlistToggle.setAttribute("aria-expanded", "false");
    playlistToggle.setAttribute("aria-label", "Show playlist");
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 780) {
    playlistPanel.classList.remove("is-open");
    listeningPanel.classList.remove("is-hidden");
    playlistToggle.setAttribute("aria-expanded", "false");
  }
});

let totalDuration = 0;
let loadedDurationCount = 0;
for (const track of tracks) {
  const probe = new Audio();
  probe.preload = "metadata";
  probe.src = track.src;
  probe.addEventListener("loadedmetadata", () => {
    totalDuration += probe.duration;
    loadedDurationCount += 1;
    document.querySelector(`[data-track-time="${tracks.indexOf(track)}"]`).textContent = formatTime(probe.duration);
    if (loadedDurationCount === tracks.length) {
      document.querySelector("#total-duration").textContent = durationErrors
        ? "PARTIAL"
        : `${Math.max(1, Math.round(totalDuration / 60))} MIN`;
    }
    probe.src = "";
  }, { once: true });
  probe.addEventListener("error", () => {
    loadedDurationCount += 1;
    durationErrors += 1;
    if (loadedDurationCount === tracks.length) {
      document.querySelector("#total-duration").textContent = "PARTIAL";
    }
  }, { once: true });
}
