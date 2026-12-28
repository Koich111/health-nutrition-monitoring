const state = {
  norm: { kcal: 1950, protein: 146, fat: 65, carbs: 195 },
  dishes: [
    { id: 1, name: "Вівсянка з ягодами", type: "Сніданок", kcal: 128, protein: 4.5, fat: 3.2, carbs: 21.0, active: true },
    { id: 2, name: "Борщ український", type: "Перша страва", kcal: 93, protein: 3.8, fat: 4.1, carbs: 10.5, active: true },
    { id: 3, name: "Куряче філе з рисом", type: "Основна страва", kcal: 175, protein: 18.2, fat: 3.5, carbs: 17.8, active: true },
    { id: 4, name: "Салат овочевий", type: "Салат", kcal: 65, protein: 1.5, fat: 4.2, carbs: 5.4, active: true },
    { id: 5, name: "Сирники зі сметаною", type: "Сніданок", kcal: 210, protein: 12.0, fat: 8.5, carbs: 21.5, active: true },
    { id: 6, name: "Яблуко свіже", type: "Перекус", kcal: 47, protein: 0.4, fat: 0.4, carbs: 9.8, active: true }
  ],
  meals: [
    { id: 1, date: "2026-12-24", type: "сніданок", dishId: 1, weight: 250 },
    { id: 2, date: "2026-12-24", type: "обід", dishId: 2, weight: 300 },
    { id: 3, date: "2026-12-24", type: "вечеря", dishId: 3, weight: 280 },
    { id: 4, date: "2026-12-24", type: "перекус", dishId: 6, weight: 150 }
  ],
  measurements: [
    { id: 1, date: "2026-12-14", indicator: "Вага (кг)", value: 62.5 },
    { id: 2, date: "2026-12-14", indicator: "Випита вода (л)", value: 1.8 },
    { id: 3, date: "2026-12-15", indicator: "Цукор у крові (ммоль/л)", value: 4.8 }
  ],
  advice: [
    { id: 1, date: "2026-12-14", text: "Збільшити споживання білків на 15 г на день.", status: "Нова" },
    { id: 2, date: "2026-12-14", text: "Додати свіжі овочі до обіднього прийому їжі.", status: "Прочитана" },
    { id: 3, date: "2026-12-15", text: "Підтримувати поточний питний режим протягом дня.", status: "Нова" }
  ]
};

let nextId = { dish: 7, meal: 5, measurement: 4 };

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-section").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(tab).classList.add("active");
  });
});

function renderDishSelect() {
  const select = document.getElementById("mealDish");
  select.innerHTML = "";
  state.dishes
    .filter((d) => d.active)
    .forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = `${d.name} (${d.kcal} ккал / 100 г)`;
      select.appendChild(opt);
    });
}

