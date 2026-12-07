import test from "node:test";
import assert from "node:assert/strict";
import { createBus, on, off, emit, once, clear, listenerCount } from "../utils/eventBus.js";

test("eventBus.createBus 用例1：创建一个空事件总线", () => {
  assert.deepEqual(Object.keys(createBus().listeners).length, 0);
});

test("eventBus.on 用例1：订阅事件，返回取消函数", () => {
  assert.deepEqual(typeof on(createBus(), 'x', () => {}), 'function');
});

test("eventBus.off 用例1：取消订阅", () => {
  assert.deepEqual((()=>{const b=createBus();const f=()=>{};on(b,'x',f);off(b,'x',f);return b.listeners.x.length;})(), 0);
});

test("eventBus.emit 用例1：触发事件，返回订阅者数量", () => {
  assert.deepEqual((()=>{const b=createBus();on(b,'x',()=>{});return emit(b,'x',1);})(), 1);
});

test("eventBus.once 用例1：只触发一次的订阅", () => {
  assert.deepEqual((()=>{const b=createBus();let n=0;once(b,'x',()=>{n++;});emit(b,'x');emit(b,'x');return n;})(), 1);
});

test("eventBus.clear 用例1：清空某类或全部监听", () => {
  assert.deepEqual((()=>{const b=createBus();on(b,'x',()=>{});clear(b);return Object.keys(b.listeners).length;})(), 0);
});

test("eventBus.listenerCount 用例1：某类监听者数量", () => {
  assert.deepEqual((()=>{const b=createBus();on(b,'x',()=>{});on(b,'x',()=>{});return listenerCount(b,'x');})(), 2);
});
