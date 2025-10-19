// ---------------------- DOM Elements ---------------------- //
const toggleBtn = document.querySelector('.theme-toggle');
const promptForm = document.querySelector('.prompt-form');
const promptInput = document.querySelector('.prompt-input');
const promptBtn = document.querySelector('.prompt-btn');
const modelSelect = document.getElementById('model-select');
const countSelect = document.getElementById('count-select');
const ratioSelect = document.getElementById('ratio-select');
const gridGallary = document.querySelector('.gallary-grid');
const body = document.body;

// ---------------------- Example Prompts ---------------------- //
const examplePrompts = [
  "A sunset over the mountains",
  "A futuristic city skyline at night",
  "A cute puppy sitting on grass",
  "A bowl of fresh fruit on a wooden table",
  "A red sports car parked beside a beach",
  "A cyberpunk samurai walking in neon rain",
  "A steampunk airship flying over a cloudy city",
  "A digital painting of an astronaut riding a horse",
  "A fantasy castle on floating islands",
  "A portrait of a robot reading a book in a library",
  "Van Gogh-style painting of Mumbai skyline",
];

// ---------------------- Theme Handling ---------------------- //
if (localStorage.getItem('theme') === 'dark') {
  body.classList.add('dark-theme');
  toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

toggleBtn.addEventListener('click', () => {
  body.classList.toggle('dark-theme');
  if (body.classList.contains('dark-theme')) {
    localStorage.setItem('theme', 'dark');
    toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
  } else {
    localStorage.setItem('theme', 'light');
    toggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
  }
});

// ---------------------- Speech to Text (Voice Input) ---------------------- //
const voiceBtn = document.querySelector('.voice-btn');

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let isListening = false;

  voiceBtn.addEventListener('click', () => {
    if (!isListening) {
      recognition.start();
      isListening = true;
      voiceBtn.style.background = 'linear-gradient(145deg, #ff9966, #ff5e62)';
    } else {
      recognition.stop();
      isListening = false;
      voiceBtn.style.background = 'linear-gradient(145deg, #ff5e62, #ff9966)';
    }
  });

  recognition.addEventListener('result', (event) => {
    const transcript = event.results[0][0].transcript;
    promptInput.value = transcript;
    promptInput.focus();
  });

  recognition.addEventListener('end', () => {
    isListening = false;
    voiceBtn.style.background = 'linear-gradient(145deg, #ff5e62, #ff9966)';
  });

} else {
  voiceBtn.disabled = true;
  voiceBtn.title = 'Speech recognition not supported in this browser.';
}

// ---------------------- Random Prompt ---------------------- //
promptBtn.addEventListener("click", () => {
  const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
  promptInput.value = prompt;
  promptInput.focus();
});

// ---------------------- Update Image Card ---------------------- //
const updateImageCard = (imgIndex, imgUrl) => {
  const imgCard = document.getElementById(`img-card-${imgIndex}`);
  if (!imgCard) return;

  imgCard.classList.remove("loading");
  imgCard.innerHTML = `
    <img src="${imgUrl}" class="result-img"/>
    <div class="img-overlay">
      <a href="${imgUrl}" class="img-download-btn" download="${Date.now()}.png">
        <i class="fa-solid fa-download"></i>
      </a>
    </div>`;
};

// ---------------------- Error on Image Card ---------------------- //
const setCardError = (imgIndex, message) => {
  const imgCard = document.getElementById(`img-card-${imgIndex}`);
  if (!imgCard) return;

  imgCard.classList.remove("loading");
  imgCard.innerHTML = `
    <div class="status-container error">
      <i class="fa-solid fa-triangle-exclamation"></i>
      <p class="status-text">${message}</p>
    </div>`;
};

// ---------------------- Generate Images ---------------------- //
// ---------------------- Generate Images ---------------------- //
const generateImages = async (imageCount, aspectRatio, promptText) => {
  for (let i = 0; i < imageCount; i++) {
    try {
      const uniquePrompt = `${promptText} --vibe ${Math.random().toString(36).substring(7)}`;
      const [w, h] = aspectRatio.split("/").map(Number);

      // Safe max width/height
      const width = Math.min(w * 256, 1024);
      const height = Math.min(h * 256, 1024);

      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(uniquePrompt)}?width=${width}&height=${height}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Image fetch failed');

      const blob = await response.blob();
      const imgUrl = URL.createObjectURL(blob);

      updateImageCard(i, imgUrl);

    } catch (err) {
      console.error("Generation error:", err);
      setCardError(i, "Failed to generate");
    }
  }
};


// ---------------------- Create Loading Image Cards ---------------------- //
const createImageCards = (imageCount, aspectRatio, promptText) => {
  gridGallary.innerHTML = "";
  for (let i = 0; i < imageCount; i++) {
    gridGallary.innerHTML += `
      <div class="img-card loading" id="img-card-${i}" style="aspect-ratio:${aspectRatio}">
        <div class="status-container">
          <div class="spinner"></div>
          <i class="fa-solid fa-triangle-exclamation"></i>
          <p class="status-text">Generating...</p>
        </div>
      </div>`;
  }

  generateImages(imageCount, aspectRatio, promptText);
};

// ---------------------- Handle Form Submit ---------------------- //
const handleFormSubmit = (e) => {
  e.preventDefault();

  const imageCount = parseInt(countSelect.value) || 1;
  const aspectRatio = ratioSelect.value || "1/1";
  const promptText = promptInput.value.trim();

  if (!promptText) {
    alert("Please enter a prompt!");
    return;
  }

  createImageCards(imageCount, aspectRatio, promptText);
};

promptForm.addEventListener("submit", handleFormSubmit);
