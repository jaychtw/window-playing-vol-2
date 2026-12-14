// Window Playing · Vol. II
// Times are seconds. Each channel drives an absolute local joint transform.
// Recompute every channel on each sample so seeking never accumulates drift.
export class Sequence {
  #steps
  #marks = [0]
  #time = 0
  #target = 0
  #speed = 1

  constructor(steps) {
    if (!Array.isArray(steps) || !steps.length) throw new TypeError('Expected steps')
    this.#steps = steps.map(({id, seconds}) => {
      if (typeof id !== 'string' || !id || !Number.isFinite(seconds) || seconds <= 0)
        throw new TypeError('Expected a named step with positive duration')
      const start = this.#marks.at(-1)
      const end = start + seconds
      if (!Number.isFinite(end) || end <= start) throw new RangeError('Invalid duration')
      this.#marks.push(end)
      return {id, start, end}
    })
    if (new Set(this.#steps.map(s => s.id)).size !== steps.length)
      throw new Error('Duplicate step')
  }

  get duration() { return this.#marks.at(-1) }
  get marks() { return [...this.#marks] }
  get time() { return this.#time }
  get direction() { return Math.sign(this.#target - this.#time) }
  get speed() { return this.#speed }
  set speed(value) {
    if (![0.25, 0.5, 1].includes(value)) throw new RangeError('Unsupported speed')
    this.#speed = value
  }

  sample() {
    const t = this.#time
    const values = this.#steps.map(({id, start, end}) => {
      const u = Math.min(1, Math.max(0, (t - start) / (end - start)))
      return [id, u * u * (3 - 2 * u)]
    })
    const active = this.#steps.find(({start, end}) =>
      this.direction < 0 ? start < t && t <= end : start <= t && t < end)
    return {
      time: t, direction: this.direction, boundary: this.#marks.indexOf(t),
      step: (active ?? this.#steps.at(-1)).id,
      channels: Object.fromEntries(values)
    }
  }

  seek(seconds) {
    if (!Number.isFinite(seconds)) throw new TypeError('Expected seconds')
    this.#time = Math.max(0, Math.min(this.duration, seconds))
    return this.pause()
  }

  pause() {
    this.#target = this.#time
    return this.sample()
  }

  play(direction = 1, single = false) {
    if (direction !== 1 && direction !== -1) throw new RangeError('Expected ±1')
    const forward = direction === 1
    const limit = forward ? this.duration : 0
    this.#target = single ? (forward
      ? this.#marks.find(t => t > this.time)
      : this.#marks.findLast(t => t < this.time)) ?? limit : limit
    return this.sample()
  }

  tick(elapsed) {
    if (!Number.isFinite(elapsed) || elapsed < 0) throw new RangeError('Invalid elapsed time')
    const distance = elapsed * this.speed
    this.#time = Math.abs(this.#target - this.time) <= distance
      ? this.#target : this.time + this.direction * distance
    return this.sample()
  }
}
