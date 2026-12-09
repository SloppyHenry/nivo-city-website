// Browser side of the account area. All requests go to the coordinator through /api/
// (same origin); the session cookie is HttpOnly, so this script never handles a token.
// Server names come from game servers: they are only ever set as text, never as HTML.

const API = "/api/konto/web";

interface Server {
  adresse: string;
  name: string;
  zuletzt: number;
  gesehen: number;
  online: boolean;
  loeschen: number;
}

interface Overview {
  name: string;
  erstellt: number;
  gesperrt: string | null;
  server: Server[];
}

type Texts = Record<string, string>;

async function call(path: string, body?: unknown): Promise<{ status: number; data: any }> {
  try {
    const r = await fetch(`${API}${path}`, {
      method: body === undefined ? "GET" : "POST",
      credentials: "same-origin",
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  } catch {
    return { status: 0, data: {} };
  }
}

export function start(root: HTMLElement) {
  const lang = root.dataset.lang === "de" ? "de" : "en";
  const texts: Texts = JSON.parse(root.dataset.texts ?? "{}");
  const t = (key: string, vars: Record<string, string> = {}) =>
    (texts[key] ?? key).replace(/\{(\w+)\}/g, (_, n: string) => vars[n] ?? "");
  const $ = <T extends Element>(sel: string) => root.querySelector<T>(sel)!;
  const date = (unix: number) =>
    new Date(unix * 1000).toLocaleString(lang === "de" ? "de-DE" : "en-GB", { dateStyle: "medium", timeStyle: "short" });

  const message = $<HTMLParagraphElement>(".konto-meldung");
  const loginForm = $<HTMLFormElement>(".konto-anmelden");
  const area = $<HTMLDivElement>(".konto-bereich");

  function say(text: string, error = false) {
    message.textContent = text;
    message.classList.toggle("fehler", error);
    message.hidden = !text;
  }

  function problem(status: number, data: any, fallback = "") {
    if (status === 0 || status >= 500) return t("offline");
    if (status === 429) return t("slow");
    return fallback || data.text || t("offline");
  }

  function showLogin() {
    area.hidden = true;
    loginForm.hidden = false;
  }

  function show(o: Overview) {
    loginForm.hidden = true;
    area.hidden = false;
    $(".konto-name").textContent = t("hello", { name: o.name });
    $(".konto-seit").textContent = t("since", { date: date(o.erstellt) });
    const banned = $<HTMLParagraphElement>(".konto-gesperrt");
    banned.textContent = o.gesperrt ?? "";
    banned.hidden = !o.gesperrt;
    $<HTMLInputElement>(".konto-passwort [name=name]").value = o.name;

    const list = $<HTMLUListElement>(".konto-server");
    list.replaceChildren(...o.server.map(serverItem));
    $<HTMLElement>(".konto-keine").hidden = o.server.length > 0;
  }

  function serverItem(s: Server): HTMLLIElement {
    const li = document.createElement("li");
    li.className = "karte-rand";
    const head = document.createElement("div");
    head.className = "konto-server-kopf";
    const name = document.createElement("strong");
    name.textContent = s.name || s.adresse;
    const state = document.createElement("span");
    state.className = s.online ? "punkt an" : "punkt";
    state.textContent = s.online ? t("online") : s.gesehen ? t("lastOnline", { date: date(s.gesehen) }) : t("neverSeen");
    head.append(name, state);
    const details = document.createElement("p");
    details.className = "leise mono";
    details.textContent = `${s.adresse} · ${t("lastPlayed", { date: date(s.zuletzt) })}`;
    li.append(head, details);
    if (s.loeschen) {
      const p = document.createElement("p");
      p.className = "hinweis";
      p.textContent = t("pending");
      li.append(p);
    } else {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "knopf";
      b.textContent = t("delete");
      b.addEventListener("click", async () => {
        if (!confirm(t("deleteConfirm", { name: s.name || s.adresse }))) return;
        b.disabled = true;
        const r = await call("/server/loeschen", { adresse: s.adresse });
        if (r.status === 200) show(r.data);
        else if (r.status === 401) showLogin();
        else say(problem(r.status, r.data), true);
        b.disabled = false;
      });
      li.append(b);
    }
    return li;
  }

  function busy(form: HTMLFormElement, on: boolean) {
    for (const b of form.querySelectorAll("button")) b.disabled = on;
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(loginForm);
    busy(loginForm, true);
    const r = await call("/anmelden", { name: f.get("name"), passwort: f.get("passwort") });
    busy(loginForm, false);
    if (r.status === 200) {
      loginForm.reset();
      say("");
      show(r.data);
    } else say(problem(r.status, r.data, r.status === 401 ? t("wrong") : ""), true);
  });

  $(".konto-abmelden").addEventListener("click", async () => {
    await call("/abmelden", {});
    say("");
    showLogin();
  });

  const pwForm = $<HTMLFormElement>(".konto-passwort");
  pwForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(pwForm);
    busy(pwForm, true);
    const r = await call("/passwort", { alt: f.get("alt"), neu: f.get("neu") });
    busy(pwForm, false);
    if (r.status === 200) {
      pwForm.reset();
      show(r.data);
      say(t("changed"));
    } else if (r.status === 401) showLogin();
    else say(problem(r.status, r.data, r.status === 403 ? t("oldWrong") : ""), true);
  });

  const delForm = $<HTMLFormElement>(".konto-loeschen");
  delForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!confirm(t("deleteAccountConfirm"))) return;
    const f = new FormData(delForm);
    busy(delForm, true);
    const r = await call("/loeschen", { passwort: f.get("passwort") });
    busy(delForm, false);
    if (r.status === 200) {
      delForm.reset();
      showLogin();
      say(t("deleted"));
    } else say(problem(r.status, r.data, r.status === 401 ? t("wrong") : ""), true);
  });

  call("/ich").then((r) => {
    if (r.status === 200) show(r.data);
    else {
      showLogin();
      if (r.status !== 401) say(problem(r.status, r.data), true);
    }
  });
}
