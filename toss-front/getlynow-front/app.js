/* GETLYNOW on Toss Front. Every screen is drawn with the terminal's own page templates;
   the content is read live from the website, so posts written there appear here too. */
var SITE = "https://www.getlynow.com";
var LOGO = SITE + "/icons/icon-192.png";
var CATEGORIES = [
  { key: "works", title: "Works", subtitle: "작업물" },
  { key: "prompt", title: "Prompt", subtitle: "프롬프트" },
  { key: "feedback", title: "Feedback", subtitle: "피드백" },
  { key: "guide", title: "Guide", subtitle: "가이드" },
];
var data = { headline: "나만의 AI에 오신 걸 환영합니다", posts: [] };

function load() {
  return fetch(SITE + "/api/public", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { data = d; return true; })
    .catch(function () { return false; });
}

function postsOf(key) {
  return (data.posts || []).filter(function (p) { return p.category === key; });
}

function day(iso) {
  var d = new Date(iso);
  return isNaN(d) ? "" : d.getFullYear() + "." + (d.getMonth() + 1) + "." + d.getDate();
}

function clip(text, max) {
  var t = String(text || "").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

/* Wraps the headline into at most three short lines, the way the idle title is laid out. */
function titleLines(text) {
  var lines = [""];
  String(text).split(" ").forEach(function (w) {
    var last = lines.length - 1;
    var next = lines[last] ? lines[last] + " " + w : w;
    if (next.length <= 7 || !lines[last] || last === 2) lines[last] = next;
    else lines.push(w);
  });
  return lines;
}

function showIdle() {
  var lines = titleLines(data.headline || "나만의 AI에 오신 걸 환영합니다");
  var title = { text1: lines[0], text2: lines[1] || " " };
  if (lines[2]) title.text3 = lines[2];
  sdk.template.renderIdlePage({
    type: "twoButton",
    title: title,
    description: { text: "GETLYNOW", subText: "화면을 눌러 둘러보세요" },
    primaryButton: { text: "둘러보기", onClick: openMenu },
    secondaryButton: { text: "Works 보기", onClick: function () { openCategory(CATEGORIES[0]); } },
  });
}

function openMenu() {
  load().then(function () {
    sdk.template.renderSelectPage({
      title: "GETLYNOW",
      subtitle: "보고 싶은 메뉴를 골라 주세요",
      options: CATEGORIES.map(function (c) {
        return {
          title: c.title,
          subtitle: c.subtitle,
          description: postsOf(c.key).length + "개",
          iconUrl: LOGO,
          onClick: function () { openCategory(c); },
        };
      }),
      onBack: showIdle,
    });
  });
}

function openCategory(c) {
  load().then(function (ok) {
    var posts = postsOf(c.key);
    if (!posts.length) {
      sdk.template.renderResultPage({
        type: "text",
        title: c.title,
        text: ok ? "아직 등록된 글이 없어요" : "인터넷 연결을 확인해 주세요",
        timerMs: 5000,
        onTimeout: openMenu,
        buttons: [{ label: "메뉴로", onClick: openMenu }],
      });
      return;
    }
    sdk.template.renderSelectPage({
      title: c.title,
      subtitle: posts.length + "개의 글",
      options: posts.map(function (p) {
        return {
          title: clip(p.title, 40),
          subtitle: day(p.createdAt),
          description: clip(p.body, 60),
          iconUrl: p.image || LOGO,
          onClick: function () { openPost(c, p); },
        };
      }),
      onBack: openMenu,
    });
  });
}

function openPost(c, p) {
  var back = function () { openCategory(c); };
  sdk.template.renderResultPage({
    type: "text",
    title: clip(p.title, 40),
    text: clip(p.body, 140) || day(p.createdAt),
    description: "전체 내용은 getlynow.com 에서 볼 수 있어요",
    timerMs: 10000,
    onTimeout: back,
    buttons: [
      { label: "목록", onClick: back },
      { label: "처음으로", onClick: showIdle },
    ],
  });
}

showIdle();
load().then(function (ok) { if (ok) showIdle(); });
