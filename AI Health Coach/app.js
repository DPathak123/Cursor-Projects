/**
 * AI Health Coach — onboarding + goal-aware coaching (safe, practical tips).
 * Open index.html in a browser. No build step required.
 */

const GOALS = [
  { id: "weight_loss", label: "Weight loss", emoji: "⚖️" },
  { id: "belly_fat", label: "Reduce belly fat / waist", emoji: "🎯" },
  { id: "muscle", label: "Build muscle & strength", emoji: "💪" },
  { id: "endurance", label: "Cardio & endurance", emoji: "🏃" },
  { id: "mobility", label: "Mobility, posture, feel better", emoji: "🧘" },
  { id: "general", label: "General wellness & habits", emoji: "✨" },
  { id: "custom", label: "Something else (I’ll describe)", emoji: "✏️" },
];

const DISCLAIMER =
  "This coach gives general fitness education, not medical advice. If you have a health condition, pain, or take medications, check with a qualified clinician before changing exercise or diet.";

const GOAL_INTROS = {
  weight_loss: `Great choice — **sustainable weight loss** usually comes from a modest calorie deficit, enough protein, strength training (to keep muscle), and steps or light cardio you can repeat week after week.

**This week, try:** prioritize protein at each meal, 2–3 full-body strength sessions, and a daily walk you actually enjoy. Small wins beat extreme diets.`,
  belly_fat: `**Spot reduction isn’t reliable** — the waist often shrinks when overall body fat trends down and core strength improves. That means consistent training, sleep, and nutrition beat endless crunches alone.

**This week, try:** full-body strength 2–3×, brisk walking most days, and one simple food upgrade (e.g. more vegetables, fewer sugary drinks).`,
  muscle: `**Hypertrophy** loves progressive overload, enough protein (~rough guide often cited: ~1.6–2.2 g/kg body weight daily if building muscle — adjust to your needs and professional advice), and recovery.

**This week, try:** compound lifts or bodyweight patterns you can progress (reps, sets, tempo, or load), 3–4 sessions with at least one rest day between similar muscle groups.`,
  endurance: `**Endurance** builds when you mix easy “conversation pace” work with occasional harder intervals — both matter.

**This week, try:** mostly easy sessions plus one slightly harder day; add 5–10% total time or distance only if last week felt manageable.`,
  mobility: `**Feeling better** often comes from moving more variety through the day, targeted mobility drills, and strength that supports your posture.

**This week, try:** 5-minute movement breaks hourly if you sit a lot, plus 2 short sessions of hips/shoulders/thoracic spine work.`,
  general: `**General wellness** is about repeatable basics: sleep, movement you like, mostly whole foods, hydration, and stress you can manage.

**This week, try:** pick one habit (sleep time, steps, or vegetables) and make it embarrassingly easy to hit daily.`,
  custom: (text) =>
    `Thanks for spelling out your goal — **“${text.trim().slice(0, 200)}”** — I’ll keep that in mind. I’ll focus on **safe, step-by-step** habits: start where you are, progress gradually, and celebrate consistency over perfection.

**This week, try:** one concrete action toward that goal on 4+ days — tell me what equipment and time you have, and we’ll tune it.`,
};

const KEYWORD_REPLIES = [
  {
    test: /\b(diet|food|eat|calorie|nutrition|meal|hungry|snack)\b/i,
    reply: `**Food:** aim for enough **protein** and **fiber** (vegetables, legumes, whole grains) so meals satisfy you. Extreme restriction often backfires — a small, sustainable deficit beats “crash” mode if fat loss is the goal.`,
  },
  {
    test: /\b(workout|exercise|gym|lift|weights|routine|program)\b/i,
    reply: `**Training:** a simple **full-body** pattern 2–3×/week works well for many goals — squat pattern, hinge, push, pull, core/carry. Progress a little each week (one more rep, slightly heavier, or better form).`,
  },
  {
    test: /\b(cardio|run|jog|walk|bike|hiit)\b/i,
    reply: `**Cardio:** mix **mostly easy** sessions with **occasional** harder work. If you’re new or returning, build volume slowly to protect joints and energy.`,
  },
  {
    test: /\b(injur|hurt|pain|knee|back|shoulder)\b/i,
    reply: `**Pain / injury:** if something **sharp, worsening, or joint-specific** happens, **pause** that movement and get evaluated by a clinician or physio. In chat I can only suggest general alternatives — not diagnose.`,
  },
  {
    test: /\b(sleep|tired|stress|burnout)\b/i,
    reply: `**Recovery:** sleep and stress management are **training multipliers**. Even great workouts struggle to show results if sleep is chronically short — fixing bedtime by 15–30 minutes is a realistic win.`,
  },
  {
    test: /\b(motivat|lazy|stuck|discipline|habit)\b/i,
    reply: `**Motivation:** design for **friction** — lay out clothes, shorten the session to “just 10 minutes,” stack exercise after a fixed cue (coffee, lunch break). Showing up small beats waiting to “feel ready.”`,
  },
];

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatCoachMarkdown(text) {
  let html = escapeHtml(text);
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\n/g, "<br />");
  return html;
}

function getElements() {
  return {
    welcomePanel: document.getElementById("welcomePanel"),
    goalPanel: document.getElementById("goalPanel"),
    chatPanel: document.getElementById("chatPanel"),
    goalGrid: document.getElementById("goalGrid"),
    customGoalWrap: document.getElementById("customGoalWrap"),
    customGoal: document.getElementById("customGoal"),
    btnStart: document.getElementById("btnStart"),
    btnBackWelcome: document.getElementById("btnBackWelcome"),
    btnBeginChat: document.getElementById("btnBeginChat"),
    goalPill: document.getElementById("goalPill"),
    messages: document.getElementById("messages"),
    composer: document.getElementById("composer"),
    userInput: document.getElementById("userInput"),
    btnSend: document.getElementById("btnSend"),
    btnChangeGoal: document.getElementById("btnChangeGoal"),
  };
}

