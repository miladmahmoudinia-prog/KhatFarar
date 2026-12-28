// Evaluate in a Chromium test profile with NEON SHIFT open. Uses no external assets.
(async () => {
  const previous = localStorage.getItem('neon1');
  const original = save;
  const checks = [];
  function check(label, ok) {
    if (!ok) throw Error(label);
    checks.push(label);
  }
  try {
    save = newProfile();
    garage(3);
    const images = [...document.querySelectorAll('.parts img')];
    await Promise.all(images.map(img => img.decode()));
    check('all thumbnails', images.length === 5 && images.every((img,i) => img.src === partPhotos[stockKeys[i]] && img.naturalWidth > 0));
    check('insufficient funds', document.querySelector('#panel .main').disabled);
    save.cash = 50000;
    upgrade('motor');check('locked even with cash',save.motor===0&&save.cash===50000);
    save.open=9;
    for (const [i,k] of stockKeys.entries()) {
      const cash = save.cash;
      document.querySelectorAll('.parts button')[i].click();
      check(`select ${k}`, slot === i && save.cash === cash && save[k] === 0);
      let balance = cash;
      for (let n = 1; n <= 4; n++) {
        balance -= prices[k][n-1];
        document.querySelector('#panel .main').click();
        check(`${k} ${n}`, save[k] === n && save.cash === balance && JSON.parse(localStorage.neon1)[k] === n);
      }
      check(`cap ${k}`, document.querySelector('#panel .main').disabled);
    }
    return checks;
  } finally {
    save = original;
    if (previous === null) localStorage.removeItem('neon1');
    else localStorage.setItem('neon1', previous);
    menu();
  }
})();
