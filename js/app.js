(() => {
    "use strict";


    const MEALS = [
        { id: "breakfast", time: "07:00", name: "Café da manhã", desc: "4 ovos mexidos, 1 banana, café sem açúcar (ou pouco açúcar)" },
        { id: "snack1", time: "10:00", name: "Lanche da manhã", desc: "2 ovos cozidos OU 1 banana" },
        { id: "lunch", time: "12:30", name: "Almoço", desc: "200 g de frango, 4 colheres de arroz, 1 concha de feijão, salada à vontade" },
        { id: "snack2", time: "15:30", name: "Lanche da tarde", desc: "2 ovos OU iogurte natural" },
        { id: "dinner", time: "20:00", name: "Jantar", desc: "200 g de frango, legumes, 3 colheres de arroz" },
        { id: "supper", time: "22:30", name: "Ceia", desc: "2 ovos cozidos" },
    ];

    // index = Date.getDay() -> 0 domingo ... 6 sábado
    const WORKOUTS = [
        { name: "Descanso / repetir dieta", detail: "Sem treino de força programado." },
        { name: "Peito + tríceps", detail: "Foco em empurrar. Finalize com abdômen." },
        { name: "Costas + bíceps", detail: "Foco em puxar. Finalize com abdômen." },
        { name: "Pernas", detail: "Quadríceps, posterior, glúteo e panturrilha." },
        { name: "Ombro + abdômen", detail: "Deltoides e finalização abdominal." },
        { name: "Treino completo", detail: "Ou foco nos pontos fracos da semana." },
        { name: "Livre / opcional", detail: "Pode repetir a dieta e treinar se quiser." },
    ];

    const DOW_LABELS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    const SCHEDULE_ORDER = [1, 2, 3, 4, 5, 6, 0];

    const SETTINGS_KEY = "d90_settings_v1";
    const DAYS_KEY = "d90_days_v1";


    const pad = (n) => String(n).padStart(2, "0");
    const dateToKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const keyToDate = (k) => {
        const [y, m, d] = k.split("-").map(Number);
        return new Date(y, m - 1, d);
    };
    const todayKey = () => dateToKey(new Date());
    const addDays = (key, n) => {
        const d = keyToDate(key);
        d.setDate(d.getDate() + n);
        return dateToKey(d);
    };
    const formatBR = (key) => {
        const d = keyToDate(key);
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    };


    function getSettings() {
        let s = null;
        try { s = JSON.parse(localStorage.getItem(SETTINGS_KEY)); } catch (e) { }
        if (!s) {
            s = { startDate: todayKey(), waterGoal: 3500 };
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
        }
        return s;
    }

    function saveSettings(s) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    }

    function getAllDays() {
        try {
            return JSON.parse(localStorage.getItem(DAYS_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    function getDay(key) {
        const all = getAllDays();
        return all[key] || { meals: {}, water: 0, workoutDone: false, weight: null, waist: null };
    }

    function saveDay(key, record) {
        const all = getAllDays();
        all[key] = record;
        localStorage.setItem(DAYS_KEY, JSON.stringify(all));
    }

    function updateDay(key, patch) {
        const rec = getDay(key);
        const updated = { ...rec, ...patch };
        if (patch.meals) updated.meals = { ...rec.meals, ...patch.meals };
        saveDay(key, updated);
        return updated;
    }


    function dayStatus(key) {
        const today = todayKey();
        if (key > today) return "future";
        const rec = getDay(key);
        const mealsChecked = MEALS.filter((m) => rec.meals[m.id]).length;
        const ratio = mealsChecked / MEALS.length;
        const hasAnything = mealsChecked > 0 || rec.workoutDone || rec.water > 0;
        if (rec.workoutDone && ratio >= 0.8) return "full";
        if (hasAnything) return "partial";
        if (key === today) return "pending";
        return "missed";
    }

    function computeStreak() {
        let count = 0;
        let cursor = todayKey();
        if (dayStatus(cursor) !== "full") cursor = addDays(cursor, -1);
        while (dayStatus(cursor) === "full") {
            count++;
            cursor = addDays(cursor, -1);
        }
        return count;
    }


    function renderTopbar() {
        const s = getSettings();
        const diff = Math.floor((keyToDate(todayKey()) - keyToDate(s.startDate)) / 86400000) + 1;
        const el = document.getElementById("dayCounter");
        if (diff < 1) {
            el.innerHTML = `começa em <b>${Math.abs(diff) + 1}</b> dia(s)`;
        } else if (diff > 90) {
            el.innerHTML = `desafio concluído — dia <b>${diff}</b>`;
        } else {
            el.innerHTML = `dia <b>${diff}</b> de 90`;
        }
    }


    function mealRowHTML(meal, checked, interactive, dateKey) {
        return `
      <div class="row">
        <div class="check ${checked ? "checked" : ""}" ${interactive ? `data-meal="${meal.id}" data-date="${dateKey}"` : ""}></div>
        <div class="info">
          <div class="time">${meal.time}</div>
          <div class="meal-name">${meal.name}</div>
          <div class="meal-desc">${meal.desc}</div>
        </div>
      </div>`;
    }

    function renderHoje() {
        const key = todayKey();
        const rec = getDay(key);

        document.getElementById("hojeWaterNum").innerHTML = `${(rec.water / 1000).toFixed(1)}<span style="font-size:0.8rem">L</span>`;
        const mealsChecked = MEALS.filter((m) => rec.meals[m.id]).length;
        document.getElementById("hojeMealsNum").textContent = `${mealsChecked}/${MEALS.length}`;
        document.getElementById("hojeStreakNum").textContent = computeStreak();

        const dow = new Date().getDay();
        document.getElementById("hojeWorkoutName").textContent = WORKOUTS[dow].name;
        const btn = document.getElementById("btnWorkoutToggle");
        btn.textContent = rec.workoutDone ? "Treino concluído ✓" : "Marcar treino como concluído";
        btn.className = "btn btn-block " + (rec.workoutDone ? "btn-olive" : "btn-brass");

        const list = document.getElementById("hojeMealsList");
        list.innerHTML = MEALS.map((m) => mealRowHTML(m, !!rec.meals[m.id], true, key)).join("");
    }

    function renderTreino() {
        const todayDow = new Date().getDay();
        const html = SCHEDULE_ORDER.map((dow) => {
            const isToday = dow === todayDow;
            return `
        <div class="day-item ${isToday ? "today-highlight" : ""}">
          <div>
            <div class="dow">${DOW_LABELS[dow]}${isToday ? " · hoje" : ""}</div>
            <div class="focus">${WORKOUTS[dow].name}</div>
          </div>
        </div>`;
        }).join("");
        document.getElementById("scheduleList").innerHTML = html;
    }

    function renderDieta() {
        const html = MEALS.map((m) => `
      <div class="row">
        <div class="info" style="width:100%">
          <div class="time">${m.time}</div>
          <div class="meal-name">${m.name}</div>
          <div class="meal-desc">${m.desc}</div>
        </div>
      </div>`).join("") + `
      <div class="row">
        <div class="info" style="width:100%">
          <div class="time">antes do treino</div>
          <div class="meal-name">Se estiver com fome</div>
          <div class="meal-desc">1 banana</div>
        </div>
      </div>`;
        document.getElementById("dietaPlanList").innerHTML = html;
    }

    function renderAgua() {
        const key = todayKey();
        const rec = getDay(key);
        const s = getSettings();
        const goal = s.waterGoal || 3500;

        document.getElementById("waterMlValue").textContent = `${rec.water} ml`;
        document.getElementById("waterGoalValue").textContent = `meta ${goal} ml`;

        const circumference = 2 * Math.PI * 52;
        const ratio = Math.min(1, rec.water / goal);
        const fill = document.getElementById("waterRingFill");
        fill.setAttribute("stroke-dasharray", `${circumference}`);
        fill.setAttribute("stroke-dashoffset", `${circumference * (1 - ratio)}`);
    }

    function renderGrid90() {
        const s = getSettings();
        const today = todayKey();
        let html = "";
        for (let i = 0; i < 90; i++) {
            const key = addDays(s.startDate, i);
            const status = dayStatus(key);
            const isToday = key === today ? "is-today" : "";
            html += `<div class="cell90 ${status} ${isToday}" data-date="${key}" title="${formatBR(key)}"></div>`;
        }
        document.getElementById("grid90").innerHTML = html;
    }

    function renderCharts() {
        const all = getAllDays();
        const entries = Object.keys(all)
            .filter((k) => all[k].weight != null || all[k].waist != null)
            .sort();

        drawChart("chartWeight", entries.map((k) => ({ date: k, value: all[k].weight })).filter((p) => p.value != null), "var(--brass)");
        drawChart("chartWaist", entries.map((k) => ({ date: k, value: all[k].waist })).filter((p) => p.value != null), "var(--steel)");

        const logHtml = entries.slice().reverse().slice(0, 30).map((k) => {
            const r = all[k];
            const parts = [];
            if (r.weight != null) parts.push(`${r.weight} kg`);
            if (r.waist != null) parts.push(`${r.waist} cm`);
            return `<div class="log-item"><span class="date">${formatBR(k)}</span><span>${parts.join(" · ")}</span></div>`;
        }).join("");
        document.getElementById("measureLog").innerHTML = logHtml || `<p class="note">Nenhum registro ainda.</p>`;
    }

    function drawChart(svgId, points, color) {
        const svg = document.getElementById(svgId);
        if (points.length < 2) {
            svg.innerHTML = `<text x="10" y="65" fill="#9aa0a6" font-size="12" font-family="Inter">Registre ao menos 2 dias para ver o gráfico</text>`;
            return;
        }
        const values = points.map((p) => p.value);
        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min || 1;
        const padX = 10, padY = 14;
        const w = 320 - padX * 2;
        const h = 120 - padY * 2;

        const coords = points.map((p, i) => {
            const x = padX + (i / (points.length - 1)) * w;
            const y = padY + h - ((p.value - min) / range) * h;
            return [x, y];
        });

        const pathD = coords.map((c, i) => (i === 0 ? "M" : "L") + c[0].toFixed(1) + "," + c[1].toFixed(1)).join(" ");
        const dots = coords.map((c) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3" fill="${color}"></circle>`).join("");

        svg.innerHTML = `
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></path>
      ${dots}
      <text x="${padX}" y="14" fill="#9aa0a6" font-size="10" font-family="Inter">${max}</text>
      <text x="${padX}" y="118" fill="#9aa0a6" font-size="10" font-family="Inter">${min}</text>
    `;
    }

    function renderPhotoHint() {
        const s = getSettings();
        const diff = Math.floor((keyToDate(todayKey()) - keyToDate(s.startDate)) / 86400000) + 1;
        const el = document.getElementById("nextPhotoHint");
        if (diff < 1) { el.textContent = ""; return; }
        const rem = (diff - 1) % 15;
        if (rem === 0) el.textContent = "📸 foto hoje!";
        else el.textContent = `📸 em ${15 - rem}d`;
    }

    function renderProgresso() {
        const s = getSettings();
        document.getElementById("inputStartDate").value = s.startDate;
        document.getElementById("inputWaterGoal").value = s.waterGoal;
        renderGrid90();
        renderCharts();
        renderPhotoHint();
    }

    function renderAll() {
        renderTopbar();
        renderHoje();
        renderTreino();
        renderDieta();
        renderAgua();
        renderProgresso();
    }

    const modalBackdrop = document.getElementById("modalBackdrop");
    const modalBody = document.getElementById("modalBody");
    const modalDateTitle = document.getElementById("modalDateTitle");

    function openDayModal(key) {
        const rec = getDay(key);
        modalDateTitle.textContent = `Dia ${formatBR(key)}`;
        modalBody.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px">
        <div>
          <div class="card-title"><span>Refeições</span></div>
          ${MEALS.map((m) => mealRowHTML(m, !!rec.meals[m.id], true, key)).join("")}
        </div>
        <button class="btn btn-block ${rec.workoutDone ? "btn-olive" : "btn-brass"}" id="modalWorkoutBtn" data-date="${key}">
          ${rec.workoutDone ? "Treino concluído ✓" : "Marcar treino como concluído"}
        </button>
        <div class="field-row">
          <div class="field">
            <label>Água (ml)</label>
            <input type="number" id="modalWater" value="${rec.water}" data-date="${key}" />
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>Peso (kg)</label>
            <input type="number" step="0.1" id="modalWeight" value="${rec.weight ?? ""}" data-date="${key}" />
          </div>
          <div class="field">
            <label>Cintura (cm)</label>
            <input type="number" step="0.1" id="modalWaist" value="${rec.waist ?? ""}" data-date="${key}" />
          </div>
        </div>
        <button class="btn btn-brass btn-block" id="modalSaveBtn" data-date="${key}">Salvar</button>
      </div>
    `;
        modalBackdrop.classList.add("active");
    }

    function closeModal() {
        modalBackdrop.classList.remove("active");
    }

    document.getElementById("modalClose").addEventListener("click", closeModal);
    modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeModal();
    });

    modalBody.addEventListener("click", (e) => {
        const check = e.target.closest(".check[data-meal]");
        if (check) {
            const key = check.dataset.date;
            const mealId = check.dataset.meal;
            const rec = getDay(key);
            const newVal = !rec.meals[mealId];
            updateDay(key, { meals: { [mealId]: newVal } });
            check.classList.toggle("checked", newVal);
            renderAll();
            return;
        }
        const wbtn = e.target.closest("#modalWorkoutBtn");
        if (wbtn) {
            const key = wbtn.dataset.date;
            const rec = getDay(key);
            const updated = updateDay(key, { workoutDone: !rec.workoutDone });
            wbtn.textContent = updated.workoutDone ? "Treino concluído ✓" : "Marcar treino como concluído";
            wbtn.className = "btn btn-block " + (updated.workoutDone ? "btn-olive" : "btn-brass");
            renderAll();
            return;
        }
        const sbtn = e.target.closest("#modalSaveBtn");
        if (sbtn) {
            const key = sbtn.dataset.date;
            const water = Number(document.getElementById("modalWater").value) || 0;
            const weightVal = document.getElementById("modalWeight").value;
            const waistVal = document.getElementById("modalWaist").value;
            updateDay(key, {
                water,
                weight: weightVal === "" ? null : Number(weightVal),
                waist: waistVal === "" ? null : Number(waistVal),
            });
            closeModal();
            renderAll();
        }
    });

    document.getElementById("hojeMealsList").addEventListener("click", (e) => {
        const check = e.target.closest(".check[data-meal]");
        if (!check) return;
        const key = check.dataset.date;
        const mealId = check.dataset.meal;
        const rec = getDay(key);
        const newVal = !rec.meals[mealId];
        updateDay(key, { meals: { [mealId]: newVal } });
        renderAll();
    });

    document.getElementById("btnWorkoutToggle").addEventListener("click", () => {
        const key = todayKey();
        const rec = getDay(key);
        updateDay(key, { workoutDone: !rec.workoutDone });
        renderAll();
    });

    document.querySelectorAll("[data-add-water]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const amount = Number(btn.dataset.addWater);
            const key = todayKey();
            const rec = getDay(key);
            updateDay(key, { water: rec.water + amount });
            renderAgua();
            renderHoje();
            renderGrid90();
        });
    });

    document.getElementById("btnResetWater").addEventListener("click", () => {
        updateDay(todayKey(), { water: 0 });
        renderAgua();
        renderHoje();
        renderGrid90();
    });

    document.getElementById("grid90").addEventListener("click", (e) => {
        const cell = e.target.closest(".cell90");
        if (!cell || cell.classList.contains("future")) return;
        openDayModal(cell.dataset.date);
    });

    document.getElementById("btnSaveMeasure").addEventListener("click", () => {
        const weightVal = document.getElementById("inputWeight").value;
        const waistVal = document.getElementById("inputWaist").value;
        if (weightVal === "" && waistVal === "") return;
        updateDay(todayKey(), {
            weight: weightVal === "" ? null : Number(weightVal),
            waist: waistVal === "" ? null : Number(waistVal),
        });
        document.getElementById("inputWeight").value = "";
        document.getElementById("inputWaist").value = "";
        renderProgresso();
        renderAll();
    });

    document.getElementById("inputStartDate").addEventListener("change", (e) => {
        const s = getSettings();
        s.startDate = e.target.value;
        saveSettings(s);
        renderAll();
    });

    document.getElementById("inputWaterGoal").addEventListener("change", (e) => {
        const s = getSettings();
        s.waterGoal = Number(e.target.value) || 3500;
        saveSettings(s);
        renderAgua();
    });

    document.getElementById("btnResetAll").addEventListener("click", () => {
        if (confirm("Isso vai apagar todos os registros salvos neste aparelho. Continuar?")) {
            localStorage.removeItem(SETTINGS_KEY);
            localStorage.removeItem(DAYS_KEY);
            location.reload();
        }
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
            btn.classList.add("active");
            document.getElementById(`view-${btn.dataset.tab}`).classList.add("active");
        });
    });

    if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("sw.js").catch(() => { });
        });
    }

    getSettings();
    renderAll();
})();