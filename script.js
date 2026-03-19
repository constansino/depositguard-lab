const presets = {
  kickoff: {
    name: "Kickoff Deposit",
    signal: "The client is ready in principle, but kickoff should wait until the upfront payment clears.",
    email:
      "Everything is lined up from my side to begin. Before I lock kickoff and start pre-work, I need the agreed deposit cleared so the project starts cleanly.",
    chat:
      "All set to kick this off. I just need the deposit through first so I can lock the slot from my side.",
    kickoff:
      "Kickoff and onboarding begin after the deposit clears, so the schedule, scope, and availability all stay aligned.",
    call:
      "I can start as soon as the deposit lands. That is the cleanest point to lock the timeline and move into actual delivery.",
  },
  hold: {
    name: "Calendar Hold",
    signal: "The client wants to reserve a slot, but you need payment before blocking time.",
    email:
      "Happy to hold the project window. To reserve that slot properly, I need the deposit in place rather than leaving the calendar blocked on a soft maybe.",
    chat:
      "I can hold the slot once the deposit is in. Until then I do not want to over-promise capacity.",
    kickoff:
      "Calendar protection happens after deposit, not before, so the schedule stays real for both sides.",
    call:
      "If you want that slot secured, the deposit is what turns it from a tentative date into a real booking.",
  },
  split: {
    name: "Split Payment Start",
    signal: "The engagement is structured in stages and you need the first payment before phase one begins.",
    email:
      "Since this is a staged engagement, the cleanest move is to settle the initial payment first and then start phase one with everything aligned around that first milestone.",
    chat:
      "Because this runs in stages, I start phase one once the first payment is settled.",
    kickoff:
      "Phase one starts after the initial payment clears, then later milestones follow the agreed structure.",
    call:
      "The first payment is what opens phase one from my side. After that, the rest of the schedule flows normally.",
  },
  crypto: {
    name: "Crypto Start Option",
    signal: "The client is global or speed matters, so you want to offer a crypto payment route before kickoff.",
    email:
      "If faster settlement helps, I can also take the start payment in crypto. The key point is simply that kickoff begins once the deposit is received.",
    chat:
      "If bank timing is the blocker, crypto works too. I can start once the deposit clears there as well.",
    kickoff:
      "Kickoff is triggered by cleared funds, whether that comes through bank transfer or crypto settlement.",
    call:
      "If speed is the issue, crypto is fine. I just still anchor the start date to payment landing first.",
  },
  restart: {
    name: "Paused Until Deposit",
    signal: "The thread drifted and now you need to restart the project only after the deposit is paid.",
    email:
      "Happy to reopen the project. To restart cleanly, I need the deposit settled first so I can reactivate planning, scheduling, and delivery time around it.",
    chat:
      "I can restart this once the deposit is handled. That keeps the relaunch clean from my side.",
    kickoff:
      "The project restarts after deposit rather than on message intent alone, so the timeline resets around something concrete.",
    call:
      "I am open to restarting it. I just want the deposit in first so the restart is real, not provisional.",
  },
};

const clientLabels = {
  founder: "founder",
  marketing: "marketing team",
  agency: "agency partner",
  operator: "operator",
};

const engagementLabels = {
  sprint: "one-off sprint",
  build: "project build",
  retainer: "monthly retainer",
  audit: "audit or strategy phase",
};

const channelLabels = {
  email: "email thread",
  slack: "Slack or chat thread",
  call: "live call",
  proposal: "proposal note",
};

const toneLines = {
  calm: "Keep the tone calm, organized, and easy to answer.",
  warm: "Keep the tone warm without making the start-work boundary fuzzy.",
  firm: "Keep the tone firm and operational.",
  direct: "Keep the tone direct and commercially clear.",
};

const firmnessLines = {
  1: "Use very soft push.",
  2: "Use light push with a low-friction next step.",
  3: "Use balanced push and define the payment gate clearly.",
  4: "Use firm push and name the start-work boundary directly.",
  5: "Use direct push and tie all scheduling to cleared funds.",
};

const emphasisMap = {
  slot: "calendar slot protection",
  onboarding: "the onboarding work that happens before kickoff",
  scope: "scope clarity before start",
  crypto: "the crypto payment option",
  timing: "the exact start timing",
};

const presetSelect = document.getElementById("preset");
const presetGrid = document.getElementById("presetGrid");
const form = document.getElementById("depositForm");
const depositPercentInput = document.getElementById("depositPercent");
const firmnessInput = document.getElementById("firmness");
const firmnessValue = document.getElementById("firmnessValue");
const sampleButton = document.getElementById("sampleButton");
const walletAddress = document.getElementById("walletAddress");
const copyWalletButton = document.getElementById("copyWalletButton");

const emailTitle = document.getElementById("emailTitle");
const chatTitle = document.getElementById("chatTitle");
const kickoffTitle = document.getElementById("kickoffTitle");
const emailText = document.getElementById("emailText");
const chatText = document.getElementById("chatText");
const kickoffText = document.getElementById("kickoffText");
const callText = document.getElementById("callText");
const ctaText = document.getElementById("ctaText");
const paymentText = document.getElementById("paymentText");

function selectedEmphasis() {
  return [...form.querySelectorAll('input[type="checkbox"]:checked')].map((input) => emphasisMap[input.value]);
}

