// ==UserScript==
// @name         随机人设
// @author       九月
// @version      1.5.0
// @description  性格+性别+发色+瞳色（挑染/内发色/自由渐变）
// @license      MIT
// @sealVersion  1.6.2-dev
// @homepageURL  https://github.com/yishieran
// ==/UserScript==

let ext = seal.ext.find('randomCard');
if (!ext) {
    ext = seal.ext.new('randomCard', '九月', '1.5.0');
    seal.ext.register(ext);
}

// ========== 性格 ==========
var characters = [
    "傲娇","傲沉","病娇","高冷","郁娇","懒散","三无","无口","文静","率真",
    "暴躁","高傲","笨蛋","天然呆","天然黑","认真系","电波系","调皮","工口",
    "毒舌","元气","狂气","弱气","偏执","爱哭","迟钝","地雷系","自来熟","怕生",
    "滥情","孩子气","任性","胆小","欺软怕硬","八卦","耿直","少女心","单纯",
    "腹黑","可靠","白切黑","黑切白","温柔","玻璃心","老好人","小恶魔系",
    "清楚系","记仇","常识人","闷骚","恋爱脑","自卑","神经质","天使系",
    "高攻低防","妈妈感","阴沉","外冷内热","外热内冷"
];
var genders = ["男子", "女子"];

var opposites = [
    [["外冷内热"], ["外热内冷"]],
    [["白切黑"], ["黑切白"]],
    [["单纯"], ["腹黑", "白切黑", "黑切白", "天然黑", "小恶魔系"]],
    [["高冷", "怕生", "阴沉", "三无", "无口", "自卑"], ["自来熟", "元气", "八卦"]],
    [["懒散"], ["认真系", "元气"]],
    [["迟钝"], ["神经质", "玻璃心"]],
    [["老好人"], ["欺软怕硬", "记仇", "暴躁"]],
    [["天使系", "妈妈感"], ["欺软怕硬"]],
    [["胆小", "弱气", "自卑"], ["狂气", "高傲"]],
    [["常识人"], ["电波系", "狂气"]],
    [["率真", "耿直"], ["傲娇", "闷骚", "腹黑"]],
    [["孩子气"], ["妈妈感"]],
    [["文静"], ["暴躁", "调皮"]],
    [["笨蛋"], ["腹黑"]]
];

var conflicts = {};
opposites.forEach(function (pair) {
    pair[0].forEach(function (a) {
        pair[1].forEach(function (b) {
            (conflicts[a] = conflicts[a] || []).push(b);
            (conflicts[b] = conflicts[b] || []).push(a);
        });
    });
});

function getTwoChars() {
    var pool = characters.slice();
    var first = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    var bad = conflicts[first] || [];
    pool = pool.filter(function (c) { return bad.indexOf(c) < 0; });
    var second = pool[Math.floor(Math.random() * pool.length)];
    return first + "/" + second;
}

// ========== 颜色 ==========
var palette = [
    ["黑色",   [0, 359],   [0, 25],  [30, 42],  24, 8],
    ["白色",   [0, 359],   [0, 12],  [92, 100],  4, 1],
    ["银灰色", [0, 359],   [0, 15],  [55, 82],   4, 4],
    ["棕色",   [15, 35],   [40, 75], [30, 60],  16, 16],
    ["金色",   [38, 52],   [35, 75], [75, 100], 10, 10],
    ["黄色",   [52, 68],   [40, 75], [75, 100],  1, 3],
    ["橙色",   [18, 36],   [55, 85], [70, 95],   2, 5],
    ["红色",   [350, 10],  [55, 90], [55, 85],   6, 10],
    ["粉色",   [330, 355], [20, 50], [75, 100],  9, 4],
    ["紫红色", [305, 330], [40, 80], [55, 85],   2, 3],
    ["紫色",   [265, 300], [35, 75], [50, 90],   7, 11],
    ["蓝紫色", [235, 265], [35, 75], [55, 90],   3, 5],
    ["蓝色",   [195, 235], [35, 80], [55, 90],   8, 14],
    ["青色",   [165, 195], [35, 75], [60, 90],   2, 7],
    ["绿色",   [95, 150],  [30, 70], [40, 80],   3, 9],
    ["黄绿色", [70, 95],   [35, 70], [60, 90],   1, 2]
];

var SV_HIGH = 80;
var SPLIT_RATE    = 0.05;
var GRADIENT_RATE = 0.12;
var STREAK_RATE   = 0.10;
var INNER_RATE    = 0.08;
var SPLIT_CLASSIC = 0.3;
var HETERO_RATE   = 0.05;

