const KEY = "fht_state_v1";

  const $ = (id) => document.getElementById(id);
  let toastTimer = null;
  let pendingUndo = null;

  const DOW = [
    {v:0, n:"Sun"},
    {v:1, n:"Mon"},
    {v:2, n:"Tue"},
    {v:3, n:"Wed"},
    {v:4, n:"Thu"},
    {v:5, n:"Fri"},
    {v:6, n:"Sat"}
  ];

  function toast(title, msg, options = {}){
    $("toastTitle").textContent = title;
    $("toastMsg").textContent = msg;
    if(toastTimer) clearTimeout(toastTimer);
    pendingUndo = typeof options.undo === "function" ? options.undo : null;
    $("toastActions").style.display = pendingUndo ? "flex" : "none";
    const t = $("toast");
    t.classList.add("show");
    toastTimer = setTimeout(()=>{
      pendingUndo = null;
      $("toastActions").style.display = "none";
      t.classList.remove("show");
    }, options.duration || 2800);
  }

  $("toastUndoBtn").addEventListener("click", ()=>{
    if(!pendingUndo) return;
    const undo = pendingUndo;
    pendingUndo = null;
    $("toastActions").style.display = "none";
    $("toast").classList.remove("show");
    undo();
  });

  function safeParse(v, fb){
    try { return JSON.parse(v); } catch { return fb; }
  }

  function todayISO(){
    const d = new Date();
    d.setHours(0,0,0,0);
    return d.toISOString().slice(0,10);
  }

  function addDaysISO(iso, delta){
    const d = new Date(iso + "T00:00:00");
    d.setDate(d.getDate() + delta);
    return d.toISOString().slice(0,10);
  }

  function startOfWeekISO(iso){
    const d = new Date(iso + "T00:00:00");
    const day = d.getDay();
    const diff = day;
    d.setDate(d.getDate() - diff);
    return d.toISOString().slice(0,10);
  }

  function uniqId(prefix){
    return prefix + "_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);
  }

  function defaultState(){
    return {
      habits: [],
      logs: []
    };
  }

  let state = defaultState();

  function load(){
    const s = safeParse(localStorage.getItem(KEY), null);
    if(s && Array.isArray(s.habits) && Array.isArray(s.logs)) state = s;
    else state = defaultState();
  }

  function save(silent){
    localStorage.setItem(KEY, JSON.stringify(state));
    if(!silent) toast("Saved", "Your changes were saved.");
  }

  function showTab(tab){
    document.querySelectorAll(".tab").forEach(b=>{
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    document.querySelectorAll(".tabview").forEach(v=>v.style.display="none");
    $("tab-"+tab).style.display = "";
    renderAll();
  }

  document.querySelectorAll(".tab").forEach(btn=>{
    btn.addEventListener("click", ()=> showTab(btn.dataset.tab));
  });

  function activeHabits(){
    return state.habits.filter(h => !h.paused);
  }

  function habitById(id){
    return state.habits.find(h => h.id === id) || null;
  }

  function formatHabitMeta(h){
    const days = (h.days || []).slice().sort((a,b)=>a-b).map(d=>DOW.find(x=>x.v===d)?.n).filter(Boolean).join(", ");
    const freq = h.freqPerWeek || 0;
    return `${h.type.toUpperCase()} â€¢ Goal ${h.goalAmount} ${h.goalUnit} â€¢ Target ${freq}/week â€¢ ${days || "No days selected"}`;
  }

  function setHabitForm(h){
    $("hName").value = h?.name || "";
    $("hType").value = h?.type || "cardio";
    $("hUnit").value = h?.goalUnit || "minutes";
    $("hGoal").value = String(h?.goalAmount ?? 20);
    $("hFreq").value = String(h?.freqPerWeek ?? 3);
    document.querySelectorAll(".dow").forEach(cb=>{
      cb.checked = (h?.days || []).includes(parseInt(cb.value,10));
    });
  }

  let editingHabitId = null;

  function readHabitForm(){
    const name = ($("hName").value || "").trim();
    const type = $("hType").value;
    const goalUnit = $("hUnit").value;
    const goalAmount = Math.max(1, parseInt($("hGoal").value || "1", 10));
    const freqPerWeek = Math.min(7, Math.max(1, parseInt($("hFreq").value || "1", 10)));
    const days = Array.from(document.querySelectorAll(".dow"))
      .filter(cb => cb.checked)
      .map(cb => parseInt(cb.value,10));
    return { name, type, goalUnit, goalAmount, freqPerWeek, days };
  }

  function syncDayToggleStyles(){
    document.querySelectorAll(".day-toggle").forEach(label=>{
      const input = label.querySelector("input");
      label.classList.toggle("selected", !!input?.checked);
    });
  }

  function selectedDayCount(){
    return Array.from(document.querySelectorAll(".dow")).filter(cb => cb.checked).length;
  }

  function autoPickDays(){
    const count = Math.min(7, Math.max(1, parseInt($("hFreq").value || "1", 10)));
    const preferred = [1, 3, 5, 2, 4, 6, 0];
    const picked = new Set(preferred.slice(0, count));
    document.querySelectorAll(".dow").forEach(cb=>{
      cb.checked = picked.has(parseInt(cb.value, 10));
    });
    syncDayToggleStyles();
  }

  function validateHabitForm(){
    const v = readHabitForm();
    if(!v.name) return {ok:false, msg:"Enter a habit name."};
    if(!v.days.length) return {ok:false, msg:"Select at least one scheduled day."};
    if(v.days.length !== v.freqPerWeek){
      return {ok:false, msg:`Select ${v.freqPerWeek} scheduled day${v.freqPerWeek === 1 ? "" : "s"} to match your weekly target.`};
    }
    return {ok:true, msg:""};
  }

  function renderScheduleStatus(){
    const count = selectedDayCount();
    const target = parseInt($("hFreq").value || "0", 10);
    $("dayCountSummary").textContent = `${count} selected`;
    if(count === 0){
      $("scheduleHelper").innerHTML = "Choose the exact days when this habit should appear. <strong>This step is required.</strong>";
      return;
    }
    if(count === target){
      $("scheduleHelper").textContent = `Scheduled days match your ${target}-day weekly target.`;
      return;
    }
    $("scheduleHelper").textContent = `You selected ${count} day${count === 1 ? "" : "s"}, but the weekly target is ${target}.`;
  }

  function renderHabitFormHint(){
    const r = validateHabitForm();
    $("habitFormHint").textContent = r.ok ? "Ready to save. Name, target, and scheduled days are all set." : r.msg;
    $("saveHabit").disabled = !r.ok;
    renderScheduleStatus();
  }

  ["hName","hType","hUnit","hGoal","hFreq"].forEach(id=>{
    $(id).addEventListener("input", renderHabitFormHint);
    $(id).addEventListener("change", renderHabitFormHint);
  });
  document.querySelectorAll(".dow").forEach(cb=>{
    cb.addEventListener("change", ()=>{
      syncDayToggleStyles();
      renderHabitFormHint();
    });
  });
  $("matchTargetDays").addEventListener("click", ()=>{
    autoPickDays();
    renderHabitFormHint();
    toast("Days selected", "The schedule now matches the weekly target.");
  });

  $("resetHabitForm").addEventListener("click", ()=>{
    editingHabitId = null;
    setHabitForm(null);
    syncDayToggleStyles();
    renderHabitFormHint();
    toast("Cleared", "Habit form cleared.");
  });

  $("saveHabit").addEventListener("click", ()=>{
    const r = validateHabitForm();
    if(!r.ok){ toast("Fix required", r.msg); return; }
    const v = readHabitForm();
    if(editingHabitId){
      const h = habitById(editingHabitId);
      if(!h){ editingHabitId = null; toast("Not found", "Habit no longer exists."); return; }
      h.name = v.name;
      h.type = v.type;
      h.goalUnit = v.goalUnit;
      h.goalAmount = v.goalAmount;
      h.freqPerWeek = v.freqPerWeek;
      h.days = v.days;
      save(false);
      editingHabitId = null;
      setHabitForm(null);
      syncDayToggleStyles();
      renderHabitFormHint();
      renderAll();
      toast("Updated", "Habit updated.");
      return;
    }
    state.habits.unshift({
      id: uniqId("habit"),
      name: v.name,
      type: v.type,
      goalUnit: v.goalUnit,
      goalAmount: v.goalAmount,
      freqPerWeek: v.freqPerWeek,
      days: v.days,
      paused: false,
      createdAt: Date.now()
    });
    save(false);
    setHabitForm(null);
    syncDayToggleStyles();
    renderHabitFormHint();
    renderAll();
  });

  function renderHabitList(){
    const list = $("habitList");
    list.innerHTML = "";
    if(!state.habits.length){
      list.innerHTML = `<div class="empty">No habits yet. Create one on the left.</div>`;
      return;
    }
    for(const h of state.habits){
      const card = document.createElement("div");
      card.className = "item";
      const paused = h.paused ? `<span class="badge">Paused</span>` : `<span class="badge">Active</span>`;
      card.innerHTML = `
        <div style="min-width:240px">
          <h3>${escapeHTML(h.name)}</h3>
          <p>${escapeHTML(formatHabitMeta(h))}</p>
          <div class="meta">
            ${paused}
            <span class="badge">${escapeHTML(h.goalUnit)}</span>
          </div>
        </div>
        <div class="actions">
          <button class="btn primary" data-edit>Edit details</button>
          <button class="btn ${h.paused ? "good" : "warn"}" data-toggle>${h.paused ? "Resume logging" : "Pause from logging"}</button>
          <button class="btn bad" data-del>Delete</button>
        </div>
      `;
      card.querySelector("[data-edit]").addEventListener("click", ()=>{
        editingHabitId = h.id;
        setHabitForm(h);
        syncDayToggleStyles();
        renderHabitFormHint();
        toast("Edit mode", "Update the fields and save habit.");
      });
      card.querySelector("[data-toggle]").addEventListener("click", ()=>{
        const nextPaused = !h.paused;
        if(nextPaused){
          const ok = confirm(`Pause "${h.name}"? Paused habits are hidden from the Log and Progress selectors until resumed.`);
          if(!ok) return;
        }
        h.paused = !h.paused;
        save(true);
        renderAll();
        toast(
          h.paused ? "Paused" : "Resumed",
          h.paused
            ? "Habit removed from logging and progress pickers until resumed."
            : "Habit is active again and available in logging and progress."
        );
      });
      card.querySelector("[data-del]").addEventListener("click", ()=>{
        const ok = confirm(`Delete habit "${h.name}"? This will also remove its logs.`);
        if(!ok) return;
        state.logs = state.logs.filter(l => l.habitId !== h.id);
        state.habits = state.habits.filter(x => x.id !== h.id);
        save(false);
        if(editingHabitId === h.id){
          editingHabitId = null;
          setHabitForm(null);
          syncDayToggleStyles();
          renderHabitFormHint();
        }
        renderAll();
      });
      list.appendChild(card);
    }
  }

  function escapeHTML(s){
    return (s ?? "").toString()
      .replaceAll("&","&amp;")
      .replaceAll("<","&lt;")
      .replaceAll(">","&gt;")
      .replaceAll('"',"&quot;")
      .replaceAll("'","&#039;");
  }

  function ensureLogSelectors(){
    const active = activeHabits();
    const sel = $("logHabit");
    const sel2 = $("progHabit");
    const currentLogValue = sel.value;
    const currentProgValue = sel2.value;
    sel.innerHTML = "";
    sel2.innerHTML = "";
    if(!active.length){
      sel.innerHTML = `<option value="">No active habits</option>`;
      sel2.innerHTML = `<option value="">No active habits</option>`;
      updateLogHabitContext();
      return;
    }
    for(const h of active){
      const o = document.createElement("option");
      o.value = h.id;
      o.textContent = h.name;
      sel.appendChild(o);

      const o2 = document.createElement("option");
      o2.value = h.id;
      o2.textContent = h.name;
      sel2.appendChild(o2);
    }
    if(active.some(h => h.id === currentLogValue)) sel.value = currentLogValue;
    if(active.some(h => h.id === currentProgValue)) sel2.value = currentProgValue;
    updateLogHabitContext();
  }

  function setDefaultLogDate(){
    $("logDate").value = todayISO();
  }

  function logFormDefaultsFromHabit(){
    const h = habitById($("logHabit").value);
    if(!h){
      updateLogHabitContext();
      return;
    }
    $("logAmount").value = String(h.goalAmount);
    $("logHint").textContent = `Goal: ${h.goalAmount} ${h.goalUnit}.`;
    updateLogHabitContext();
  }

  function updateLogHabitContext(){
    const h = habitById($("logHabit").value);
    if(!h){
      $("logHabitContext").innerHTML = `<strong>Select a habit to see the correct unit</strong><p>The amount field updates to match the habit goal so you can log in the same unit every time.</p>`;
      $("logAmountLabel").textContent = "Amount";
      $("logAmountUnit").textContent = "Unit not selected";
      $("logAmountHelper").textContent = "Choose a habit to load its expected unit.";
      return;
    }
    $("logHabitContext").innerHTML = `<strong>${escapeHTML(h.name)}</strong><p>${escapeHTML(h.type.toUpperCase())} habit. Log using <strong>${escapeHTML(h.goalUnit)}</strong>. Goal amount: ${escapeHTML(String(h.goalAmount))}.</p>`;
    $("logAmountLabel").textContent = `Amount (${h.goalUnit})`;
    $("logAmountUnit").textContent = `Logging in ${h.goalUnit}`;
    $("logAmountHelper").textContent = `Enter the completed amount in ${h.goalUnit}.`;
  }

  $("logHabit").addEventListener("change", ()=>{
    logFormDefaultsFromHabit();
  });

  $("clearLogForm").addEventListener("click", ()=>{
    $("logNotes").value = "";
    $("logDifficulty").value = "moderate";
    logFormDefaultsFromHabit();
    toast("Cleared", "Log form cleared.");
  });

  function readLogForm(){
    const habitId = $("logHabit").value;
    const date = $("logDate").value || todayISO();
    const amount = Math.max(0, parseInt($("logAmount").value || "0", 10));
    const difficulty = $("logDifficulty").value;
    const notes = ($("logNotes").value || "").trim();
    return { habitId, date, amount, difficulty, notes };
  }

  function validateLogForm(){
    const v = readLogForm();
    if(!v.habitId) return {ok:false, msg:"Select a habit."};
    if(!v.date) return {ok:false, msg:"Select a date."};
    if(v.amount <= 0) return {ok:false, msg:"Enter an amount greater than 0."};
    return {ok:true, msg:""};
  }

  $("saveLog").addEventListener("click", ()=>{
    const r = validateLogForm();
    if(!r.ok){ toast("Fix required", r.msg); return; }
    const v = readLogForm();
    const h = habitById(v.habitId);
    if(!h){ toast("Not found", "Habit no longer exists."); return; }
    state.logs.unshift({
      id: uniqId("log"),
      habitId: v.habitId,
      date: v.date,
      amount: v.amount,
      difficulty: v.difficulty,
      notes: v.notes,
      createdAt: Date.now()
    });
    save(false);
    $("logNotes").value = "";
    renderAll();
  });

  function withinDays(iso, days){
    const base = new Date(todayISO()+"T00:00:00").getTime();
    const t = new Date(iso+"T00:00:00").getTime();
    const diff = Math.floor((base - t) / (24*3600*1000));
    return diff >= 0 && diff <= days;
  }

  function renderLogList(){
    const list = $("logList");
    list.innerHTML = "";
    if(!state.logs.length){
      list.innerHTML = `<div class="empty">No logs yet. Save a log on the left.</div>`;
      return;
    }
    const q = ($("logSearch").value || "").trim().toLowerCase();
    const show = $("logShow").value;

    let logs = state.logs.slice();
    if(show !== "all"){
      const days = parseInt(show,10);
      logs = logs.filter(l => withinDays(l.date, days));
    }
    if(q){
      logs = logs.filter(l=>{
        const h = habitById(l.habitId);
        const hn = (h?.name || "").toLowerCase();
        const ht = (h?.type || "").toLowerCase();
        const hu = (h?.goalUnit || "").toLowerCase();
        const nn = (l.notes || "").toLowerCase();
        const diff = (l.difficulty || "").toLowerCase();
        return hn.includes(q) || ht.includes(q) || hu.includes(q) || nn.includes(q) || diff.includes(q) || l.date.includes(q);
      });
    }

    if(!logs.length){
      list.innerHTML = `<div class="empty">No matching logs.</div>`;
      return;
    }

    for(const l of logs.slice(0, 60)){
      const h = habitById(l.habitId);
      const hn = h ? h.name : "Unknown habit";
      const unit = h ? h.goalUnit : "";
      const card = document.createElement("div");
      card.className = "item";
      card.innerHTML = `
        <div style="min-width:240px">
          <h3>${escapeHTML(hn)}</h3>
          <p>${escapeHTML(l.date)} â€¢ ${escapeHTML(String(l.amount))} ${escapeHTML(unit)} â€¢ ${escapeHTML(l.difficulty)}</p>
          ${l.notes ? `<p style="margin-top:8px">${escapeHTML(l.notes)}</p>` : `<p style="margin-top:8px" class="muted">No notes</p>`}
          <div class="meta">
            <span class="badge">${escapeHTML(h?.type?.toUpperCase() || "N/A")}</span>
          </div>
        </div>
        <div class="actions">
          <button class="btn bad" data-del>Delete</button>
        </div>
      `;
      card.querySelector("[data-del]").addEventListener("click", ()=>{
        const ok = confirm("Delete this log entry?");
        if(!ok) return;
        const removed = {...l};
        state.logs = state.logs.filter(x => x.id !== l.id);
        save(false);
        renderAll();
        toast("Log deleted", "Entry removed. Undo is available for a few seconds.", {
          duration: 5000,
          undo: ()=>{
            state.logs.unshift(removed);
            save(true);
            renderAll();
            toast("Restored", "The deleted log entry was restored.");
          }
        });
      });
      list.appendChild(card);
    }
  }

  $("logSearch").addEventListener("input", renderLogList);
  $("logShow").addEventListener("change", renderLogList);

  function completionForHabitOnDate(habitId, iso){
    return state.logs.some(l => l.habitId === habitId && l.date === iso);
  }

  function scheduledOnDate(h, iso){
    const d = new Date(iso+"T00:00:00").getDay();
    return (h.days || []).includes(d);
  }

  function weeklyWindow(){
    const start = startOfWeekISO(todayISO());
    return Array.from({length:7}, (_,i)=>addDaysISO(start,i));
  }

  function weeklyCompletionRate(){
    const active = activeHabits();
    if(!active.length) return 0;
    const week = weeklyWindow();
    let due = 0;
    let done = 0;
    for(const h of active){
      for(const day of week){
        if(scheduledOnDate(h, day)){
          due++;
          if(completionForHabitOnDate(h.id, day)) done++;
        }
      }
    }
    if(due === 0) return 0;
    return Math.round((done / due) * 100);
  }

  function renderWeekGrid(){
    const grid = $("weekGrid");
    grid.innerHTML = "";
    const week = weeklyWindow();
    const active = activeHabits();

    for(const iso of week){
      const d = new Date(iso+"T00:00:00");
      const name = DOW.find(x=>x.v===d.getDay())?.n || "";
      const box = document.createElement("div");
      box.className = "day";
      box.innerHTML = `<h4>${name} <span class="muted">(${iso.slice(5)})</span></h4><div id="day_${iso}" style="display:flex; flex-direction:column; gap:6px"></div>`;
      grid.appendChild(box);

      const inner = box.querySelector(`#day_${CSS.escape(iso)}`);
      if(!active.length){
        inner.innerHTML = `<div class="muted">No active habits</div>`;
        continue;
      }

      let anyDue = false;
      for(const h of active){
        if(!scheduledOnDate(h, iso)) continue;
        anyDue = true;
        const done = completionForHabitOnDate(h.id, iso);
        const row = document.createElement("div");
        row.className = "checkrow";
        row.innerHTML = `
          <div class="muted" style="font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:140px">${escapeHTML(h.name)}</div>
          <div class="inline-actions">
            <div class="chip" style="color:${done ? "var(--good)" : "var(--muted)"}">${done ? "Done" : "Due"}</div>
            ${done ? "" : `<button class="tiny" data-quick-log="${h.id}">Log</button>`}
          </div>
        `;
        const quickBtn = row.querySelector("[data-quick-log]");
        if(quickBtn){
          quickBtn.addEventListener("click", ()=>{
            showTab("log");
            ensureLogSelectors();
            $("logHabit").value = h.id;
            $("logDate").value = iso;
            logFormDefaultsFromHabit();
            $("logNotes").focus();
          });
        }
        inner.appendChild(row);
      }
      if(!anyDue){
        inner.innerHTML = `<div class="muted">No scheduled habits</div>`;
      }
    }
  }

  function habitSummary(habitId, days){
    const h = habitById(habitId);
    if(!h) return null;
    const start = addDaysISO(todayISO(), -days + 1);
    const range = [];
    for(let i=0;i<days;i++) range.push(addDaysISO(start, i));
    let due = 0;
    let done = 0;
    let totalAmount = 0;

    for(const iso of range){
      if(scheduledOnDate(h, iso)) due++;
      const logs = state.logs.filter(l => l.habitId === habitId && l.date === iso);
      if(logs.length){
        done++;
        totalAmount += logs.reduce((a,b)=>a + (b.amount || 0), 0);
      }
    }
    const rate = due ? Math.round((done/due)*100) : 0;
    const avg = done ? Math.round((totalAmount / done) * 10) / 10 : 0;
    return { h, days, due, done, rate, totalAmount, avg, start, end: todayISO() };
  }

  function renderHabitProgress(){
    const wrap = $("progSummary");
    wrap.innerHTML = "";
    const habitId = $("progHabit").value;
    const days = parseInt($("progRange").value,10);
    const s = habitSummary(habitId, days);
    if(!s){
      wrap.innerHTML = `<div class="empty">Select a habit to view progress.</div>`;
      return;
    }

    const top = document.createElement("div");
    top.className = "item";
    top.innerHTML = `
      <div style="min-width:240px">
        <h3>${escapeHTML(s.h.name)}</h3>
        <p>${escapeHTML(s.start)} to ${escapeHTML(s.end)}</p>
        <div class="meta">
          <span class="badge">Due: ${s.due}</span>
          <span class="badge">Done: ${s.done}</span>
          <span class="badge">Rate: ${s.rate}%</span>
          <span class="badge">Avg: ${s.avg} ${escapeHTML(s.h.goalUnit)}</span>
        </div>
      </div>
      <div style="min-width:220px">
        <div class="muted" style="font-size:12px; margin-bottom:6px">Completion</div>
        <div class="bar"><div class="fill" style="width:${s.rate}%"></div></div>
        <div class="muted" style="font-size:12px; margin-top:8px">Total amount: ${escapeHTML(String(s.totalAmount))} ${escapeHTML(s.h.goalUnit)}</div>
      </div>
    `;
    wrap.appendChild(top);

    const recent = state.logs
      .filter(l => l.habitId === s.h.id && withinDays(l.date, days))
      .slice()
      .sort((a,b)=> (a.date < b.date ? 1 : -1))
      .slice(0, 8);

    if(!recent.length){
      const e = document.createElement("div");
      e.className = "empty";
      e.textContent = "No logs in this range.";
      wrap.appendChild(e);
      return;
    }

    for(const l of recent){
      const row = document.createElement("div");
      row.className = "item";
      row.innerHTML = `
        <div>
          <h3>${escapeHTML(l.date)}</h3>
          <p>${escapeHTML(String(l.amount))} ${escapeHTML(s.h.goalUnit)} â€¢ ${escapeHTML(l.difficulty)}</p>
          ${l.notes ? `<p style="margin-top:8px">${escapeHTML(l.notes)}</p>` : `<p style="margin-top:8px" class="muted">No notes</p>`}
        </div>
        <div class="actions">
          <button class="btn bad" data-del>Delete</button>
        </div>
      `;
      row.querySelector("[data-del]").addEventListener("click", ()=>{
        const ok = confirm("Delete this log entry?");
        if(!ok) return;
        const removed = {...l};
        state.logs = state.logs.filter(x => x.id !== l.id);
        save(false);
        renderAll();
        toast("Log deleted", "Entry removed. Undo is available for a few seconds.", {
          duration: 5000,
          undo: ()=>{
            state.logs.unshift(removed);
            save(true);
            renderAll();
            toast("Restored", "The deleted log entry was restored.");
          }
        });
      });
      wrap.appendChild(row);
    }
  }

  $("progRange").addEventListener("change", renderHabitProgress);
  $("progHabit").addEventListener("change", renderHabitProgress);

  $("copySummary").addEventListener("click", async ()=>{
    const habitId = $("progHabit").value;
    const days = parseInt($("progRange").value,10);
    const s = habitSummary(habitId, days);
    if(!s){ toast("Not ready", "Select a habit."); return; }
    const text =
`Habit: ${s.h.name}
Range: ${s.start} to ${s.end}
Due: ${s.due}
Done: ${s.done}
Completion: ${s.rate}%
Avg per completion: ${s.avg} ${s.h.goalUnit}
Total amount: ${s.totalAmount} ${s.h.goalUnit}`;
    try{
      await navigator.clipboard.writeText(text);
      $("copySummaryStatus").textContent = "Copied to clipboard.";
      toast("Copied", "Summary copied to clipboard. You only need to click once.");
    } catch {
      $("copySummaryStatus").textContent = "Clipboard unavailable. Manual copy opened.";
      prompt("Copy summary:", text);
    }
  });

  function renderTodaySummary(){
    const list = $("todaySummary");
    list.innerHTML = "";
    const iso = todayISO();
    const active = activeHabits();
    if(!active.length){
      list.innerHTML = `<div class="empty">No active habits. Add one in Habits.</div>`;
      return;
    }

    const due = active.filter(h => scheduledOnDate(h, iso));
    if(!due.length){
      list.innerHTML = `<div class="empty">No habits scheduled for today.</div>`;
      return;
    }

    for(const h of due){
      const done = completionForHabitOnDate(h.id, iso);
      const card = document.createElement("div");
      card.className = "item";
      card.innerHTML = `
        <div style="min-width:240px">
          <h3>${escapeHTML(h.name)}</h3>
          <p>${escapeHTML(h.type.toUpperCase())} â€¢ Goal ${escapeHTML(String(h.goalAmount))} ${escapeHTML(h.goalUnit)}</p>
          <div class="meta">
            <span class="badge">${done ? "Completed" : "Due today"}</span>
          </div>
        </div>
        <div class="actions">
          <button class="btn ${done ? "primary" : "good"}" data-log>${done ? "View logs" : "Log now"}</button>
        </div>
      `;
      card.querySelector("[data-log]").addEventListener("click", ()=>{
        showTab("log");
        ensureLogSelectors();
        $("logHabit").value = h.id;
        setDefaultLogDate();
        logFormDefaultsFromHabit();
      });
      list.appendChild(card);
    }
  }

  function renderNextDaysChips(){
    const chips = $("nextDaysChips");
    chips.innerHTML = "";
    const active = activeHabits();
    if(!active.length){
      chips.innerHTML = `<span class="chip">Add a habit to get started</span>`;
      return;
    }
    const start = todayISO();
    for(let i=0;i<5;i++){
      const iso = addDaysISO(start, i);
      const d = new Date(iso+"T00:00:00");
      const name = DOW.find(x=>x.v===d.getDay())?.n || "";
      const due = active.filter(h => scheduledOnDate(h, iso)).length;
      const done = active.filter(h => scheduledOnDate(h, iso) && completionForHabitOnDate(h.id, iso)).length;
      const el = document.createElement("span");
      el.className = "chip";
      el.textContent = `${name} ${iso.slice(5)} â€¢ ${done}/${due} done`;
      chips.appendChild(el);
    }
  }

  function renderKPIs(){
    const active = activeHabits();
    $("kpiActive").textContent = String(active.length);

    const iso = todayISO();
    const todayDone = active.filter(h => scheduledOnDate(h, iso) && completionForHabitOnDate(h.id, iso)).length;
    $("kpiTodayDone").textContent = String(todayDone);

    $("kpiWeekRate").textContent = String(weeklyCompletionRate()) + "%";
  }

  $("goAddHabit").addEventListener("click", ()=> showTab("habits"));
  $("goLog").addEventListener("click", ()=> showTab("log"));
  $("goProgress").addEventListener("click", ()=> showTab("progress"));

  $("resetAll").addEventListener("click", ()=>{
    const ok = confirm("Reset everything? This will clear habits and logs from this browser.");
    if(!ok) return;
    state = defaultState();
    save(true);
    editingHabitId = null;
    setHabitForm(null);
    syncDayToggleStyles();
    renderHabitFormHint();
    renderAll();
    toast("Reset", "All data cleared.");
  });

  function renderAll(){
    renderKPIs();
    renderTodaySummary();
    renderNextDaysChips();
    renderHabitList();
    ensureLogSelectors();
    if($("logDate").value === "") setDefaultLogDate();
    if($("logHabit").value && !$("logHint").textContent) logFormDefaultsFromHabit();
    renderLogList();
    renderWeekGrid();
    renderHabitProgress();
  }

  load();
  setHabitForm(null);
  syncDayToggleStyles();
  renderHabitFormHint();
  setDefaultLogDate();
  renderAll();
