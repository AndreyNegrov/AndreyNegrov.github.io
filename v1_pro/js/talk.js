// Оценка ответа игрока по смыслу (через языковую модель или локально по ключевым словам) и общие утилиты реплик.

const Talk = {
  async judge(sc, beat, who, lang, text, got, history) {
    const facts = beat.facts || [];
    const bonus = beat.bonus || [];
    const forbid = [...(beat.forbid || []), ...(sc.forbid || [])];
    const local = () => Talk.localJudge(text, { facts, bonus, forbid, lang, got });
    if (!AI.enabled()) return local();
    try {
      const lastNpc = [...history].reverse().find((h) => h.who !== "Player");
      const p = PEOPLE[who] || PEOPLE.guest;
      const j = await AI.judge({
        npc: { name: p.name, persona: who === sc.npc && sc.persona ? sc.persona : `${p.name}, ${p.role}.` },
        lang, situation: sc.situation || "", said: lastNpc ? lastNpc.text : beat.say,
        facts: facts.filter((f) => !got.has(f.id)), done: [...got], bonus, forbid,
        history: history.slice(-8), weak: Words.weak(3), utterance: text
      });
      const ids = (a) => (Array.isArray(a) ? a.map(String) : []);
      const res = {
        ai: true,
        facts: ids(j.facts).filter((id) => facts.some((f) => f.id === id)),
        bonusHits: bonus.filter((b) => ids(j.bonus).includes(b.id)),
        leakHits: forbid.filter((f) => ids(j.leaks).includes(f.id)),
        repeat: !!j.repeat, gaveUp: !!j.gave_up,
        suspicion: clamp(Number(j.suspicion) || 0, 0, 20),
        reply: String(j.reply || "").trim(),
        tip: String(j.tip_ru || "").trim(),
        russian: isRussian(text)
      };
      // Точное совпадение ключевых слов засчитывается, даже если модель была строже.
      local().facts.forEach((id) => { if (!res.facts.includes(id)) res.facts.push(id); });
      if (res.russian) res.facts = [];
      return res;
    } catch (e) {
      console.warn("AI judge failed", e);
      return local();
    }
  },

  localJudge(text, { facts, bonus, forbid, got }) {
    if (isRussian(text)) return { russian: true, facts: [], bonusHits: [], leakHits: [] };
    const t = norm(text);
    const hits = facts.filter((f) => !got.has(f.id) && matchFact(text, f)).map((f) => f.id);
    const repeat = !hits.length && (/\b(repeat|again|pardon|slowly|slower|didnt understand|dont understand|didnt get|what did you say|say that again)\b/.test(t) || /^(sorry|what|huh|excuse me)$/.test(t));
    return {
      ai: false, repeat, russian: false,
      gaveUp: /\b(dont know|do not know|not sure|no idea|cant remember|dont remember|forgot|i forget)\b/.test(t),
      facts: hits,
      bonusHits: bonus.filter((b) => matchFact(text, b)),
      leakHits: forbid.filter((f) => matchFact(text, f)),
      suspicion: 0, reply: "", tip: ""
    };
  }
};

function resolveBeat(b) {
  const beat = { ...b, say: val(b.say, state), facts: val(b.facts, state), hint: val(b.hint, state) };
  if (typeof b.bonus === "function") beat.bonus = b.bonus(state) || [];
  if (typeof b.forbid === "function") beat.forbid = b.forbid(state) || [];
  return beat;
}

function raceDead(tok, promise) {
  if (tok.dead) return Promise.resolve(null);
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (done) return; done = true; clearInterval(id); resolve(v); };
    promise.then(finish, () => finish(null));
    const id = setInterval(() => { if (tok.dead) finish(null); }, 120);
  });
}
