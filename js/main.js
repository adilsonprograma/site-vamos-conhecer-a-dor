const carousel = document.querySelector("#inicio");

if (carousel) {
  const slides = Array.from(carousel.querySelectorAll(".carousel-item"));
  const indicators = Array.from(
    carousel.querySelectorAll(".carousel-indicators button")
  );
  const prevButton = carousel.querySelector(".carousel-control-prev");
  const nextButton = carousel.querySelector(".carousel-control-next");
  const intervalMs = 4000;
  let currentIndex = slides.findIndex((slide) =>
    slide.classList.contains("active")
  );
  let timerId = null;

  if (currentIndex < 0) currentIndex = 0;

  function render(index) {
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === index);
    });

    indicators.forEach((indicator, i) => {
      const isActive = i === index;
      indicator.classList.toggle("active", isActive);
      indicator.setAttribute("aria-current", isActive ? "true" : "false");
    });

    currentIndex = index;
  }

  function next() {
    const nextIndex = (currentIndex + 1) % slides.length;
    render(nextIndex);
  }

  function prev() {
    const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
    render(prevIndex);
  }

  function startAutoPlay() {
    stopAutoPlay();
    timerId = window.setInterval(next, intervalMs);
  }

  function stopAutoPlay() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      prev();
      startAutoPlay();
    });
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      next();
      startAutoPlay();
    });
  }

  indicators.forEach((indicator, i) => {
    indicator.addEventListener("click", () => {
      render(i);
      startAutoPlay();
    });
  });

  carousel.addEventListener("mouseenter", stopAutoPlay);
  carousel.addEventListener("mouseleave", startAutoPlay);
  carousel.addEventListener("focusin", stopAutoPlay);
  carousel.addEventListener("focusout", startAutoPlay);

  render(currentIndex);
  startAutoPlay();
}

async function loadApiData() {
  const doctorList = document.querySelector("#doctor-list");
  const diseaseList = document.querySelector("#disease-list");

  if (!doctorList || !diseaseList) return;

  doctorList.innerHTML = "<p class='api-status'>Carregando medicos...</p>";
  diseaseList.innerHTML = "<p class='api-status'>Carregando doencas...</p>";

  try {
    const apiBases = [];
    if (window.location.protocol !== "file:") {
      apiBases.push(window.location.origin);
    }
    apiBases.push("http://localhost:3000");

    async function fetchFromApi(path) {
      let lastError = null;

      for (const base of apiBases) {
        try {
          const response = await fetch(`${base}${path}`);
          if (response.ok) return response;
          lastError = new Error(`HTTP ${response.status}`);
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError || new Error("API indisponivel");
    }

    const [doctorResponse, diseaseResponse] = await Promise.all([
      fetchFromApi("/api/doctors"),
      fetchFromApi("/api/diseases"),
    ]);

    if (!doctorResponse.ok || !diseaseResponse.ok) {
      throw new Error("Falha ao consultar API");
    }

    const doctorPayload = await doctorResponse.json();
    const diseasePayload = await diseaseResponse.json();

    const doctors = doctorPayload.data || [];
    const diseases = diseasePayload.data || [];

    doctorList.innerHTML = doctors
      .map(
        (doctor) => `
          <article class="api-card">
            <h3>${doctor.name}</h3>
            <p><strong>Especialidade:</strong> ${doctor.specialty}</p>
            <p><strong>Cidade:</strong> ${doctor.city ?? "Nao informado"}</p>
            <p><strong>Telefone:</strong> ${doctor.contacts?.phone ?? "Nao encontrado"}</p>
            <p><strong>Email:</strong> ${doctor.contacts?.email ?? "Nao encontrado"}</p>
            <p><strong>Site:</strong> ${
              doctor.contacts?.website &&
              doctor.contacts.website.startsWith("http")
                ? `<a href="${doctor.contacts.website}" target="_blank" rel="noopener noreferrer">Abrir</a>`
                : "Nao encontrado"
            }</p>
          </article>
        `
      )
      .join("");

    diseaseList.innerHTML = diseases
      .map(
        (disease) => `
          <article class="api-card">
            <h3>${disease.name}</h3>
            <p>${disease.summary}</p>
            <p><strong>Sintomas comuns:</strong> ${disease.commonSymptoms.join(", ")}</p>
          </article>
        `
      )
      .join("");
  } catch (error) {
    doctorList.innerHTML =
      "<p class='api-status error'>Nao foi possivel carregar os medicos. Inicie a API com: node server.js</p>";
    diseaseList.innerHTML =
      "<p class='api-status error'>Nao foi possivel carregar as doencas. Abra em: http://localhost:3000</p>";
  }
}

loadApiData();
