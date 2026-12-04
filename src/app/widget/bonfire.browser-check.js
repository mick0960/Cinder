// Start `npm run dev`, then run this with Playwright CLI's `run-code --filename`.
async (page) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await page.addInitScript(() => {
    const callbacks = [];
    const listeners = new Map();
    window.__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: "widget" } },
      transformCallback: (callback) => callbacks.push(callback) - 1,
      async invoke(command, args) {
        switch (command) {
          case "get_config":
            return { character: "bonfire" };
          case "get_runners":
            return [{ id: "test", frames: ["/assets/bonfire/1.png"] }];
          case "is_idle":
            return false;
          case "plugin:event|listen":
            listeners.set(args.event, callbacks[args.handler]);
            return args.handler;
          default:
            throw new Error(`Unexpected Tauri command: ${command}`);
        }
      },
    };
    window.checkCharacter = (payload) => listeners.get("character://changed")({ payload });
  });
  await page.goto("http://localhost:1420/");

  const image = page.locator(".widget > img");
  const check = async (frame, x) => {
    const { src, position } = await image.evaluate(async (img) => {
      await img.decode();
      return { src: new URL(img.src).pathname, position: img.getBoundingClientRect().x };
    });
    if (!src.endsWith(`/${frame}.png`) || position !== x) {
      throw new Error(`Expected frame ${frame} at x=${x}, got ${src} at x=${position}`);
    }
  };

  for (let frame = 1; frame <= 8; frame++) {
    await check(frame, frame === 7 ? -0.75 : 0);
    if (frame === 7) {
      await page.evaluate(() => window.checkCharacter("custom:test"));
      await check(1, 0);
      await page.evaluate(() => window.checkCharacter("bonfire"));
      await check(7, -0.75);
    }
    await page.clock.runFor(frame === 1 ? 400 : 800);
  }
  await check(1, 0);
  return "The 8-frame loop and custom runner positions passed.";
};