const state = {
  selectedGoalId: null,
  customGoalText: "",
  firstCoachMessageSent: false,
};

function showPanel(name) {
  const el = getElements();
  el.welcomePanel.hidden = name !== "welcome";
  el.goalPanel.hidden = name !== "goals";
  el.chatPanel.hidden = name !== "chat";
}

function appendMessage(role, htmlBody, includeDisclaimer) {
  const { messages } = getElements();
  const wrap = document.createElement("div");
  wrap.className = `msg ${role}`;
  const label = document.createElement("div");
  label.className = "label";
  label.textContent = role === "coach" ? "Coach" : "You";
  const body = document.createElement("div");
  body.innerHTML = htmlBody;
  wrap.appendChild(label);
  wrap.appendChild(body);
  if (includeDisclaimer && role === "coach") {
    const d = document.createElement("div");
    d.className = "disclaimer";
    d.textContent = DISCLAIMER;
    wrap.appendChild(d);
  }
  messages.appendChild(wrap);
  messages.scrollTop = messages.scrollHeight;
}

function buildCoachReply(userText, goalId, customText) {
  const trimmed = userText.trim();
  const parts = [];

  for (const { test, reply } of KEYWORD_REPLIES) {
    if (test.test(trimmed)) {
      parts.push(reply);
      break;
    }
  }

  if (parts.length === 0) {
    parts.push(
      `I hear you — thanks for sharing. For your **${goalLabel(goalId, customText)}** goal, consistency beats intensity. Pick **one** next step for the next 7 days (e.g. two strength sessions + daily walk) and we can refine from there.`
    );
  }

  if (goalId === "belly_fat" && !/\b(spot|belly|waist|core)\b/i.test(trimmed)) {
    parts.push(
      `**Reminder:** core work is great for **strength and posture**; visible change around the waist still tracks with overall habits and time.`
    );
  }

  if (goalId === "weight_loss" && !/\b(muscle|strength|lift)\b/i.test(trimmed)) {
    parts.push(
      `**Tip:** keep **some** strength training while losing weight — it helps preserve muscle and keeps metabolism healthier than cardio-only crash plans.`
    );
  }

  return parts.join("<br /><br />");
}

function goalLabel(goalId, customText) {
  if (goalId === "custom" && customText) return customText.trim().slice(0, 80);
  const g = GOALS.find((x) => x.id === goalId);
  return g ? g.label : "fitness";
}

function renderGoalGrid() {
  const { goalGrid } = getElements();
  goalGrid.innerHTML = "";
  GOALS.forEach((g) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "goal-option";
    btn.dataset.id = g.id;
    btn.innerHTML = `<span class="emoji">${g.emoji}</span>${escapeHtml(g.label)}`;
    btn.addEventListener("click", () => selectGoal(g.id));
    goalGrid.appendChild(btn);
  });
}

function selectGoal(id) {
  state.selectedGoalId = id;
  const { goalGrid, customGoalWrap, btnBeginChat } = getElements();
  goalGrid.querySelectorAll(".goal-option").forEach((b) => {
    b.classList.toggle("selected", b.dataset.id === id);
  });
  customGoalWrap.hidden = id !== "custom";
  btnBeginChat.disabled = id === "custom" && !getElements().customGoal.value.trim();
}

function getOpeningCoachHtml() {
  const { selectedGoalId, customGoalText } = state;
  let intro;
  if (selectedGoalId === "custom") {
    intro = GOAL_INTROS.custom(customGoalText || "your personal goal");
  } else {
    intro = GOAL_INTROS[selectedGoalId] || GOAL_INTROS.general;
  }
  return formatCoachMarkdown(intro);
}

function startChat() {
  const { customGoal, goalPill, messages } = getElements();
  state.customGoalText = customGoal.value.trim();
  if (state.selectedGoalId === "custom" && !state.customGoalText) return;

  messages.innerHTML = "";
  state.firstCoachMessageSent = false;

  goalPill.textContent = goalLabel(state.selectedGoalId, state.customGoalText);
  showPanel("chat");

  appendMessage("coach", getOpeningCoachHtml(), true);
  state.firstCoachMessageSent = true;
}

function onUserSubmit(e) {
  e.preventDefault();
  const { userInput } = getElements();
  const text = userInput.value.trim();
  if (!text) return;

  appendMessage("user", escapeHtml(text).replace(/\n/g, "<br />"), false);
  userInput.value = "";
  userInput.style.height = "auto";

  const reply = buildCoachReply(text, state.selectedGoalId, state.customGoalText);
  appendMessage("coach", reply, !state.firstCoachMessageSent);
  state.firstCoachMessageSent = true;
}

function init() {
  const el = getElements();
  renderGoalGrid();

  showPanel("welcome");

  el.btnStart.addEventListener("click", () => showPanel("goals"));
  el.btnBackWelcome.addEventListener("click", () => showPanel("welcome"));
  el.btnBeginChat.addEventListener("click", startChat);
  el.composer.addEventListener("submit", onUserSubmit);

  el.customGoal.addEventListener("input", () => {
    if (state.selectedGoalId === "custom") {
      el.btnBeginChat.disabled = !el.customGoal.value.trim();
    }
  });

  el.btnChangeGoal.addEventListener("click", () => {
    showPanel("goals");
  });

  el.userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      el.composer.requestSubmit();
    }
  });

  el.userInput.addEventListener("input", () => {
    el.userInput.style.height = "auto";
    el.userInput.style.height = `${Math.min(el.userInput.scrollHeight, 120)}px`;
  });
}

init();
