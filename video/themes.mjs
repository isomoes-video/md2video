import {blue, gold, indigoDark, limeDark, mintDark, sand, slate, slateDark, tomato} from '@radix-ui/colors';

// Theme code is local. Workspace data can only select an entry and override its accent.
export const themes = {
  classic: {
    guide: 'original navy slides',
    accent: '#38bdf8', codeStyle: 'github-dark',
    css: `
      #stage { background: radial-gradient(ellipse at top right, #172b4d, #0b1220 70%); --ink: #f8fafc; --muted: #a8b5cd; --panel: #162137; --track: #1e293b; }
      .scene { padding-top: 86px; }
      .rule { height: 7px; width: 100px; background: var(--accent); margin-bottom: 35px; }
      .hero { font-size: 88px; }
      .model, .counter, .attribution, .figure-caption { color: #94a3b8; }
      .body { margin-top: 28px; }
      .body blockquote { margin-top: 55px; }
      pre { color: #c4e4ff; }
      .figure-text { color: #dbe4f3; }`,
  },
  blueprint: {
    guide: 'technical walkthroughs, code and workflows · mint drafting grid',
    keywords: /编程|工程|架构|开发|源码|代码|部署|智能体|算法|教程|大模型|软件|\b(ai|llms?|api|agents?|rust|python|javascript|code|architecture|tutorial)\b/i,
    weights: {code: 5, steps: 2},
    accent: mintDark.mint9, codeStyle: 'github-dark', entry: {x: -36},
    css: `
      #stage {
        --ink: ${slateDark.slate12}; --muted: ${slateDark.slate11}; --panel: ${mintDark.mint2}; --track: ${mintDark.mint4};
        background: radial-gradient(#defaff18 1.5px, transparent 2px) 0 0 / 32px 32px, linear-gradient(110deg, #0b151b 45%, ${mintDark.mint3});
        --radius: 4px;
      }
      .rule { height: 14px; background: repeating-linear-gradient(115deg, var(--accent) 0 6px, transparent 6px 12px) 0 0 / 96px 100% no-repeat; }
      .rule::after { content: ""; position: absolute; left: 116px; right: 0; top: 6px; border-top: 2px solid var(--line); }
      .counter { font-family: monospace; color: var(--accent); }
      .art { transform: scaleY(.56) rotate(45deg); }
      .art i { inset: 14%; border: 4px solid var(--accent); background: repeating-linear-gradient(0deg, transparent 0 29px, var(--line) 29px 31px), var(--panel); }
      .art :first-child i { transform: translate(150px, 150px); opacity: .45; }
      .art :nth-child(2) i { transform: translate(75px, 75px); opacity: .75; }
      .art :last-child i { background: radial-gradient(var(--accent) 3px, transparent 4px) 0 0 / 30px 30px, var(--track); }`,
  },
  report: {
    guide: 'data, benchmarks and comparisons · indigo and lime',
    keywords: /数据|增长|统计|财报|指标|营收|成本|基准|趋势|走势|分析报告|\b(metrics?|growth|report|benchmark|revenue|analytics)\b/i,
    weights: {chart: 4, metric: 3, trend: 5, table: 2},
    accent: limeDark.lime9, codeStyle: 'atom-one-dark', entry: {scale: 0.93},
    css: `
      #stage {
        --ink: white; --muted: ${indigoDark.indigo12}; --panel: ${indigoDark.indigo3}; --track: ${indigoDark.indigo5};
        background: radial-gradient(ellipse at 100% 85%, ${indigoDark.indigo6}, transparent 70%), ${indigoDark.indigo2};
        --radius: 24px;
      }
      .rule { width: 18px; height: 18px; border-radius: 50%; background: var(--accent); box-shadow: 30px 0 0 var(--line), 60px 0 0 var(--line); }
      .counter { font-weight: bold; border-radius: 30px; padding: 5px 22px; background: var(--panel); }
      .art i { inset: 0; border: 55px solid var(--accent); border-radius: 50%; clip-path: polygon(0 0, 62% 0, 50% 50%, 100% 27%, 100% 100%, 0 100%); }
      .art :nth-child(2) i { inset: 14%; transform: rotate(70deg); opacity: .65; }
      .art :last-child i { inset: 28%; transform: rotate(140deg); opacity: .4; }
      .bars { gap: 24px; }
      .bar, .bar-track { border-radius: 20px; }`,
  },
  atlas: {
    guide: 'image-led explainers and diagrams · blue print frames on white',
    keywords: /图解|画册|摄影|插画|图集|相册|\b(atlas|gallery|photography)\b/i,
    weights: {image: 3},
    accent: blue.blue11, codeStyle: 'github', entry: {x: 28},
    css: `
      #stage {
        --ink: ${slate.slate12}; --muted: ${slate.slate11}; --panel: ${blue.blue2}; --track: ${blue.blue4}; --radius: 6px;
        background: linear-gradient(90deg, var(--accent) 24px, white 24px);
      }
      .rule { height: 3px; background: var(--track); }
      .rule::before { content: ""; display: block; width: 140px; height: 100%; background: var(--ink); }
      .art-frame { left: 130px; right: auto; }
      #stage[data-theme="atlas"] [data-layout="title"] header { margin-left: auto; }
      .art i { inset: 8%; border: 3px solid var(--ink); background: white; }
      .art :first-child i { transform: rotate(-14deg); background: var(--accent); }
      .art :nth-child(2) i { transform: rotate(-7deg); }
      .art :last-child i { box-shadow: inset 0 0 0 24px white; background:
        radial-gradient(circle at 68% 30%, var(--accent) 0 10%, transparent 10.3%),
        linear-gradient(45deg, var(--ink) 40%, transparent 40.2%),
        linear-gradient(-45deg, var(--accent) 38%, var(--track) 38.2%); }
      .figure { box-shadow: 0 0 0 2px var(--line), 0 16px 36px #182b4412; }
      .figure-caption { font-size: 26px; color: var(--ink); }
      #stage .scene[data-layout="image"]:has(.with-text) {
        display: grid; grid-template-columns: 1fr 1.8fr; grid-template-rows: 1fr 1fr; column-gap: 64px;
      }
      [data-layout="image"]:has(.with-text) :is(.body, .component, .image-layout) { display: contents; }
      [data-layout="image"]:has(.with-text) header { align-self: end; margin-bottom: 24px; }
      [data-layout="image"] .with-text .figure-col { grid-area: 1 / 2 / 3; align-self: center; }
      .figure-text { border: none; padding: 0; font-size: 30px; color: var(--muted); }`,
  },
  paper: {
    guide: 'stories, essays and general content · warm paper, serif headlines',
    keywords: /故事|随笔|回忆|访谈|人文|历史|传记|文学|哲学|科普|论文|\b(history|story|memoir|interview)\b/i,
    weights: {quote: 1, text: 1},
    accent: tomato.tomato11, codeStyle: 'github', entry: {y: 18},
    css: `
      #stage {
        --ink: ${sand.sand12}; --muted: ${sand.sand11}; --panel: ${gold.gold2}; --track: ${gold.gold5};
        --serif: "Source Han Serif CN", "Noto Serif CJK SC", SimSun, serif; --radius: 0px;
        background: ${gold.gold3};
      }
      h1, blockquote, .metric strong, .counter { font-family: var(--serif); }
      .rule { border-top: 3px solid; border-bottom: 1px solid; height: 12px; }
      .rule::before { content: ""; display: block; width: 120px; height: 12px; margin-top: -3px; background: var(--accent); }
      .art i { inset: 5%; border-radius: 50%; }
      .art :first-child i { background: var(--accent); }
      .art :nth-child(2) i { transform: translate(-15%, 18%); background: repeating-linear-gradient(0deg, var(--ink) 0 3px, transparent 3px 12px); }
      .art :last-child i { transform: translate(-8%, 9%); border: 2px solid var(--ink); }
      .bar, .bar-track { border-radius: 0; }
      .step b { font-family: var(--serif); }`,
  },
};

export function chooseTheme(slides) {
  let best = 'paper';
  let highest = 0;
  for (const [name, theme] of Object.entries(themes)) {
    if (!theme.weights) continue;
    let score = 0;
    for (const scene of slides) {
      if (theme.keywords.test(`${scene.title} ${scene.subtitle ?? ''}`)) score += scene.slide_number === 1 ? 6 : 2;
      for (const block of scene.blocks ?? [scene]) score += theme.weights[block.layout] ?? 0;
    }
    if (score > highest) {
      best = name;
      highest = score;
    }
  }
  return best;
}