function renderDiary() {
  const date = document.getElementById("diaryDate").value;
  const listEl = document.getElementById("mealList");
  const dayMeals = state.meals.filter((m) => m.date === date);

  let total = { kcal: 0, protein: 0, fat: 0, carbs: 0 };
  listEl.innerHTML = "";

  if (dayMeals.length === 0) {
    listEl.innerHTML = '<p class="list-row-meta">Записів за обрану дату ще немає.</p>';
  } else {
    dayMeals.forEach((m) => {
      const dish = state.dishes.find((d) => d.id === m.dishId);
      if (!dish) return;
      const factor = m.weight / 100;
      const k = +(dish.kcal * factor).toFixed(1);
      const p = +(dish.protein * factor).toFixed(1);
      const f = +(dish.fat * factor).toFixed(1);
      const c = +(dish.carbs * factor).toFixed(1);

      total.kcal += k;
      total.protein += p;
      total.fat += f;
      total.carbs += c;

      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div>
          <strong>${m.type}: ${dish.name} (${m.weight} г) — ${k} ккал</strong>
          <div class="list-row-meta">Б: ${p} г | Ж: ${f} г | В: ${c} г</div>
        </div>
        <button type="button" class="btn btn-danger" data-del-meal="${m.id}">Видалити</button>
      `;
      listEl.appendChild(row);
    });
  }

  const roundK = Math.round(total.kcal);
  const roundP = Math.round(total.protein);
  const roundF = Math.round(total.fat);
  const roundC = Math.round(total.carbs);

  document.getElementById("sumKcal").textContent = `${roundK} / ${state.norm.kcal} ккал`;
  document.getElementById("sumProtein").textContent = `${roundP} / ${state.norm.protein} г`;
  document.getElementById("sumFat").textContent = `${roundF} / ${state.norm.fat} г`;
  document.getElementById("sumCarbs").textContent = `${roundC} / ${state.norm.carbs} г`;

  const pct = Math.min(100, Math.round((roundK / state.norm.kcal) * 100));
  document.getElementById("kcalProgress").style.width = `${pct}%`;

  listEl.querySelectorAll("[data-del-meal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delMeal);
      state.meals = state.meals.filter((m) => m.id !== id);
      renderDiary();
    });
  });
}

document.getElementById("diaryDate").addEventListener("change", renderDiary);

document.getElementById("mealForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("mealError");
  const date = document.getElementById("diaryDate").value;
  const type = document.getElementById("mealType").value;
  const dishId = Number(document.getElementById("mealDish").value);
  const weight = Number(document.getElementById("mealWeight").value);

  if (!date) {
    errorEl.textContent = "Оберіть дату прийому їжі.";
    return;
  }
  if (!dishId) {
    errorEl.textContent = "Оберіть страву зі списку.";
    return;
  }
  if (!Number.isFinite(weight) || weight < 1 || weight > 5000) {
    errorEl.textContent = "Вага порції має бути від 1 до 5000 г.";
    return;
  }

  errorEl.textContent = "";
  state.meals.push({ id: nextId.meal++, date, type, dishId, weight });
  document.getElementById("mealWeight").value = "";
  renderDiary();
});

// Каталог страв (пошук і фільтрація)
function renderCatalog() {
  const query = document.getElementById("catalogSearch").value.trim().toLowerCase();
  const type = document.getElementById("catalogType").value;
  const grid = document.getElementById("catalogGrid");

  const filtered = state.dishes.filter((d) => {
    if (!d.active) return false;
    const matchName = d.name.toLowerCase().includes(query);
    const matchType = type === "all" || d.type === type;
    return matchName && matchType;
  });

  grid.innerHTML = "";
  if (filtered.length === 0) {
    grid.innerHTML = '<p class="list-row-meta">Страв за заданими умовами не знайдено.</p>';
    return;
  }

  filtered.forEach((d) => {
    const card = document.createElement("div");
    card.className = "dish-card";
    card.innerHTML = `
      <h3>${d.name}</h3>
      <p class="dish-type">${d.type}</p>
      <p><span class="dish-kcal">${d.kcal} ккал / 100 г</span></p>
      <p class="list-row-meta">Б: ${d.protein} г | Ж: ${d.fat} г | В: ${d.carbs} г</p>
    `;
    grid.appendChild(card);
  });
}

document.getElementById("catalogSearch").addEventListener("input", renderCatalog);
document.getElementById("catalogType").addEventListener("change", renderCatalog);

function renderHealth() {
  const listEl = document.getElementById("healthList");
  listEl.innerHTML = "";
  state.measurements.forEach((item) => {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div>
        <strong>${item.indicator}: ${item.value}</strong>
        <div class="list-row-meta">Дата фіксації: ${item.date}</div>
      </div>
    `;
    listEl.appendChild(row);
  });
}

document.getElementById("healthForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("healthError");
  const indicator = document.getElementById("healthIndicator").value;
  const date = document.getElementById("healthDate").value;
  const value = Number(document.getElementById("healthValue").value);

  if (!date) {
    errorEl.textContent = "Вкажіть дату вимірювання.";
    return;
  }
  if (!Number.isFinite(value) || value <= 0) {
    errorEl.textContent = "Введіть додатне числове значення показника.";
    return;
  }

  errorEl.textContent = "";
  state.measurements.unshift({ id: nextId.measurement++, date, indicator, value });
  document.getElementById("healthValue").value = "";
  renderHealth();
});

