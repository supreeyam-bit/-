// แผงเนื้อหาของแต่ละด่าน — ใช้ทั้งในโหมด AR (แผ่นเลื่อนด้านล่าง) และโหมด 2 มิติ
// แท็บ = ภารกิจ + องค์ประกอบการเรียนรู้ตามแนวคอนสตรัคติวิสต์ 7 ด้าน
import { h, src, toast } from '../core/dom.js';
import { sfx, playNarration, stopNarration } from '../core/audio.js';
import { settings } from '../core/settings.js';
import { wordCard, mediaLink, timer, checklist, organizer, mindMap, stepReveal, flipCard, teacherGate } from './widgets.js';

const MAP_HL = { stage1: ['word', 'part', 'build'], stage2: ['extend', 'type'], stage3: ['part', 'new'] };

export function stagePanel(cfg, stageId, getScene) {
  const st = cfg.content.stages[stageId];
  const comps = Object.fromEntries(cfg.content.components.map((c) => [c.id, c]));
  const cleanups = [];
  const scene = () => getScene?.();

  const tabsDef = [
    { id: 'problem', icon: comps.problem.icon, label: `1 ${comps.problem.name}` },
    { id: 'mission', icon: '🎯', label: 'ภารกิจ' },
    ...['resource', 'tools', 'collab', 'creative', 'scaffold', 'coach'].map((id) => ({ id, icon: comps[id].icon, label: `${comps[id].no} ${comps[id].name}` })),
  ];
  const body = h('div.tab-body');
  const tabBtns = tabsDef.map((t) => h('button.tab', { type: 'button', role: 'tab', 'aria-selected': 'false', 'data-tab': t.id, onclick: () => select(t.id) },
    h('span.ico', t.icon), h('span', t.label)));
  function select(id) {
    sfx.tap();
    stopNarration();
    tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
    body.replaceChildren(RENDER[id]());
    body.closest('.sheet-body')?.scrollTo({ top: 0 });
  }

  // ---------- 1 สถานการณ์ปัญหา ----------
  function renderProblem() {
    const s = st.situation;
    const status = h('div.small.muted');
    const m = cfg.app.stages[stageId].media;
    const mp3 = cfg.mediaFor(m.narration);
    const img = cfg.mediaFor(m.situationImage);
    const vid = cfg.mediaFor(m.video);
    const anim = cfg.mediaFor(m.animation);
    const teacher = settings.get('teacher');
    return h('div.stack',
      h('div.box.yellow',
        h('h3', `🏠 ${s.title}`),
        h('p.muted', s.scene),
        h('p', s.narration),
        s.missionText ? h('div.box', h('h4', '📘 ภารกิจการเรียนรู้'), h('p', s.missionText)) : null,
        h('div.chips', ...st.skills.map((k) => skillChip(k))),
        h('button.btn.c-orange', { type: 'button', onclick: async () => {
          const how = await playNarration({ mp3: mp3?.src, text: s.narration, lang: cfg.app.sound.voiceLang, allowVoice: cfg.app.sound.useDeviceVoiceWhenNoMp3 });
          status.textContent = {
            mp3: '🔊 กำลังเล่นเสียงบรรยาย',
            voice: '🔊 ใช้เสียงอ่านภาษาไทยของเครื่อง (ชั่วคราว ระหว่างรอไฟล์เสียงบรรยาย MP3)',
            text: '📖 เครื่องนี้ไม่มีเสียงอ่านภาษาไทย — ให้ครูหรือเพื่อนอ่านข้อความด้านบนให้ฟัง (ไฟล์เสียงบรรยาย: รอเพิ่มไฟล์)',
            muted: '🔇 เสียงปิดอยู่ — แตะปุ่มลำโพงด้านบนเพื่อเปิดเสียง',
          }[how];
        } }, h('span.ico', '🔊'), 'ฟังเรื่องเล่า'),
        status,
        src(s.source)),
      img ? h('img', { src: img.src, alt: `บัตรสถานการณ์ปัญหา ${st.title}`, style: { borderRadius: '16px', width: '100%' } }) : null,
      img ? h('button.btn.small.c-purple', { type: 'button', onclick: (e) => {
        const sc = scene();
        if (!sc?.actions.toggleSituation) { toast('ฉาก 3 มิติยังไม่พร้อม'); return; }
        const on = sc.actions.toggleSituation(); sfx.tap();
        e.currentTarget.lastChild.textContent = on ? 'ซ่อนบัตรสถานการณ์ในฉาก AR' : 'แสดงบัตรสถานการณ์ในฉาก AR';
      } }, h('span.ico', '🃏'), h('span', 'ซ่อนบัตรสถานการณ์ในฉาก AR')) : null,
      anim ? h('img', { src: anim.src, alt: 'ภาพเคลื่อนไหวประกอบ', style: { borderRadius: '16px' } }) : null,
      vid ? h('video', { src: vid.src, controls: true, playsinline: true, preload: 'metadata', style: { width: '100%', borderRadius: '16px' } }) : null,
      teacher ? h('div.notice', 'สื่อของด่านนี้: ',
        [m.situationImage, m.narration, m.video, m.animation, m.model].map((id) => {
          const it = cfg.mediaById[id];
          return it ? h(`span.chip.${it.available ? 'ok' : 'wait'}`, `${it.available ? '✅' : '⏳ รอเพิ่มไฟล์'} ${it.type}`) : null;
        })) : null,
      st.thinkingQuestions ? h('div.box',
        h('h3', '💭 คำถามกระตุ้นการคิด'),
        stepReveal(st.thinkingQuestions, (q) => h('ul.qlist', h('li', q.text, src(q.source))), { button: 'คำถามต่อไป' })) : null,
    );
  }

  // ---------- ภารกิจ ----------
  function renderMission() {
    const ms = st.mission;
    const parts = [h('div.box', h('h3', `🎯 ${ms.title}`), h('ol.steps', ms.steps.map((x) => h('li', x))), src(ms.source))];
    if (stageId === 'stage1') parts.push(mission1());
    if (stageId === 'stage2') parts.push(mission2());
    if (stageId === 'stage3') parts.unshift(rules3()), parts.push(mission3());
    if (stageId !== 'stage2') parts.push(coinBoard(st.coins));
    return h('div.stack', parts);
  }

  /** เหรียญพิชิตภารกิจ: แตะเมื่อทีมทำภารกิจนั้นสำเร็จ → เหรียญเด้งขึ้นในฉาก AR */
  function giveCoin(coin, el) {
    sfx.success();
    scene()?.actions.showCoin?.(coin.file);
    el?.classList.add('got');
    toast(`ได้รับเหรียญ “${coin.label}”`);
  }
  function coinBoard(coins) {
    if (!coins?.length) return null;
    return h('div.box.yellow',
      h('h3', '🏅 เหรียญพิชิตภารกิจ'),
      h('p.small', 'แตะเหรียญเมื่อทีมทำภารกิจนั้นสำเร็จ เหรียญจะลอยขึ้นในฉาก AR — แล้วรับเหรียญจริงจากครู'),
      h('div.coins', coins.map((c) => {
        const b = h('button.coin', { type: 'button', title: c.label, onclick: () => giveCoin(c, b) },
          h('img', { src: c.file, alt: `เหรียญ ${c.label}` }), h('span', c.label));
        return b;
      })),
      src(st.coinsSource));
  }

  function mission1() {
    const d = st.arDemo;
    const t = timer(st.mission.timerMinutes || 5);
    cleanups.push(() => t.stop());
    const row = h('div.cardrow', d.example.map((w) => wordCard(cfg, w.word, w.kind, { question: true })));
    let shown = false;
    const btn = h('button.btn.c-blue', { type: 'button', onclick: () => {
      if (!shown) {
        if (!window.confirm('ทีมลองสร้างประโยคเองก่อนแล้วใช่ไหม? ตัวอย่างนี้มีเพียง 1 ประโยค')) return;
        shown = true; sfx.reveal();
        row.replaceChildren(...d.example.map((w) => { const c = wordCard(cfg, w.word, w.kind); c.classList.add('pop'); return c; }));
        scene()?.actions.showExample?.(() => sfx.card());
        btn.lastChild.textContent = 'ซ่อนตัวอย่าง';
      } else {
        shown = false; sfx.tap();
        row.replaceChildren(...d.example.map((w) => wordCard(cfg, w.word, w.kind, { question: true })));
        scene()?.actions.reset?.();
        btn.lastChild.textContent = 'ดูตัวอย่าง 1 ประโยค';
      }
    } }, h('span.ico', '👀'), h('span', 'ดูตัวอย่าง 1 ประโยค'));
    return h('div.stack',
      h('div.box.yellow', h('h3', '⏱️ จับเวลา'), t, h('p.small.muted', st.mission.timerNote)),
      h('div.box', h('h3', '🃏 ใคร → ทำอะไร → กับอะไร'), h('p.small', d.hint), row, h('p.small.muted', d.exampleNote), btn));
  }

  function mission2() {
    const d = st.arDemo;
    const row = h('div.cardrow', d.base.map((w) => wordCard(cfg, w.word, w.kind)));
    const play = h('button.btn.c-green', { type: 'button', onclick: () => {
      sfx.card();
      const base = d.base.map((w) => wordCard(cfg, w.word, w.kind));
      row.replaceChildren(...base);
      setTimeout(() => {
        const c = wordCard(cfg, d.insert.word, d.insert.kind); c.classList.add('pop');
        row.insertBefore(c, row.children[d.insert.at]); sfx.reveal();
      }, 500);
      scene()?.actions.playInsert?.();
    } }, h('span.ico', '▶️'), 'ดูตัวอย่างการเพิ่มการ์ด');
    const detail = h('div');
    const btns = st.missions.map((mi, i) => {
      const b = h('button.mission-btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        sfx.tap(); detail.replaceChildren(missionDetail(mi)); detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } },
      mi.coin ? h('img', { src: mi.coin, alt: `เหรียญ ${mi.title}`, style: { borderRadius: '50%' } }) : h('span', { style: { fontSize: '2.4rem' } }, '🔄'),
      h('span.n', `ภารกิจที่ ${i + 1}`), h('b', mi.title));
      return b;
    });
    return h('div.stack',
      h('div.box.green', h('h3', '✨ ตัวอย่าง: เพิ่มการ์ดทีละใบ'), h('p.small', d.hint), row, play),
      h('div.box', h('h3', '📋 เมนูภารกิจ 7 ประเภท'), h('p.small.muted', 'แตะภารกิจตามการ์ดภารกิจที่ทีมจั่วได้'), h('div.mission-grid', btns)),
      detail);
  }

  function missionDetail(mi) {
    const guide = () => {
      if (mi.change) {
        return h('div.stack',
          h('div.grid3', st.changeTypes.map((ct) => {
            const c = cfg.card(ct.card, 'mission-change');
            return h('div.box', c.file ? h('img', { src: c.file, alt: ct.card, style: { width: '90px', borderRadius: '10px' } }) : null,
              h('h4', ct.card), h('p.small', 'คำสังเกต: ', ct.words), h('span.ex', ct.example), src(ct.source));
          })),
          h('p', 'ตัวอย่าง: ', h('span.ex', mi.example)));
      }
      const deck = cfg.cardsOfKind(mi.deck).slice(0, 12);
      return h('div.stack',
        h('p.small', `การ์ด${cfg.kind(mi.deck).label}ที่มีในชุด (ตัวอย่าง):`),
        h('div.cardrow', deck.map((c) => wordCard(cfg, c.word, c.kind))),
        h('p', 'ตัวอย่างประโยค: ', h('span.ex', mi.example)));
    };
    return h('div.box.yellow.stack',
      h('h3', `🎯 ${mi.title}`),
      h('p', { style: { fontSize: '1.3rem' } }, '❓ ', mi.ask),
      h('p.small', '💭 ทีมลองคิดคำขยายด้วยตัวเองก่อน แล้วค่อยเปิดดูแนวทาง'),
      stepReveal([0], () => guide(), { first: 0, button: 'เปิดดูแนวทาง', confirm: 'ทีมลองคิดเองก่อนแล้วใช่ไหม?' }),
      mi.coin ? h('button.btn.c-yellow', { type: 'button', onclick: (e) => giveCoin({ file: mi.coin, label: mi.title }, e.currentTarget) },
        h('img', { src: mi.coin, alt: '', style: { width: '40px', height: '40px', borderRadius: '50%' } }), 'ทีมทำภารกิจนี้สำเร็จ → รับเหรียญ') : null,
      src(mi.source));
  }

  function rules3() {
    return h('div.box.purple', h('h3', '📜 กติกาด่านที่ 3'), h('ul.qlist', st.rules.map((r) => h('li', r))), src('ข้อกำหนด'));
  }

  function mission3() {
    const d = st.arDemo;
    const sentence = (row) => h('div.cardrow', row.map((w) => wordCard(cfg, w.word, w.kind)));
    const area = h('div.stack', ...d.old.map(sentence));
    const rebuild = h('button.btn.c-purple', { type: 'button', onclick: () => {
      sfx.card();
      area.style.opacity = '0.2';
      setTimeout(() => {
        area.replaceChildren(...d.new.map((r) => { const s = sentence(r); [...s.children].forEach((c) => c.classList.add('pop')); return s; }));
        area.style.opacity = '1'; sfx.reveal();
      }, 900);
      scene()?.actions.rebuild?.();
    } }, h('span.ico', '🔀'), 'ดูการรื้อและเรียงใหม่');
    const back = h('button.btn.small.c-ghost', { type: 'button', onclick: () => {
      sfx.tap(); area.replaceChildren(...d.old.map(sentence)); scene()?.actions.showOld?.();
    } }, '↺ ประโยคเดิม');
    const win = h('button.btn.big.c-yellow', { type: 'button', onclick: () => {
      if (!window.confirm('ทีมสร้างประโยคใหม่ที่ไม่ซ้ำเดิมได้สำเร็จแล้วใช่ไหม?')) return;
      celebrate(d.successText);
      scene()?.actions.celebrate?.();
    } }, h('span.ico', '⭐'), 'ทีมทำภารกิจสำเร็จ!');
    return h('div.stack',
      h('div.box', h('h3', '🔀 รื้อแล้วสร้างใหม่'), h('p.small', d.hint), area, h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, rebuild, back)),
      win);
  }

  // ---------- 2 แหล่งเรียนรู้ ----------
  function renderResource() {
    return h('div.stack',
      ...st.resources.map((id) => resourceBox(cfg.content.learningResources.find((r) => r.id === id))),
      h('a.btn.small.c-ghost', { href: '#/learn' }, '📚 ดูแหล่งเรียนรู้ทั้งหมด (L01–L07)'),
      mediaLink(cfg, cfg.app.documents.learningResource, 'เอกสารแหล่งเรียนรู้ (PDF)'));
  }

  // ---------- 3 เครื่องมือทางปัญญา ----------
  function renderTools() {
    const t1 = cfg.content.thinkingTools.find((t) => t.id === 'T01');
    return h('div.stack', organizer(t1), h('div.box', h('h3', '🗺️ แผนผังความคิด'), mindMap(MAP_HL[stageId])), checklist(st.checklist));
  }

  // ---------- 4 การแลกเปลี่ยนเรียนรู้ ----------
  function renderCollab() {
    const tk = cfg.content.teamTokens;
    return h('div.stack',
      h('div.box', h('h3', '🤝 คุยกันในทีม'), h('ul.qlist', st.collaboration.map((q) => h('li', q.text, src(q.source))))),
      h('div.box', h('h4', 'โทเคนแสดงความคิดเห็น'), h('p.small.muted', 'ชูโทเคนเมื่อเพื่อนเสนอประโยค แล้วบอกเหตุผล'),
        h('div.coins', tk.opinion.map((o, i) => h('div.coin', tk.opinionImages?.[i] ? h('img', { src: tk.opinionImages[i], alt: o }) : null, h('span', o))))),
      tk.round ? h('div.box', h('h4', 'โทเคนคะแนนรอบเมือง'), h('div', { style: { display: 'flex', gap: '12px', alignItems: 'center' } },
        h('img', { src: tk.round.file, alt: tk.round.label, style: { width: '84px' } }), h('p.small', tk.round.text)), src(tk.round.source)) : null,
      h('div.box', h('h4', 'การ์ดขอความช่วยเหลือของนักเรียน'), h('div.tokens',
        tk.help.map((x, i) => h(`span.token.t${i ? 0 : 2}`, `${x.th} · ${x.en}`)))), src(tk.source));
  }

  // ---------- 5 ศูนย์ส่งเสริมการคิดสร้างสรรค์ ----------
  function renderCreative() {
    return h('div.stack', cfg.content.creativeSkills.map((sk) => {
      const focus = st.skills.includes(sk.id);
      const item = st.creative[sk.id];
      return h(`div.box.skill-card${focus ? '.focus' : ''}`,
        h('span.ico', sk.icon),
        h('div', h('h4', `${sk.name} (${sk.en})`, focus ? h('span.focus-tag', 'เน้นในด่านนี้') : null),
          h('p.small.muted', sk.desc), item ? h('p', item.text) : null, src(item?.source)));
    }));
  }

  // ---------- 6 ฐานการช่วยเหลือ ----------
  function renderScaffold() {
    const cards = st.scaffolding.map((id) => cfg.content.scaffoldingCards.find((c) => c.id === id));
    const key = st.keyForMission;
    return h('div.stack',
      h('div.box', h('h3', '🪜 การ์ดตัวช่วยการคิด'), h('p.small.muted', 'แตะเพื่อเปิดทีละใบ เมื่อทีมต้องการตัวช่วย'),
        h('div.stack', cards.map((c) => flipCard(
          h('div', h('span.cid', c.id), h('span.type', c.type), h('div.en', c.en)),
          h('div', c.text, src(c.source)))))),
      h('div.box.yellow', h('h3', '📒 สมุดแนวทางการตอบภารกิจ KEY FOR MISSION'),
        h('p.small', 'เปิดทีละขั้น ลองคิดเองก่อนทุกครั้ง'),
        stepReveal(key.levels, (lv) => h('div.box', h('h4', lv.title), h('p', lv.text), src(lv.source)),
          { first: 0, button: 'เปิดคำใบ้ขั้นต่อไป', confirm: 'ทีมลองคิดเองก่อนแล้วใช่ไหม?' }),
        mediaLink(cfg, key.pdf)));
  }

  // ---------- 7 การโค้ช ----------
  function renderCoach() {
    const cards = st.coaching.map((id) => cfg.content.coachingCards.find((c) => c.id === id));
    return teacherGate(() => h('div.stack.teacher-only.box',
      h('h3', '🧑‍🏫 การ์ดโค้ชสำหรับครู'),
      h('p.small', 'เริ่มจาก “กระตุ้นความคิด” ถ้านักเรียนยังติด ค่อยใช้ “ชี้แนะแนวทาง” และ “ให้คำปรึกษา” — ไม่บอกคำตอบโดยตรง'),
      stepReveal(cards, (c) => h('div.box', h('h4', `${c.id} ${c.type} (${c.en})`), h('ul.qlist', c.questions.map((q) => h('li', q))), src(c.source)),
        { button: 'นักเรียนยังติด → ขั้นต่อไป' }),
      stageId === 'stage3' ? h('details.notice', h('summary', 'หมายเหตุสำหรับผู้วิจัย: การ์ดต้นฉบับด่านที่ 3'),
        h('p.small', cfg.content.originalStage3Cards.note),
        h('ul.small', cfg.content.originalStage3Cards.cards.map((c) => h('li', `${c.id}: ${c.text}`)))) : null));
  }

  const RENDER = { problem: renderProblem, mission: renderMission, resource: renderResource, tools: renderTools, collab: renderCollab, creative: renderCreative, scaffold: renderScaffold, coach: renderCoach };

  function skillChip(id) {
    const sk = cfg.content.creativeSkills.find((s) => s.id === id);
    return h('span.chip.skill', `${sk.icon} ${sk.name}`);
  }

  const el = h('div.stage-panel',
    h('div.stage-head',
      h('div.stage-badge', { style: { background: st.color } }, st.no),
      h('div', h('h2', st.title), h('div.topic', st.topic), h('div.chips', st.skills.map(skillChip)))),
    h('div.tabs', { role: 'tablist' }, tabBtns),
    body);
  select('problem');
  el.dispose = () => { stopNarration(); cleanups.forEach((f) => f()); };
  el.select = select;
  return el;
}

export function resourceBox(r) {
  if (!r) return null;
  return h('div.box',
    h('h3', `📚 ${r.id} ${r.title}`),
    r.blocks.map((b) => h('div', { style: { marginTop: '8px' } }, h('h4', b.h), h('p', b.p), b.ex ? h('span.ex', b.ex) : null)),
    r.tip ? h('p.small', { style: { marginTop: '10px' } }, '💡 ', r.tip) : null,
    src(r.source));
}

export function celebrate(text) {
  sfx.success();
  const wrap = h('div.celebrate', h('div.msg', '🏆 ', text, ' 🏆'));
  document.body.append(wrap);
  for (let i = 0; i < 18; i++) {
    const s = h('span.star-fx', '⭐');
    s.style.left = `${5 + Math.random() * 90}vw`; s.style.top = `${60 + Math.random() * 35}vh`; s.style.animationDelay = `${Math.random() * 0.6}s`;
    document.body.append(s);
    setTimeout(() => s.remove(), 2600);
  }
  setTimeout(() => wrap.remove(), 3200);
  toast(text);
}
