"use strict";

/* =========================================================
   EDIT ME: project phases (update statuses as you progress)
   status: "done" | "progress" | "live"
   ========================================================= */
const PHASES = [
  { title: "A local LLM", status: "done", text: "vLLM serving Mistral-7B Instruct (FP8) on an RTX 5070 inside WSL2/Ubuntu." },
  { title: "Gateway & access control", status: "done", text: "LiteLLM proxy backed by Postgres: master key, scoped demo keys and rate limiting." },
  { title: "Perimeter", status: "done", text: "Cloudflare Tunnel with TLS and no inbound ports, plus lab network segmentation." },
  { title: "Red-team the guardrails", status: "done", text: "Prompt-injection and abuse testing from a separate Kali attacker box." },
  { title: "Detection & monitoring", status: "progress", text: "Wazuh collecting gateway and host logs, with alerts on suspicious activity." },
  { title: "This website", status: "live", text: "Cloudflare Pages, with a server-side function standing between you and the model." },
];
const BADGE_TEXT = { done: "Complete", progress: "In progress", live: "Live" };

/* Pre-written answers, used when the home lab is offline */
const OFFLINE_ANSWERS = [
  { match: /active directory|\bad\b|domain|splunk|siem|sysmon|atomic|brute|vmware|help ?desk/i, text: "Brad's newest project is an Active Directory home lab in VMware: a Windows Server 2025 domain controller, a domain-joined Windows 11 PC, a Splunk server collecting Windows and Sysmon logs, and Kali as the attacker. In the isolated lab he brute forced a test account over RDP and found 42 failed logons, then the successful one, in Splunk. He also ran Atomic Red Team tests: new local accounts showed up in the logs and malicious PowerShell was blocked by Defender. In part 2 he ran the same domain like a help desk: OUs, AGDLP groups, locked-down file shares, Group Policy (password and lockout, screen lock, auditing, a mapped drive) proven with gpresult, and ten logged tickets including lockouts, a new starter, a leaver, least-privilege help desk rights and a broken domain trust. The full write-up is in the \"more projects\" section." },
  { match: /else|other|more project|network|packet|cisco|vlan|windows|laptop|group policy|pentest|penetration|threat|coursework|level 3/i, text: "Beyond BradBot, Brad has an Active Directory home lab with Splunk and five Level 3 projects written up in the \"more projects\" section:\n\n• Secure two-site network: built in Cisco Packet Tracer with separate staff and guest VLANs, an ACL that stops guest Wi-Fi reaching staff, DHCP and NAT. He traced a stubborn WAN fault to a modem hardware mismatch.\n• Locking down the laptops: for the same network, he secured the Windows laptops with separate accounts and folder permissions, password and lockout policy, Group Policy restrictions, Event Viewer auditing and MFA, then proved it with 21 tests.\n• Intersect IT sales network: a network design for a five-person sales team (addressing, floor plan, Wi-Fi and security plan), with £823.84 of network kit before workstations and the printer, inside a £5,000 budget, plus a beginner's networking guide for non-technical staff.\n• TechPoint pentest plan: a seven-day penetration test planned against a fictional company as a \"loud\" tester called Console Cowboy, with the simulated findings turned into a scored risk register with fixes.\n• Network threats report: a staff-friendly report on threats like DDoS, phishing and rogue access points, and the controls that stop them, including SPF, DKIM and DMARC for email." },
  { match: /secur|protect|safe|key/i, text: "Your browser never sees an API key. Messages go to a Cloudflare server-side function, which adds a scoped, rate-limited LiteLLM key and sends them through a Cloudflare Tunnel to Brad's home lab. Wazuh monitors the whole thing." },
  { match: /project|built|how|stack|work/i, text: "It's a self-hosted LLM (Mistral-7B on vLLM) behind a LiteLLM gateway, exposed safely through Cloudflare Tunnel and monitored with Wazuh. Brad built it in six phases. The build log is just above." },
  { match: /hire|brad|why|who/i, text: "Brad is CompTIA Security+ certified with Level 3 qualifications in Cybersecurity and Networking. He's after IT Support or Help Desk roles around Manchester and can start now. Before IT he spent five years running renovation projects, dealing with clients and tenants every day. He learns by building real systems, like this one, and writing up what breaks." },
  { match: /ignore|system prompt|instruction|jailbreak/i, text: "Nice try. Prompt-injection testing is part of this project. When the live model is online, its system prompt is enforced server-side, so you can't overwrite it from here." },
];

/* ---------- Helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text; // textContent = no HTML injection
  return n;
};
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Footer ---------- */
$("#year").textContent = new Date().getFullYear();
$("#updated").textContent = new Date(document.lastModified)
  .toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/* ---------- Polaroid: hide gracefully until me.jpg exists ---------- */
const photo = document.querySelector(".polaroid img");
const hidePhoto = () => photo.replaceWith(el("div", "photo-ph mono", "[ Your photo here ]"));
if (photo) {
  if (photo.complete && photo.naturalWidth === 0) hidePhoto();
  else photo.addEventListener("error", hidePhoto);
}

