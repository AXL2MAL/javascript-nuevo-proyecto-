// A single clock drives the waveform, transport and discrete execution view.
export function createPlayer(duration, render) {
  let position = 0,
    running = false,
    speed = 1,
    frame,
    previous;
  function update() {
    render({ position, duration, running });
  }
  function tick(now) {
    if (previous !== undefined)
      position = Math.min(duration, position + (now - previous) * speed);
    previous = now;
    if (position === duration) running = false;
    update();
    if (running) frame = requestAnimationFrame(tick);
  }
  function pause() {
    running = false;
    previous = undefined;
    cancelAnimationFrame(frame);
    update();
  }
  return {
    play() {
      if (running) return;
      if (position === duration) position = 0;
      running = true;
      previous = undefined;
      frame = requestAnimationFrame(tick);
      update();
    },
    pause,
    seek(value) {
      position = Math.max(0, Math.min(duration, value));
      previous = undefined;
      update();
    },
    rate(value) {
      speed = value;
    },
    reset() {
      pause();
      position = 0;
      update();
    },
    refresh: update,
  };
}
