import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { io } from "socket.io-client";
import { createDemo } from "../demo.js";

async function setup(t) {
  const server = createDemo().listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const clients = [];
  t.after(() => {
    clients.forEach(socket => socket.close());
    server.closeAllConnections();
    server.close();
  });
  function connect(token) {
    const socket = io(origin, { auth: { token }, reconnection: false, forceNew: true });
    clients.push(socket);
    return socket;
  }
  function request(account, path, text) {
    return fetch(origin + "/api/" + path, {
      method: text === undefined ? "GET" : "POST",
      headers: { "X-Demo-Account": account, "Content-Type": "application/json" },
      body: text === undefined ? undefined : JSON.stringify({ text }),
    });
  }
  const [alex, sam] = await Promise.all(["alex", "sam"].map(async name =>
    (await (await request(name, "auth/check")).json())._id));
  return { request, connect, alex, sam };
}

test("requires an account for HTTP and socket access", { timeout: 5000 }, async t => {
  const { request, connect } = await setup(t);
  assert.equal((await request("unknown", "messages/users")).status, 401);
  const [error] = await once(connect("unknown"), "connect_error");
  assert.equal(error.message, "Unauthorized");
});

test("rejects invalid sends without creating conversations", async t => {
  const { request, alex, sam } = await setup(t);
  for (const [id, text, status] of [
    [sam, "  ", 400], [sam, "a".repeat(5001), 400], [alex, "hi", 404],
    ["missing", "hi", 400], ["f".repeat(24), "hi", 404],
  ]) {
    assert.equal((await request("alex", "messages/send/" + id, text)).status, status);
  }
  assert.deepEqual(await (await request("alex", "messages/conversations")).json(), []);
});

test("delivers to both tabs, isolates history and keeps presence until the last tab closes",
  { timeout: 5000 }, async t => {
    const { request, connect, alex, sam } = await setup(t);
    const observer = connect("maya");
    await once(observer, "getOnlineUsers");
    const first = connect("sam");
    await once(first, "connect");
    const second = connect("sam");
    await once(second, "connect");
    const leaked = [];
    observer.on("newMessage", m => leaked.push(m));
    const delivered = [first, second].map(socket => once(socket, "newMessage"));
    const response = await request("alex", "messages/send/" + sam, " Hello ");
    assert.equal(response.status, 201);
    const message = await response.json();
    assert.equal(message.text, "Hello");
    assert.equal(message.senderId, alex);
    for (const event of delivered) assert.deepEqual(await event, [message]);
    assert.deepEqual(await (await request("sam", "messages/" + alex)).json(), [message]);
    assert.deepEqual(await (await request("maya", "messages/" + alex)).json(), []);
    first.close();
    const sender = connect("alex");
    const [online] = await once(sender, "getOnlineUsers");
    assert.ok(online.includes(sam));
    const offline = once(observer, "getOnlineUsers");
    second.close();
    assert.ok(!(await offline)[0].includes(sam));
    assert.deepEqual(leaked, []);
  });
