const VERSION = "1.0.0";
const CLASSES = ["SBFHomeGrabberView", "MTCHomeGrabberView"];

let on = true;

function parseHex(raw) {
  if (!raw || typeof raw !== "string") return { r: 1, g: 1, b: 1, a: 1 };
  let s = raw.trim().replace(/^#/, "");
  if (s.length === 3) s = s.split("").map(c => c + c).join("") + "FF";
  if (s.length === 6) s += "FF";
  if (s.length !== 8) return { r: 1, g: 1, b: 1, a: 1 };
  const n = parseInt(s, 16);
  if (Number.isNaN(n)) return { r: 1, g: 1, b: 1, a: 1 };
  return {
    r: ((n >> 24) & 255) / 255,
    g: ((n >> 16) & 255) / 255,
    b: ((n >> 8) & 255) / 255,
    a: (n & 255) / 255,
  };
}

function makeColor() {
  const hex = typeof pref === "function" ? pref("color") : "#FFFFFF";
  const { r, g, b, a } = parseHex(hex);
  const UIColor = cls("UIColor");
  return UIColor.colorWithRed_green_blue_alpha_(r, g, b, a);
}

function applyToView(view, color) {
  if (!view) return;
  try {
    if (view.setBackgroundColor_) view.setBackgroundColor_(color);
  } catch (e) {}
  try {
    if (view.setTintColor_) view.setTintColor_(color);
  } catch (e) {}
  try {
    const layer = view.layer ? view.layer() : null;
    if (layer && layer.setBackgroundColor_) layer.setBackgroundColor_(color.CGColor());
  } catch (e) {}
}

function refresh() {
  if (!on) return;
  const color = makeColor();
  for (const name of CLASSES) {
    for (const v of views(name)) {
      applyToView(v, color);
    }
  }
}

for (const name of CLASSES) {
  hook(name, "layoutSubviews", (self, orig) => {
    orig();
    if (on) applyToView(self, makeColor());
  });
}

onPrefs(refresh);
onSwitch(value => {
  on = !!value;
  refresh();
});

after(1, () => {
  refresh();
  log("HomeBar Color", VERSION, "ready");
});