function renderAdvice() {
  const listEl = document.getElementById("adviceList");
  listEl.innerHTML = "";
  state.advice.forEach((item) => {
    const isNew = item.status === "Нова";
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div>
        <span class="badge ${isNew ? "badge-new" : "badge-read"}">${item.status}</span>
        <span class="list-row-meta"> ${item.date}</span>
        <p>${item.text}</p>
      </div>
      ${isNew ? `<button type="button" class="btn btn-outline" data-read-advice="${item.id}">Позначити прочитаною</button>` : ""}
    `;
    listEl.appendChild(row);
  });

  listEl.querySelectorAll("[data-read-advice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.readAdvice);
      const found = state.advice.find((a) => a.id === id);
      if (found) found.status = "Прочитана";
      renderAdvice();
    });
  });
}

document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("profileError");
  const gender = document.getElementById("profGender").value;
  const age = Number(document.getElementById("profAge").value);
  const height = Number(document.getElementById("profHeight").value);
  const weight = Number(document.getElementById("profWeight").value);
  const activity = Number(document.getElementById("profActivity").value);
  const goal = document.getElementById("profGoal").value;

  if (!Number.isFinite(age) || age < 14 || age > 100) {
    errorEl.textContent = "Вік має бути в межах від 14 до 100 років.";
    return;
  }
  if (!Number.isFinite(height) || height < 120 || height > 230) {
    errorEl.textContent = "Зріст має бути в межах від 120 до 230 см.";
    return;
  }
  if (!Number.isFinite(weight) || weight < 30 || weight > 300) {
    errorEl.textContent = "Введіть коректну вагу (30–300 кг).";
    return;
  }

  errorEl.textContent = "";
  const bmi = +(weight / ((height / 100) ** 2)).toFixed(1);
  let bmiText = "норма";
  if (bmi < 18.5) bmiText = "недостатня вага";
  else if (bmi >= 25 && bmi < 30) bmiText = "надлишкова вага";
  else if (bmi >= 30) bmiText = "ожиріння";

  const s = gender === "male" ? 5 : -161;
  let kcal = (10 * weight + 6.25 * height - 5 * age + s) * activity;
  if (goal === "loss") kcal *= 0.85;
  if (goal === "gain") kcal *= 1.15;

  const finalKcal = Math.round(kcal);
  const protein = Math.round((finalKcal * 0.3) / 4);
  const fat = Math.round((finalKcal * 0.3) / 9);
  const carbs = Math.round((finalKcal * 0.4) / 4);

  state.norm = { kcal: finalKcal, protein, fat, carbs };

  document.getElementById("resBmi").textContent = `${bmi} (${bmiText})`;
  document.getElementById("resKcal").textContent = `${finalKcal} ккал`;
  document.getElementById("resProtein").textContent = `${protein} г`;
  document.getElementById("resFat").textContent = `${fat} г`;
  document.getElementById("resCarbs").textContent = `${carbs} г`;

  renderDiary();
});

function renderAdminTable() {
  const tbody = document.getElementById("adminTableBody");
  tbody.innerHTML = "";
  state.dishes.forEach((d) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${d.name}</td>
      <td>${d.type}</td>
      <td>${d.kcal} ккал (Б: ${d.protein}, Ж: ${d.fat}, В: ${d.carbs})</td>
      <td><span class="badge ${d.active ? "badge-read" : "badge-inactive"}">${d.active ? "Активна" : "Деактивована"}</span></td>
      <td>
        <button type="button" class="btn ${d.active ? "btn-danger" : "btn-outline"}" data-toggle-dish="${d.id}">
          ${d.active ? "Деактивувати" : "Активувати"}
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-toggle-dish]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.toggleDish);
      const dish = state.dishes.find((d) => d.id === id);
      if (dish) dish.active = !dish.active;
      renderAdminTable();
      renderCatalog();
      renderDishSelect();
    });
  });
}

document.getElementById("adminForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("adminError");
  const name = document.getElementById("dishName").value.trim();
  const type = document.getElementById("dishType").value;
  const kcal = Number(document.getElementById("dishKcal").value);
  const protein = Number(document.getElementById("dishProtein").value);
  const fat = Number(document.getElementById("dishFat").value);
  const carbs = Number(document.getElementById("dishCarbs").value);

  if (!name) {
    errorEl.textContent = "Введіть назву страви.";
    return;
  }
  if ([kcal, protein, fat, carbs].some((n) => !Number.isFinite(n) || n < 0)) {
    errorEl.textContent = "Значення КБЖВ мають бути невід'ємними числами.";
    return;
  }

  errorEl.textContent = "";
  state.dishes.push({ id: nextId.dish++, name, type, kcal, protein, fat, carbs, active: true });
  e.target.reset();
  renderAdminTable();
  renderCatalog();
  renderDishSelect();
});

renderDishSelect();
renderDiary();
renderCatalog();
renderHealth();
renderAdvice();
renderAdminTable();