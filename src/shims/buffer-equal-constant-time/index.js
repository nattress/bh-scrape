'use strict';
// Drop-in replacement for buffer-equal-constant-time@1.0.1, which crashes on
// Node >= 25 (SlowBuffer was removed). Pulled in via jws -> jwa by google-auth-library.
var crypto = require('crypto');

function bufferEq(a, b) {
  if (!Buffer.isBuffer(a) || !Buffer.isBuffer(b)) return false;
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

bufferEq.install = function () {};
bufferEq.restore = function () {};

module.exports = bufferEq;
