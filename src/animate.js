// Анимация на requestAnimationFrame: вызывает draw(t) для t от 0 до 1.
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export function animate(duration, draw, done) {
  let start = null;
  let id = 0;

  function frame(timestamp) {
    if (start === null) {
      start = timestamp;
    }
    const progress = Math.min((timestamp - start) / duration, 1);
    draw(easeOutCubic(progress));
    if (progress < 1) {
      id = window.requestAnimationFrame(frame);
    } else if (done) {
      done();
    }
  }

  id = window.requestAnimationFrame(frame);
  return () => window.cancelAnimationFrame(id);
}
