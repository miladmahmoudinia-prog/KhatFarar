// Execute in a clean Chromium profile with the game page open.
(() => {
  const previous = localStorage.getItem("neon1");
  const checks = [];
  function check(label, ok) {
    if (!ok) throw Error(label);
    checks.push(label);
  }
  try {
    save = newProfile();
    stage = 0;
    menu();
    pick(1);
    check("stage lock", stage === 0);
    paint(1);upgrade('motor');check('no free upgrade',save.color===0&&save.motor===0);
    start();t=0;tick(.016);check('manual idle',v===0);
    save.tilt=true;sampleTilt(.3,true);check('tilt',wheel()>.7);
    lastMotion=-Infinity;check('sensor fallback',wheel()===0);save.tilt=false;
    start();keys.g=true;
    for (let i = 0; i < 250; i++) tick(0.016);
    check("acceleration", v > 20 && s > 10);
    keys.n = true;
    for (let i = 0; i < 25; i++) tick(0.016);
    check('nitro',boost<1&&v>27&&pressure>.6&&pressure<1);
    let startBoost = boost;
    keys = { b: true, r: true };
    for (let i = 0; i < 12; i++) tick(0.016);
    check("drift", boost > startBoost && slide > 0.5);
    pause();
    check("pause", state === "paused");
    resume();
    check("resume", state === "run" && !keys.b);
    for (let i = 0; i < stages.length; i++) {
      stage = i;
      start();
      t = 10;
      v = 50;
      s = stages[i][2] - 0.1;
      tick(0.016);
      check("finish " + (i + 1), state === "end" && save.open === i + 1);
    }
    const earned=save.cash;
    finish(true);check('no double pay',save.cash===earned);
    stage=0;start();t=15;contacts=1;finish(true);
    check('repeat with collision',save.cash-earned===240);
    garage();
    upgrade("motor");
    paint(1);paint(0);paint(1);
    check('owned paint',save.cash===earned+240-450-390);
    for(const k of ['gear','grip','brakes','tank']){upgrade(k);check(k,save[k]===1)}
    check(
      "persistence",
      JSON.parse(localStorage.neon1).motor === 1 &&
        JSON.parse(localStorage.neon1).color === 1,
    );
    stage = 1;
    start();
    t = stages[stage][3];
    tick(0.016);
    check("timeout", state === "end" && $("panel").textContent.includes("نشد"));
    stage = 2;
    start();
    t = 1;
    heat = 0.999;
    tick(0.016);
    check(
      "police loss",
      state === "end" && $("panel").textContent.includes("نشد"),
    );
    return checks;
  } finally {
    if (previous === null) localStorage.removeItem("neon1");
    else localStorage.neon1 = previous;
  }
})();
