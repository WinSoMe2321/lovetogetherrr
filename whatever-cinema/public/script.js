const socket = io();
const movie = document.getElementById("movie");
const videoFile = document.getElementById("videoFile");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

videoFile.addEventListener("change", function () {
  const file = this.files[0];
  if (file) {
    const url = URL.createObjectURL(file);
    movie.src = url;
  }
});

movie.addEventListener("play", () => {
  socket.emit("video-control", { type: "play", time: movie.currentTime });
});

movie.addEventListener("pause", () => {
  socket.emit("video-control", { type: "pause", time: movie.currentTime });
});

movie.addEventListener("seeked", () => {
  socket.emit("video-control", { type: "seek", time: movie.currentTime });
});

socket.on("video-control", (data) => {
  if (data.type === "play") {
    movie.currentTime = data.time;
    movie.play();
  } else if (data.type === "pause") {
    movie.currentTime = data.time;
    movie.pause();
  } else if (data.type === "seek") {
    movie.currentTime = data.time;
  }
});

// Chat message sending
chatInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter" && chatInput.value.trim() !== "") {
    const msg = chatInput.value.trim();
    addChatMessage(msg);
    socket.emit("chat-message", msg);
    chatInput.value = "";
  }
});

socket.on("chat-message", (msg) => {
  addChatMessage(msg);
});

function addChatMessage(text) {
  const msgEl = document.createElement("div");
  msgEl.className = "chat-message";
  msgEl.innerText = text;
  msgEl.style.top = `${Math.random() * 80}%`;
  msgEl.style.left = `${Math.random() * 60}%`;
  chatMessages.appendChild(msgEl);
  setTimeout(() => chatMessages.removeChild(msgEl), 5000);
}

// Video call (simplified peer-to-peer WebRTC signaling)
const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");

navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(stream => {
  localVideo.srcObject = stream;

  const peer = new RTCPeerConnection();
  stream.getTracks().forEach(track => peer.addTrack(track, stream));

  peer.ontrack = (event) => {
    remoteVideo.srcObject = event.streams[0];
  };

  socket.on("offer", async (offer) => {
    await peer.setRemoteDescription(offer);
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);
    socket.emit("answer", answer);
  });

  socket.on("answer", async (answer) => {
    await peer.setRemoteDescription(answer);
  });

  socket.on("candidate", (candidate) => {
    peer.addIceCandidate(new RTCIceCandidate(candidate));
  });

  peer.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit("candidate", event.candidate);
    }
  };

  peer.createOffer().then(offer => {
    peer.setLocalDescription(offer);
    socket.emit("offer", offer);
  });
});
