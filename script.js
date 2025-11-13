// script.js — LeafCure 360 🌿

document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav-links li");

  // Define main sections (match IDs/classes in index.html)
  const pages = {
    home: document.querySelector("header.hero"),
    about: document.querySelector("#about"),
    uses: document.querySelector("#leaf-uses"),
    symptoms: document.querySelector("#symptoms"),
    cultivation: document.querySelector("#cultivation"),
    features: document.querySelector(".features")
  };

  // show one page and hide others
  function showPage(pageName) {
    for (let p in pages) {
      if (pages[p]) pages[p].style.display = "none";
    }
    if (pages[pageName]) pages[pageName].style.display = "block";

    // keep features visible on home
    if (pageName === "home" && pages.features) pages.features.style.display = "block";
  }

  // Initially show home
  showPage("home");

  // Navbar click logic
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      const text = link.textContent.trim().toLowerCase();
      if (text.includes("about")) showPage("about");
      else if (text.includes("leaf")) showPage("uses");
      else if (text.includes("symptom")) showPage("symptoms");
      else if (text.includes("cultivation")) showPage("cultivation");
      else showPage("home");
    });
  });

  // "Explore Leaves" button opens Leaf Uses page
  const exploreBtn = document.querySelector(".hero-btn");
  if (exploreBtn) {
    exploreBtn.addEventListener("click", (e) => {
      e.preventDefault();
      showPage("uses");
      navLinks.forEach((l) => l.classList.remove("active"));
      navLinks.forEach((l) => {
        if (l.textContent.toLowerCase().includes("leaf")) l.classList.add("active");
      });
    });
  }

  // ---- Data + state ----
  let leavesData = [];

  // Elements used across features
  const leafSelect = document.getElementById("leafSelect");
  const leafInfo = document.getElementById("leafInfo");
  const leafNameEl = document.getElementById("leafName");
  const scientificNameEl = document.getElementById("scientificName");
  const usesListEl = document.getElementById("usesList");

  const symptomSelect = document.getElementById("symptomSelect");
  const symptomResults = document.getElementById("symptomResults");

  const soilSelect = document.getElementById("soilSelect");
  const seasonSelect = document.getElementById("seasonSelect");
  const waterSelect = document.getElementById("waterSelect");
  const filterBtn = document.getElementById("filterBtn");
  const cultivationResults = document.getElementById("cultivationResults");

  // Helper: clear options except first (keeps placeholder)
  function clearOptionsKeepFirst(selectEl) {
    if (!selectEl) return;
    while (selectEl.options.length > 1) selectEl.remove(1);
  }

  // Load JSON once and initialize UI
  fetch("leaves.json")
    .then((res) => res.json())
    .then((data) => {
      leavesData = data || [];
      populateLeafDropdown();
      populateSymptomDropdown();
      populateCultivationFilters();
    })
    .catch((err) => {
      console.error("Error loading leaves.json:", err);
      // optionally show a friendly message in UI
    });

  // ---------------- Leaf Uses ----------------
  function populateLeafDropdown() {
    if (!leafSelect) return;
    clearOptionsKeepFirst(leafSelect);
    leavesData.forEach((leaf) => {
      const opt = document.createElement("option");
      opt.value = leaf.name;
      opt.textContent = leaf.name;
      leafSelect.appendChild(opt);
    });
  }

  if (leafSelect) {
    leafSelect.addEventListener("change", (e) => {
      const name = e.target.value;
      const leaf = leavesData.find((l) => l.name === name);
      if (leaf) {
        if (leafInfo) leafInfo.classList.remove("hidden");
        if (leafNameEl) leafNameEl.textContent = leaf.name;
        if (scientificNameEl) scientificNameEl.textContent = leaf.scientific_name || "—";
        if (usesListEl) {
          usesListEl.innerHTML = "";
          (leaf.uses || []).forEach((u) => {
            const li = document.createElement("li");
            li.textContent = u;
            usesListEl.appendChild(li);
          });
        }
      } else {
        if (leafInfo) leafInfo.classList.add("hidden");
      }
    });
  }

  // ---------------- Symptoms ----------------
  function populateSymptomDropdown() {
    if (!symptomSelect) return;
    clearOptionsKeepFirst(symptomSelect);

    const allSymptoms = new Set();
    leavesData.forEach((leaf) => {
      (leaf.symptoms || []).forEach((s) => {
        if (s) allSymptoms.add(s.toString().toLowerCase());
      });
    });

    Array.from(allSymptoms)
      .sort()
      .forEach((sym) => {
        const opt = document.createElement("option");
        opt.value = sym;
        opt.textContent = sym.charAt(0).toUpperCase() + sym.slice(1);
        symptomSelect.appendChild(opt);
      });

    symptomSelect.addEventListener("change", () => {
      const selected = (symptomSelect.value || "").toString().toLowerCase();
      symptomResults.innerHTML = "";
      if (!selected) return;

      const matched = leavesData.filter((l) =>
        (l.symptoms || []).map((s) => s.toString().toLowerCase()).includes(selected)
      );

      if (!matched.length) {
        symptomResults.innerHTML = `<p>No medicinal leaves found for this symptom.</p>`;
        return;
      }

      matched.forEach((l) => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
          <h3>${l.name}</h3>
          <p><strong>Scientific:</strong> ${l.scientific_name || "—"}</p>
          <p><strong>Uses:</strong> ${(l.uses || []).slice(0, 3).join(", ")}</p>
        `;
        symptomResults.appendChild(div);
      });
    });
  }

  // ---------------- Cultivation ----------------
  function populateCultivationFilters() {
    if (!soilSelect || !seasonSelect || !waterSelect) return;

    clearOptionsKeepFirst(soilSelect);
    clearOptionsKeepFirst(seasonSelect);
    clearOptionsKeepFirst(waterSelect);

    const soils = new Set();
    const seasons = new Set();
    const waters = new Set();

    leavesData.forEach((leaf) => {
      const c = leaf.cultivation || {};
      if (c.soil_type) soils.add(c.soil_type);
      if (c.season) seasons.add(c.season);
      // use water_availability key from your JSON
      if (c.water_availability) waters.add(c.water_availability);
    });

    Array.from(soils)
      .sort()
      .forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s.charAt(0).toUpperCase() + s.slice(1);
        soilSelect.appendChild(opt);
      });

    Array.from(seasons)
      .sort()
      .forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s.charAt(0).toUpperCase() + s.slice(1);
        seasonSelect.appendChild(opt);
      });

    Array.from(waters)
      .sort()
      .forEach((w) => {
        const opt = document.createElement("option");
        opt.value = w;
        opt.textContent = w.charAt(0).toUpperCase() + w.slice(1);
        waterSelect.appendChild(opt);
      });

    // filter action
    if (filterBtn) {
      // remove previous handler if any (prevents double handlers)
      filterBtn.replaceWith(filterBtn.cloneNode(true));
    }
    const newFilterBtn = document.getElementById("filterBtn");
    if (newFilterBtn) {
      newFilterBtn.addEventListener("click", () => {
        if (!cultivationResults) return;
        const soil = (soilSelect.value || "").toString();
        const season = (seasonSelect.value || "").toString();
        const water = (waterSelect.value || "").toString();

        const filtered = leavesData.filter((leaf) => {
          const c = leaf.cultivation || {};
          // compare using exact match
          return (
            (!soil || (c.soil_type === soil)) &&
            (!season || (c.season === season)) &&
            (!water || (c.water_availability === water))
          );
        });

        cultivationResults.innerHTML = "";
        if (!filtered.length) {
          cultivationResults.innerHTML = `<p>No plants match this combination.</p>`;
          return;
        }

        // render results — vertical list of cards (CSS will style them)
        filtered.forEach((l) => {
          const div = document.createElement("div");
          div.className = "card";
          div.innerHTML = `
            <h3>${l.name}</h3>
            <p><strong>Scientific:</strong> ${l.scientific_name || "—"}</p>
            <p><strong>Soil:</strong> ${l.cultivation?.soil_type || "—"}</p>
            <p><strong>Season:</strong> ${l.cultivation?.season || "—"}</p>
            <p><strong>Water:</strong> ${l.cultivation?.water_availability || "—"}</p>
          `;
          cultivationResults.appendChild(div);
        });
      });
    }
  }

}); // end DOMContentLoaded
