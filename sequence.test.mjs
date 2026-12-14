import assert from 'node:assert/strict'
import test from 'node:test'
import {Sequence} from './sequence.mjs'

const fixture = () => new Sequence([
  {id:'a', seconds:1}, {id:'b', seconds:2}, {id:'c', seconds:0.5}
])

test('long frames stop exactly at each requested joint boundary', () => {
  const player = fixture()
  for (const direction of [1,-1]) {
    for (const expected of direction > 0 ? [1,3,3.5,3.5] : [3,1,0,0]) {
      player.play(direction,true)
      assert.equal(player.tick(60).time, expected)
      assert.equal(player.direction,0)
    }
  }
})

test('scrub, change speed, pause and reverse midway', () => {
  const player = fixture()
  player.seek(2)
  player.speed = 0.25
  player.play(-1,true)
  assert.equal(player.tick(2).time,1.5)
  player.pause()
  assert.equal(player.tick(10).time,1.5)
  player.play()
  assert.deepEqual(player.tick(2).channels,{a:1,b:0.5,c:0})
  assert.equal(player.seek(3).direction,0)
  assert.equal(player.play(-1).step,'b')
  assert.equal(player.play().step,'c')
})

test('all poses match in both directions and after random access', () => {
  const player = fixture()
  player.play()
  const poses = Array.from({length:224},()=>player.tick(1/64).channels)
  player.play(-1)
  for (const pose of poses.reverse()) {
    assert.deepEqual(player.sample().channels,pose)
    assert.deepEqual(fixture().seek(player.time).channels,pose)
    player.tick(1/64)
  }
  assert.deepEqual(player.sample().channels,{a:0,b:0,c:0})
})
