// Contact form for paragliding.app. Sends submissions to the shared website-chat
// backend (https://cta.verdran.com/chat/send), the same endpoint the chat widget uses.
(function () {
  "use strict";

  var API = "https://cta.verdran.com/chat/send";
  var VISITOR_KEY = "site-chat-visitor"; // shared with the chat widget
  var TEXT_MAX = 2000;
  var EMAIL_RE = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[A-Za-z]{2,}$/;

  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = document.getElementById("contact-status");
  var submit = document.getElementById("contact-submit");
  var success = document.getElementById("contact-success");
  var again = document.getElementById("contact-again");
  var fields = {
    name: document.getElementById("contact-name"),
    email: document.getElementById("contact-email"),
    phone: document.getElementById("contact-phone"),
    message: document.getElementById("contact-message"),
    website: document.getElementById("contact-website")
  };
  var sending = false;

  function setStatus(text, kind) {
    if (!text) {
      status.hidden = true;
      status.textContent = "";
      return;
    }
    status.textContent = text;
    status.className = "contact-status " + (kind === "info" ? "contact-status-info" : "contact-status-error");
    status.hidden = false;
  }

  function randomId() {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
    var out = "";
    var buf = new Uint8Array(32);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(buf);
    } else {
      for (var i = 0; i < 32; i++) buf[i] = Math.floor(Math.random() * 256);
    }
    for (var j = 0; j < 32; j++) out += chars.charAt(buf[j] % 64);
    return out;
  }

  function visitorId() {
    var id = null;
    try { id = window.localStorage.getItem(VISITOR_KEY); } catch (e) {}
    if (!id || !/^[A-Za-z0-9_-]{16,64}$/.test(id)) {
      id = randomId();
      try { window.localStorage.setItem(VISITOR_KEY, id); } catch (e) {}
    }
    return id;
  }

  function validate() {
    var problems = [];
    var first = null;
    ["name", "email", "phone", "message"].forEach(function (k) { fields[k].removeAttribute("aria-invalid"); });
    if (!fields.name.value.trim()) { problems.push("your name"); fields.name.setAttribute("aria-invalid", "true"); first = first || fields.name; }
    var email = fields.email.value.trim();
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) { problems.push("a valid email address"); fields.email.setAttribute("aria-invalid", "true"); first = first || fields.email; }
    if (!fields.message.value.trim()) { problems.push("a message"); fields.message.setAttribute("aria-invalid", "true"); first = first || fields.message; }
    if (problems.length) {
      setStatus("Please enter " + problems.join(", ").replace(/, ([^,]*)$/, " and $1") + ".");
      if (first) first.focus();
      return false;
    }
    return true;
  }

  function buildText() {
    var lines = [
      "Contact form (" + window.location.pathname + ")",
      "Name: " + fields.name.value.trim(),
      "Email: " + fields.email.value.trim()
    ];
    var phone = fields.phone.value.trim();
    if (phone) lines.push("Phone: " + phone);
    lines.push("", fields.message.value.trim());
    return lines.join("\n");
  }

  function errorText(code, body) {
    if (code === 429 && body && body.error === "awaiting_reply") {
      return "You have several messages waiting for a reply. Please wait for our reply before sending more.";
    }
    if (code === 429) return "Too many messages in a short time. Please wait a moment and try again.";
    return "Sorry, your message could not be sent. Please try again, or use the chat button in the corner of the page.";
  }

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) return;
    setStatus("");
    if (fields.website && fields.website.value) { showSuccess(); return; } // honeypot
    if (!validate()) return;
    var text = buildText();
    if (text.length > TEXT_MAX) {
      setStatus("Your message is too long. Please shorten it and try again.");
      fields.message.focus();
      return;
    }
    var payload = {
      visitor_id: visitorId(),
      text: text,
      page: window.location.pathname,
      email: fields.email.value.trim()
    };
    sending = true;
    submit.disabled = true;
    submit.textContent = "Sending…";
    setStatus("Sending your message…", "info");
    fetch(API, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (b) { return { status: r.status, body: b }; });
    }).then(function (res) {
      if (res.status === 200 && res.body && res.body.ok) {
        setStatus("");
        form.reset();
        showSuccess();
      } else {
        setStatus(errorText(res.status, res.body));
      }
    }).catch(function () {
      setStatus(errorText(0, null));
    }).then(function () {
      sending = false;
      submit.disabled = false;
      submit.textContent = "Send message";
    });
  });

  if (again) {
    again.addEventListener("click", function () {
      success.hidden = true;
      form.hidden = false;
      fields.name.focus();
    });
  }
})();
