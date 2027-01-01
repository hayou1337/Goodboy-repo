const VERSION = "1.0.3";
const TAG = 4937, LARGEST = 110;
const ICONS = ["SBIconImageView", "SBLiveIconImageView", "SBHClockApplicationIconImageView"];
const LIGHTS = ["_sdfElementView", "_keyFillHighlightSDFView", "_diffuseHighlightSDFView", "_darklightSDFView"];

let on = true;
const noRim = always("SBSwitcherGenieEffectView", "_setGlassHighlight:", 0);

function hideLights(zoom) {
  for (const name of LIGHTS) {
    try { zoom.call("setValue:forKeyPath:", true, name + ".hidden"); } catch (e) {}
  }
}

function clearOurMask(view) {
  try {
    const old = view.maskView();
    if (old && Number(old.tag()) === TAG) view.setMaskView_(null);
  } catch (e) {}
}

const newZoom = (self, orig) => {
  orig();
  if (on) hideLights(self);
};
hook("SBSwitcherGenieEffectView", "setChildContentView:", newZoom);
hook("SBSwitcherGenieEffectView", "setPortaledContentViews:", newZoom);

hook("SBIconImageView", "setIcon:location:animated:", (self, orig) => {
  orig();
  if (!on) clearOurMask(self);
});
hook("SBIconImageView", "iconImageInfoDidChange", (self, orig) => {
  orig();
  if (!on) clearOurMask(self);
});

function refresh() {
  noRim(on);
  if (on) {
    for (const zoom of views("SBSwitcherGenieEffectView")) hideLights(zoom);
  }
  for (const name of ICONS) {
    for (const view of views(name)) {
      const info = view.iconImageInfo ? view.iconImageInfo() : [0, 0];
      const [w, h] = info || [0, 0];
      if (!w || w !== h || w > LARGEST) continue;
      if (!on) clearOurMask(view);
    }
  }
}

onSwitch(value => {
  on = !!value;
  refresh();
});

after(1, () => {
  refresh();
  log("Icon Shapes No Glare", VERSION, "ready");
});
