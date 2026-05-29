const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function toast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-on");
  window.clearTimeout(toast._t);
  toast._t = window.setTimeout(() => el.classList.remove("is-on"), 2100);
}

function initYear() {
  const y = $("#year");
  if (y) y.textContent = String(new Date().getFullYear());
}

function initNav() {
  const toggle = $(".nav__toggle");
  const links = $("[data-nav-links]");
  if (!toggle || !links) return;

  const setOpen = (isOpen) => {
    links.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => setOpen(!links.classList.contains("is-open")));

  // close on click
  links.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) setOpen(false);
  });

  // close on escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

function initReveal() {
  const els = $$(".reveal");
  if (!els.length) return;
  if (prefersReducedMotion()) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        const delay = Number(el.getAttribute("data-reveal-delay") || "0");
        window.setTimeout(() => el.classList.add("is-in"), delay);
        io.unobserve(el);
      }
    },
    { threshold: 0.18 }
  );
  els.forEach((el) => io.observe(el));
}

function initCounters() {
  const stats = $$("[data-count-to]");
  if (!stats.length) return;
  if (prefersReducedMotion()) {
    stats.forEach((el) => {
      const to = Number(el.getAttribute("data-count-to"));
      const decimals = Number(el.getAttribute("data-decimals") || "0");
      const suffix = el.getAttribute("data-suffix") || "";
      el.textContent = `${to.toFixed(decimals)}${suffix}`;
    });
    return;
  }

  const seen = new WeakSet();
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        if (seen.has(el)) continue;
        seen.add(el);
        animateCount(el);
        io.unobserve(el);
      }
    },
    { threshold: 0.6 }
  );

  stats.forEach((el) => io.observe(el));

  function animateCount(el) {
    const to = Number(el.getAttribute("data-count-to"));
    const decimals = Number(el.getAttribute("data-decimals") || "0");
    const suffix = el.getAttribute("data-suffix") || "";
    const from = 0;
    const ms = 980;
    const t0 = performance.now();

    const tick = (t) => {
      const p = clamp((t - t0) / ms, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = from + (to - from) * eased;
      el.textContent = `${val.toFixed(decimals)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

function initTypeStream() {
  const box = $("#typeStream");
  if (!box) return;
  if (prefersReducedMotion()) {
    box.innerHTML = [
      `<span class="mut">boot</span> <span class="k">AIKOR</span> <span class="v">OS</span> <span class="ok">ready</span>`,
      `<span class="mut">workflow</span> approvals → routing → actions`,
      `<span class="mut">insights</span> dashboards refreshed • KPIs stable`,
      `<span class="mut">assistants</span> guardrails on • audit trail enabled`,
    ].join("<br/>");
    return;
  }

  const lines = [
    `<span class="mut">boot</span> <span class="k">AIKOR</span> <span class="v">OS</span> <span class="ok">ready</span>`,
    `<span class="mut">connect</span> sources: <span class="k">SIS/ERP</span> • <span class="k">CRM</span> • <span class="k">Docs</span> • <span class="k">Email</span>`,
    `<span class="mut">workflow</span> trigger → approval → <span class="v">automation</span> → audit`,
    `<span class="mut">assistant</span> role=<span class="k">ops</span> • actions=<span class="ok">guarded</span> • citations=<span class="ok">on</span>`,
    `<span class="mut">analytics</span> KPIs=<span class="ok">live</span> • bottlenecks=<span class="k">detected</span> • outcomes=<span class="v">tracked</span>`,
    `<span class="mut">scale</span> multi‑dept rollout • permissions=<span class="ok">enforced</span> • uptime=<span class="ok">99.9%</span>`,
  ];

  let i = 0;
  let j = 0;
  let out = "";
  const speed = 16; // ms-ish

  function step() {
    const line = lines[i];
    const next = line.slice(0, j);
    box.innerHTML = out + next + `<span class="cursor">▍</span>`;
    j += 1;

    if (j <= line.length) {
      window.setTimeout(step, speed);
      return;
    }

    out += line + "<br/>";
    i += 1;
    j = 0;

    if (i < lines.length) {
      window.setTimeout(step, 250);
      return;
    }

    // loop with slight variance
    window.setTimeout(() => {
      out = "";
      i = 0;
      j = 0;
      step();
    }, 1500);
  }

  step();
}

function initSignalStream() {
  const stream = $("#signalStream");
  if (!stream) return;

  const base = [
    { tag: "workflow", cls: "streamTag--a", msg: "Approval routed → policy checks → action executed in connected system" },
    { tag: "assistant", cls: "streamTag--c", msg: "AI assistant resolved request • citations attached • audit trail recorded" },
    { tag: "analytics", cls: "streamTag--b", msg: "Operations KPIs refreshed • bottleneck detected • escalation triggered" },
    { tag: "school", cls: "streamTag--a", msg: "Student services queue triaged • follow-ups scheduled • staff notified" },
    { tag: "org", cls: "streamTag--b", msg: "Cross-team handoff automated • SLA risk reduced • outcomes tracked" },
  ];

  let tick = 0;
  const render = () => {
    const items = [];
    const now = Date.now();
    for (let k = 0; k < 4; k += 1) {
      const it = base[(tick + k) % base.length];
      const t = new Date(now - k * 17_000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      items.push(
        `<div class="streamItem">
          <div class="streamItem__left">
            <span class="streamTag ${it.cls}">${it.tag}</span>
            <div class="streamMsg">${it.msg}</div>
          </div>
          <div class="streamTime">${t}</div>
        </div>`
      );
    }
    stream.innerHTML = items.join("");
    tick = (tick + 1) % base.length;
  };

  render();
  if (!prefersReducedMotion()) window.setInterval(render, 2200);
}

function initTilt() {
  const cards = $$("[data-tilt]");
  if (!cards.length || prefersReducedMotion()) return;

  const strength = 10; // degrees
  const lift = 6; // px

  for (const el of cards) {
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (py - 0.5) * -strength;
      const ry = (px - 0.5) * strength;
      el.style.transform = `translateY(-${lift}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    const onLeave = () => {
      el.style.transform = "";
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
  }
}

function initForm() {
  const form = $(".form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    toast("Message captured — wire this to your backend when ready.");
    form.reset();
  });
}

function initGlowZones() {
  const zones = $$("[data-glow-zone]");
  if (!zones.length || prefersReducedMotion()) return;

  for (const el of zones) {
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * 100;
      const my = ((e.clientY - r.top) / r.height) * 100;
      el.style.setProperty("--mx", `${mx.toFixed(2)}%`);
      el.style.setProperty("--my", `${my.toFixed(2)}%`);
      el.classList.add("is-hot");
    };
    const onLeave = () => el.classList.remove("is-hot");
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
  }
}

function initOpsChart() {
  const canvas = $("#opsChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let raf = 0;

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, Math.floor(r.width));
    h = Math.max(1, Math.floor(r.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function series(n, phase, amp, bias) {
    const out = [];
    for (let i = 0; i < n; i += 1) {
      const x = i / (n - 1);
      const y = bias + Math.sin(x * Math.PI * 2.2 + phase) * amp + Math.sin(x * Math.PI * 6.2 + phase * 0.7) * (amp * 0.35);
      out.push(clamp(y, 0, 1));
    }
    return out;
  }

  function pathFrom(vals, padTop, padBot) {
    const n = vals.length;
    const left = 10;
    const right = w - 10;
    const top = padTop;
    const bot = h - padBot;
    const dx = (right - left) / (n - 1);
    const pts = vals.map((v, i) => ({
      x: left + dx * i,
      y: bot - v * (bot - top),
    }));
    return pts;
  }

  function draw(t) {
    const tt = (t || 0) * 0.001;
    ctx.clearRect(0, 0, w, h);

    // subtle grid
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i += 1) {
      const y = (h / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const req = series(28, tt * 0.7, 0.18, 0.70);
    const lat = series(28, 1.2 + tt * 0.55, 0.22, 0.52);
    const reqPts = pathFrom(req, 12, 24);
    const latPts = pathFrom(lat, 12, 24);

    // fill req
    const gradA = ctx.createLinearGradient(0, 0, w, 0);
    gradA.addColorStop(0, "rgba(124,92,255,0.45)");
    gradA.addColorStop(1, "rgba(124,92,255,0.10)");
    ctx.fillStyle = gradA;
    ctx.beginPath();
    ctx.moveTo(reqPts[0].x, h - 24);
    for (const p of reqPts) ctx.lineTo(p.x, p.y);
    ctx.lineTo(reqPts[reqPts.length - 1].x, h - 24);
    ctx.closePath();
    ctx.fill();

    // line req
    ctx.strokeStyle = "rgba(124,92,255,0.95)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(reqPts[0].x, reqPts[0].y);
    for (const p of reqPts.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.stroke();

    // line lat
    const gradB = ctx.createLinearGradient(0, 0, w, 0);
    gradB.addColorStop(0, "rgba(0,229,255,0.85)");
    gradB.addColorStop(1, "rgba(0,255,179,0.55)");
    ctx.strokeStyle = gradB;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(latPts[0].x, latPts[0].y);
    for (const p of latPts.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.stroke();

    // glow dots
    const dot = (p, color) => {
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };
    dot(reqPts[reqPts.length - 1], "rgba(124,92,255,0.95)");
    dot(latPts[latPts.length - 1], "rgba(0,229,255,0.92)");

    raf = requestAnimationFrame(draw);
  }

  const ro = new ResizeObserver(() => {
    resize();
  });
  ro.observe(canvas);
  resize();

  if (!prefersReducedMotion()) raf = requestAnimationFrame(draw);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!prefersReducedMotion()) raf = requestAnimationFrame(draw);
  });
}

function initAssistant() {
  const chat = $("#assistantChat");
  const form = $("#assistantForm");
  const input = $("#assistantInput");
  if (!chat || !form || !input) return;

  const quick = $$("[data-q]");
  const sendBtn = $(".assistant__send", form);
  const keyInput = $("#openaiKey");
  const saveKeyBtn = $("#saveKeyBtn");
  const clearKeyBtn = $("#clearKeyBtn");

  const OPENAI_MODEL = "gpt-4.1-mini";
  const OPENAI_API_URL = "https://api.openai.com/v1/responses";
  const LS_KEY = "aikor_openai_api_key";
  const LS_KEY_MASKED = "aikor_openai_api_key_masked";

  const nowTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const appendMsg = ({ role, meta, html }) => {
    const wrap = document.createElement("div");
    wrap.className = `msg ${role === "user" ? "msg--user" : "msg--ai"}`;

    const m = document.createElement("div");
    m.className = "msg__meta";
    m.textContent = meta;

    const b = document.createElement("div");
    b.className = "msg__bubble";
    b.innerHTML = html;

    wrap.appendChild(m);
    wrap.appendChild(b);
    chat.appendChild(wrap);
    chat.scrollTop = chat.scrollHeight;
    return wrap;
  };

  const appendTyping = () => {
    const el = appendMsg({
      role: "ai",
      meta: `AIKOR OS • typing • ${nowTime()}`,
      html: `<span class="typing" aria-hidden="true">
        <span class="typingDot"></span><span class="typingDot"></span><span class="typingDot"></span>
      </span>`,
    });
    return el;
  };

  const sanitize = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const systemPrompt = [
    "You are the AIKOR OS AI Assistant: an operational copilot for schools, businesses, and organizations.",
    "Focus on automation, analytics, workflows, and AI assistants.",
    "Always respond with pragmatic operational guidance: KPIs, risks, bottlenecks, and next actions.",
    "Keep responses concise, premium, and professional. Avoid fluff.",
    "When helpful, propose a small rollout plan and measurable success metrics.",
  ].join("\n");

  const getApiKey = () => window.localStorage.getItem(LS_KEY) || "";
  const setApiKey = (k) => {
    const key = String(k || "").trim();
    if (!key) return;
    window.localStorage.setItem(LS_KEY, key);
    const masked = `${key.slice(0, 3)}…${key.slice(-4)}`;
    window.localStorage.setItem(LS_KEY_MASKED, masked);
  };
  const clearApiKey = () => {
    window.localStorage.removeItem(LS_KEY);
    window.localStorage.removeItem(LS_KEY_MASKED);
  };
  const maskedKey = () => window.localStorage.getItem(LS_KEY_MASKED) || "";

  const extractResponseText = (data) => {
    if (!data) return "";
    if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
    // fallback parsing
    const out = Array.isArray(data.output) ? data.output : [];
    const parts = [];
    for (const item of out) {
      const content = Array.isArray(item?.content) ? item.content : [];
      for (const c of content) {
        if (c?.type === "output_text" && typeof c.text === "string") parts.push(c.text);
        if (c?.type === "text" && typeof c.text === "string") parts.push(c.text);
      }
    }
    return parts.join("\n").trim();
  };

  const fetchOpenAI = async (apiKey, messages) => {
    const ctrl = new AbortController();
    const t = window.setTimeout(() => ctrl.abort(), 25_000);
    try {
      const res = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          input: messages,
        }),
        signal: ctrl.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data?.error?.message ||
          `Request failed (${res.status}). Check your API key, model access, and network/CORS settings.`;
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      return data;
    } finally {
      window.clearTimeout(t);
    }
  };

  // conversation state for the API
  const history = [
    {
      role: "system",
      content: [{ type: "input_text", text: systemPrompt }],
    },
  ];

  let busy = false;

  const run = async (text) => {
    const trimmed = String(text || "").trim();
    if (!trimmed || busy) return;

    busy = true;
    if (sendBtn) sendBtn.disabled = true;

    appendMsg({ role: "user", meta: `You • ${nowTime()}`, html: sanitize(trimmed) });
    input.value = "";
    input.focus();

    const typingEl = appendTyping();
    const apiKey = getApiKey();
    if (!apiKey) {
      typingEl.remove();
      appendMsg({
        role: "ai",
        meta: `AIKOR OS • error • ${nowTime()}`,
        html: `Add your OpenAI API key above to enable real responses. (Prototype note: if your browser blocks direct API calls, use a simple backend proxy.)`,
      });
      toast("Missing OpenAI API key.");
      busy = false;
      if (sendBtn) sendBtn.disabled = false;
      return;
    }

    history.push({ role: "user", content: [{ type: "input_text", text: trimmed }] });
    // Keep the prompt window small for prototype performance
    const windowed = history.slice(-14);

    try {
      const data = await fetchOpenAI(apiKey, windowed);
      const textOut = extractResponseText(data) || "I couldn’t generate a response. Try rephrasing.";
      typingEl.remove();
      appendMsg({
        role: "ai",
        meta: `AIKOR OS • ${nowTime()}`,
        html: sanitize(textOut).replaceAll("\n", "<br/>"),
      });
      // Keep as input_text for future context (prototype)
      history.push({ role: "assistant", content: [{ type: "input_text", text: textOut }] });
    } catch (err) {
      typingEl.remove();
      appendMsg({
        role: "ai",
        meta: `AIKOR OS • error • ${nowTime()}`,
        html: sanitize(err?.message || "Something went wrong calling OpenAI."),
      });
      toast("OpenAI request failed.");
    }

    busy = false;
    if (sendBtn) sendBtn.disabled = false;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
  });

  for (const b of quick) {
    b.addEventListener("click", () => run(b.getAttribute("data-q")));
  }

  // Key management (local only; prototype convenience)
  const syncKeyUi = () => {
    if (!keyInput) return;
    const m = maskedKey();
    keyInput.value = "";
    keyInput.placeholder = m ? `saved: ${m}` : "sk-…";
  };

  if (saveKeyBtn && keyInput) {
    saveKeyBtn.addEventListener("click", () => {
      if (!keyInput.value.trim()) {
        toast("Paste your OpenAI API key first.");
        return;
      }
      setApiKey(keyInput.value);
      syncKeyUi();
      toast("API key saved locally.");
    });
  }
  if (clearKeyBtn) {
    clearKeyBtn.addEventListener("click", () => {
      clearApiKey();
      syncKeyUi();
      toast("API key cleared.");
    });
  }
  syncKeyUi();
}