function rand(lo, hi) {
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

function randHue(range) {
    var lo = range[0], hi = range[1];
    if (lo > hi) hi += 360;
    return rand(lo, hi) % 360;
}

function pickEntry(kind) {
    var w = kind === "eye" ? 5 : 4;
    var total = 0;
    palette.forEach(function (c) { total += c[w]; });
    var r = Math.random() * total;
    for (var i = 0; i < palette.length; i++) {
        r -= palette[i][w];
        if (r < 0) return palette[i];
    }
    return palette[palette.length - 1];
}

function makeColor(pick) {
    var h = randHue(pick[1]);
    var s = rand(pick[2][0], pick[2][1]);
    var v = rand(pick[3][0], pick[3][1]);
    if (s > SV_HIGH && v > SV_HIGH) {
        v = rand(pick[3][0], Math.max(pick[3][0], Math.min(pick[3][1], SV_HIGH)));
    }
    return { h: h, s: s, v: v, name: pick[0], neutral: pick[2][1] <= 25 };
}

function getColor(kind) {
    return makeColor(pickEntry(kind));
}

function colorByName(name) {
    for (var i = 0; i < palette.length; i++) {
        if (palette[i][0] === name) return makeColor(palette[i]);
    }
}

function diffName(a, b) {
    return a.name !== b.name;
}

function contrastable(a, b) {
    if (a.name === b.name) return false;
    if (a.neutral && b.neutral) return false;
    return a.neutral !== b.neutral || Math.abs(a.v - b.v) >= 30;
}

// ========== 渐变：完全自由 ==========
function gradientHair(a) {
    for (var i = 0; i < 30; i++) {
        var b = getColor("hair");
        if (diffName(a, b)) return { type: "渐变", a: a, b: b };
    }
    return { type: "渐变", a: a, b: colorByName("蓝色") };
}

// ========== 阴阳头 ==========
function splitHair(first) {
    var a, b;
    if (Math.random() < SPLIT_CLASSIC) {
        a = colorByName("黑色");
        b = colorByName("白色");
    } else {
        a = first;
        for (var i = 0; i < 30; i++) {
            var c = getColor("hair");
            if (contrastable(a, c)) { b = c; break; }
        }
        if (!b) { a = colorByName("黑色"); b = colorByName("白色"); }
    }
    if (Math.random() < 0.5) { var t = a; a = b; b = t; }
    return { type: "阴阳头", a: a, b: b };
}

// ========== 挑染：1~2 撮，同色 ==========
function makeStreak(base) {
    var s = getColor("hair");
    var tries = 0;
    while (!diffName(base, s) && tries++ < 30) s = getColor("hair");
    return { color: s, count: Math.random() < 0.5 ? 1 : 2 };
}

// ========== 内发色 ==========
function innerHair(base) {
    var inner = getColor("hair");
    var tries = 0;
    while (!diffName(base, inner) && tries++ < 30) inner = getColor("hair");
    return { type: "内发色", a: base, b: inner };
}

// ========== 发色总入口 ==========
function getHair(force) {
    var r = Math.random();
    var base = getColor("hair");

    if (force === "阴阳头" || (!force && r < SPLIT_RATE)) {
        return splitHair(base);
    }
    r -= SPLIT_RATE;

    var result;
    if (force === "渐变" || (!force && r < GRADIENT_RATE)) {
        result = gradientHair(base);
    } else if (force === "内发色" || (!force && r < GRADIENT_RATE + INNER_RATE)) {
        result = innerHair(base);
    } else if (force === "挑染" || (!force && r < GRADIENT_RATE + INNER_RATE + STREAK_RATE)) {
        var st = makeStreak(base);
        return { type: "单色", a: base, streak: st.color, streakCount: st.count };
    } else {
        result = { type: "单色", a: base };
    }

    if (Math.random() < STREAK_RATE) {
        var st2 = makeStreak(result.a);
        result.streak = st2.color;
        result.streakCount = st2.count;
    }
    return result;
}

function showColor(c) {
    return "HSV(" + c.h + "," + c.s + "," + c.v + ")";
}

function showHair(hair) {
    var a = hair.a, b = hair.b, s = "";
    if (hair.type === "渐变") {
        s = "发色：渐变 " + a.name + " " + showColor(a) + " →" + b.name + " " + showColor(b);
    } else if (hair.type === "阴阳头") {
        s = "发色：阴阳头 左" + a.name + " " + showColor(a) + " 右" + b.name + " " + showColor(b);
    } else if (hair.type === "内发色") {
        s = "发色：外" + a.name + " " + showColor(a) + " 内" + b.name + " " + showColor(b);
    } else {
        s = "发色：" + a.name + " " + showColor(a);
    }
    if (hair.streak) {
        s += "\n挑染： " + hair.streak.name + " " + showColor(hair.streak);
    }
    return s;
}

// ========== 异瞳 ==========
function heteroEyes() {
    var a = getColor("eye");
    var b = getColor("eye");
    var tries = 0;
    while (tries++ < 30) {
        if (diffName(a, b)) break;
        b = getColor("eye");
    }
    return { a: a, b: b };
}

// ========== 生成人设 ==========
function generateCharacter() {
    var gender = genders[Math.floor(Math.random() * genders.length)];
    var chars = getTwoChars();
    var hair = getHair();
    var eyes = Math.random() < HETERO_RATE ? heteroEyes() : { a: getColor("eye") };

    var eyeStr;
    if (eyes.b) {
        eyeStr = "异瞳 " + eyes.a.name + " " + showColor(eyes.a) +
                 "  " + eyes.b.name + " " + showColor(eyes.b);
    } else {
        eyeStr = eyes.a.name + " " + showColor(eyes.a);
    }

    var lines = [
        "一个" + chars + gender,
        showHair(hair),
        "瞳色：" + eyeStr
    ];
    return lines.join("\n");
}

// ========== 海豹指令注册 ==========
const cmd = seal.ext.newCmdItemInfo();
cmd.name = '设定';
cmd.help = '随机生成一个二次元人设（性别/性格/发色/瞳色）';
cmd.solve = (ctx, msg, cmdArgs) => {
    seal.replyToSender(ctx, msg, generateCharacter());
    return seal.ext.newCmdExecuteResult(true);
};
ext.cmdMap['设定'] = cmd;