function state() {
  return {
    presetKey: presetSelect.value,
    clientType: document.getElementById("clientType").value,
    engagementType: document.getElementById("engagementType").value,
    channel: document.getElementById("channel").value,
    tone: document.getElementById("tone").value,
    depositPercent: Number(depositPercentInput.value) || 0,
    firmness: Number(firmnessInput.value),
    emphasis: selectedEmphasis(),
    context: document.getElementById("context").value.trim(),
  };
}

function firmnessLabel(level) {
  if (level <= 2) return "Soft";
  if (level === 3) return "Balanced";
  if (level === 4) return "Firm";
  return "Direct";
}

function renderPresetCards(activeKey) {
  presetGrid.innerHTML = "";

  Object.entries(presets).forEach(([key, preset]) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `preset-card${activeKey === key ? " is-active" : ""}`;
    card.innerHTML = `
      <p class="eyebrow">Preset</p>
      <h3>${preset.name}</h3>
      <strong>${preset.signal}</strong>
    `;

    card.addEventListener("click", () => {
      presetSelect.value = key;
      update();
    });

    presetGrid.appendChild(card);
  });
}

function depositLine(percent) {
  return `Requested deposit: ${percent}% before start.`;
}

function emphasisLine(items) {
  if (!items.length) {
    return "Keep the message anchored to payment clearing before real work begins.";
  }

  return `Emphasize ${items.join(", ")}.`;
}

function contextLine(note) {
  if (!note) {
    return "Context: keep the message tighter than a contract clause, but clearer than a casual kickoff check-in.";
  }

  return `Context: ${note}.`;
}

function buildReply(base, data, mode) {
  const closeLine =
    mode === "kickoff"
      ? "Make kickoff conditional on cleared funds so planning time does not leak open."
      : "Close with one payment action that turns the start date into something real.";

  return [
    base,
    "",
    `Client: ${clientLabels[data.clientType]}. Engagement: ${engagementLabels[data.engagementType]}. Channel: ${channelLabels[data.channel]}.`,
    depositLine(data.depositPercent),
    toneLines[data.tone],
    firmnessLines[data.firmness],
    emphasisLine(data.emphasis),
    contextLine(data.context),
    closeLine,
  ].join("\n");
}

function buildOutput(data) {
  const preset = presets[data.presetKey];
  const email = buildReply(preset.email, data, "email");
  const chat = buildReply(preset.chat, data, "chat");
  const kickoff = buildReply(preset.kickoff, data, "kickoff");

  const call = [
    preset.call,
    depositLine(data.depositPercent),
    `Tone: ${toneLines[data.tone]}`,
    `Firmness: ${firmnessLabel(data.firmness)}.`,
    "End by tying the timeline to payment landing rather than verbal intent alone.",
  ].join("\n");

  const cta = [
    `Suggested close CTA for this ${clientLabels[data.clientType]} engagement:`,
    "",
    `Once the ${data.depositPercent}% deposit is through, I will lock the next step and schedule the ${engagementLabels[data.engagementType]} from there.`,
  ].join("\n");

  const payment = [
    "Preferred settlement: USDT or ETH to 0xB3e9568A9cbB624403743340358c85CCce130893",
    "",
    "Use this wallet for deposit-policy rewrites, kickoff SOP packs, or custom payment-term cleanup.",
  ].join("\n");

  return { preset, email, chat, kickoff, call, cta, payment };
}

function update() {
  const data = state();
  const result = buildOutput(data);

  firmnessValue.textContent = firmnessLabel(data.firmness);
  emailTitle.textContent = `${result.preset.name} email`;
  chatTitle.textContent = `${result.preset.name} chat`;
  kickoffTitle.textContent = `${result.preset.name} kickoff note`;
  emailText.textContent = result.email;
  chatText.textContent = result.chat;
  kickoffText.textContent = result.kickoff;
  callText.textContent = result.call;
  ctaText.textContent = result.cta;
  paymentText.textContent = result.payment;

  renderPresetCards(data.presetKey);
}

function fillPresetOptions() {
  Object.entries(presets).forEach(([key, preset]) => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = preset.name;
    presetSelect.appendChild(option);
  });
}

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function loadSample() {
  presetSelect.value = randomChoice(Object.keys(presets));
  document.getElementById("clientType").value = randomChoice(Object.keys(clientLabels));
  document.getElementById("engagementType").value = randomChoice(Object.keys(engagementLabels));
  document.getElementById("channel").value = randomChoice(Object.keys(channelLabels));
  document.getElementById("tone").value = randomChoice(Object.keys(toneLines));
  depositPercentInput.value = String(30 + Math.floor(Math.random() * 41));
  firmnessInput.value = String(1 + Math.floor(Math.random() * 5));
  document.getElementById("context").value = randomChoice([
    "The client wants to book next week, but has not paid the start invoice yet.",
    "They verbally approved the proposal and want the calendar held before paying.",
    "Bank transfer timing is slow, so you want to keep crypto as a valid start option.",
  ]);

  [...form.querySelectorAll('input[type="checkbox"]')].forEach((checkbox) => {
    checkbox.checked = Math.random() > 0.5;
  });

  update();
}

async function copyText(button, text) {
  const original = button.textContent;
  await navigator.clipboard.writeText(text);
  button.textContent = "Copied";
  setTimeout(() => {
    button.textContent = original;
  }, 1400);
}

fillPresetOptions();
presetSelect.value = "kickoff";

form.addEventListener("input", update);
form.addEventListener("change", update);
sampleButton.addEventListener("click", loadSample);

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);
    copyText(button, target.textContent);
  });
});

copyWalletButton.addEventListener("click", () => copyText(copyWalletButton, walletAddress.textContent));

update();