function initParticles() {
  const canvas = $("#particleCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let raf = 0;
  let points = [];

  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, Math.floor(r.width));
    h = Math.max(1, Math.floor(r.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = makePoints();
  }

  function makePoints() {
    const count = Math.floor((w * h) / 18000);
    const out = [];
    for (let i = 0; i < count; i += 1) {
      out.push({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-0.16, 0.16),
        vy: rand(-0.08, 0.08),
        r: rand(0.8, 1.8),
        t: rand(0, 1),
        hue: rand(190, 270),
      });
    }
    return out;
  }

  function draw(t) {
    const tt = (t || 0) * 0.001;
    ctx.clearRect(0, 0, w, h);

    // subtle fade vignette
    const g = ctx.createRadialGradient(w * 0.5, h * 0.25, 0, w * 0.5, h * 0.25, Math.max(w, h) * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.35)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // points
    for (const p of points) {
      p.x += p.vx * (1 + Math.sin(tt + p.t) * 0.15);
      p.y += p.vy * (1 + Math.cos(tt + p.t) * 0.15);
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      if (p.y > h + 20) p.y = -20;

      ctx.beginPath();
      ctx.fillStyle = `hsla(${p.hue}, 95%, 65%, 0.65)`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // links
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j += 1) {
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > 120 * 120) continue;
        const alpha = 1 - d2 / (120 * 120);
        ctx.strokeStyle = `rgba(124,92,255,${alpha * 0.08})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    raf = requestAnimationFrame(draw);
  }

  const kick = () => {
    cancelAnimationFrame(raf);
    if (prefersReducedMotion()) return;
    raf = requestAnimationFrame(draw);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  kick();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else kick();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initNav();
  initReveal();
  initCounters();
  initTypeStream();
  initSignalStream();
  initTilt();
  initForm();
  initGlowZones();
  initOpsChart();
  initAssistant();
  initParticles();
});