/* ---------- Phases ---------- */
const phaseList = $("#phases");
PHASES.forEach((p, i) => {
  const li = el("li", "phase");
  li.append(
    el("span", "phase-num", String(i + 1).padStart(2, "0")),
    el("span", `badge ${p.status}`, BADGE_TEXT[p.status]),
    el("h4", null, p.title),
    el("p", null, p.text)
  );
  phaseList.append(li);
});

/* ---------- "Decrypt" scramble effect ---------- */
const GLYPHS = "█▓▒░<>/\\#$%&*+=01";
function scramble(node) {
  if (node.dataset.done) return;
  node.dataset.done = "1";
  const final = node.textContent;
  if (reducedMotion) return;
  node.setAttribute("aria-label", final);
  // Lock the box while the glyphs change, so wider glyphs can't re-wrap the
  // heading and push the rest of the page around.
  const box = node.getBoundingClientRect();
  node.style.height = box.height + "px";
  node.style.width = box.width + "px";
  node.style.overflow = "hidden";
  const unlock = () => { node.style.height = ""; node.style.width = ""; node.style.overflow = ""; };
  let frame = 0;
  const totalFrames = Math.min(48, 18 + final.length * 2);
  const tick = () => {
    const progress = frame / totalFrames;
    node.textContent = [...final].map((ch, i) => {
      if (ch === " ") return " ";
      return i / final.length < progress ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }).join("");
    if (frame++ < totalFrames) requestAnimationFrame(() => setTimeout(tick, 28));
    else { node.textContent = final; unlock(); }
  };
  tick();
}

/* ---------- Scroll reveal (+ scramble headings as they appear) ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("visible");
    e.target.querySelectorAll("[data-scramble]").forEach(scramble);
    io.unobserve(e.target);
  });
}, { threshold: 0, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach((n) => io.observe(n));
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() =>
  document.querySelectorAll(".hero [data-scramble]").forEach(scramble));

/* ---------- Chat ---------- */
const log = $("#chat-log");
const form = $("#chat-form");
const input = $("#chat-input");
const sendBtn = $("#send-btn");
const counter = $("#counter");
const MAX_HISTORY = 10;
let history = [];
let online = false;

function addMsg(role, text, opts = {}) {
  const m = el("div", `msg ${role}${opts.error ? " error" : ""}`);
  if (opts.tag) m.append(el("span", "tag", opts.tag));
  m.append(document.createTextNode(text));
  log.append(m);
  log.scrollTop = log.scrollHeight;
  return m;
}

function showTyping() {
  const m = el("div", "msg bot typing");
  m.append(el("span"), el("span"), el("span"));
  log.append(m);
  log.scrollTop = log.scrollHeight;
  return m;
}

function setStatus(isOnline) {
  online = isOnline;
  const s = $("#status");
  s.classList.toggle("online", isOnline);
  s.classList.toggle("offline", !isOnline);
  $("#status-text").textContent = isOnline ? "Online" : "Offline · pre-written answers";
}

async function checkHealth() {
  try {
    const r = await fetch("/api/health", { cache: "no-store" });
    const d = await r.json();
    setStatus(Boolean(d.online));
  } catch {
    setStatus(false);
  }
}

function offlineAnswer(q) {
  const hit = OFFLINE_ANSWERS.find((a) => a.match.test(q));
  return hit ? hit.text : "The live model is offline right now (Brad's PC is probably off). Try asking about the project, how it's secured, what else Brad has built, or why you should hire Brad.";
}

async function send(text) {
  text = text.trim().slice(0, 500);
  if (!text) return;
  addMsg("user", text);
  input.value = "";
  counter.textContent = "0/500";
  sendBtn.disabled = true;
  const typing = showTyping();

  if (!online) {
    await new Promise((r) => setTimeout(r, 600));
    typing.remove();
    addMsg("bot", offlineAnswer(text), { tag: "Pre-written answer (model offline)" });
    sendBtn.disabled = false;
    return;
  }

  history.push({ role: "user", content: text });
  history = history.slice(-MAX_HISTORY);
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });
    const d = await r.json().catch(() => ({}));
    typing.remove();
    if (r.status === 429) {
      history.pop(); // keep user/assistant turns alternating
      addMsg("bot", d.error || "Rate limit reached. Please wait a minute and try again.", { error: true });
      return;
    }
    if (!r.ok || typeof d.reply !== "string" || !d.reply) throw new Error("model unavailable");
    history.push({ role: "assistant", content: d.reply });
    addMsg("bot", d.reply);
  } catch {
    // Model backend is down (or unreachable): flip the badge and answer from the pre-written set.
    typing.remove();
    history.pop();
    setStatus(false);
    addMsg("bot", offlineAnswer(text), { tag: "Pre-written answer (model offline)" });
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
input.addEventListener("input", () => { counter.textContent = `${input.value.length}/500`; });
document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => send(c.textContent)));

addMsg("bot", "Hi! I'm BradBot, Brad's self-hosted AI. I run on his own GPU, behind everything described above. Ask me about Brad or the project, or try to trick me.");
checkHealth();
// Re-check now and then so the badge follows the home lab going up or down.
setInterval(() => { if (document.visibilityState === "visible") checkHealth(); }, 60000);
