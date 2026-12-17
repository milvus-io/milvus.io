// Schedule against the rAF clock so 90/120/144 Hz screens also average 30 or
// 60 draws per second. A late frame never queues a burst of catch-up draws.
export class FieldPacing {
  reduced = false;
  retryAfter = 10;
  smoothWindows = 0;
  deadline = 0;
  previous = 0;
  frameCount = 0;
  spent = 0;
  budget = 0;
  interval = 0;

  reset() {
    this.deadline = this.previous = this.interval = 0;
    this.frameCount = this.spent = this.budget = this.smoothWindows = 0;
  }

  due(now, interacting) {
    const interval = 1000 / (interacting && !this.reduced ? 60 : 30);
    if (!this.interval || interval < this.interval || now >= this.deadline + interval) this.deadline = now;
    if (now < this.deadline - 1) return false;
    this.deadline += interval;
    if (this.interval) {
      this.spent += Math.min(now - this.previous, 3 * this.interval);
      this.budget += this.interval;
      if (++this.frameCount === 30) {
        // Allow transient stalls. Retry full detail after sustained smooth
        // playback, backing off if the device repeatedly misses the budget.
        if (!this.reduced && this.spent > this.budget * 1.3) {
          this.reduced = true;
        } else if (this.reduced) {
          this.smoothWindows = this.spent < this.budget * 1.1 ? this.smoothWindows + 1 : 0;
          if (this.smoothWindows >= this.retryAfter) {
            this.reduced = false;
            this.smoothWindows = 0;
            this.retryAfter = Math.min(120, this.retryAfter * 2);
          }
        }
        this.frameCount = this.spent = this.budget = 0;
      }
    }
    this.previous = now;
    this.interval = interval;
    return true;
  }
}
