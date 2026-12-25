// tests are adapted from https://github.com/TooTallNate/node-plist

import assert from 'node:assert';
import path from 'node:path';
import { describe, it, vi } from 'vitest';
import * as bplist from '../bplistParser.js';

const dirname = import.meta.dirname;

describe('bplist-parser', function () {
  it('iTunes Small', async function () {
    const file = path.join(dirname, "iTunes-small.bplist");
    const startTime1 = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime1.getTime()) + 'ms');
    assert.equal(dict['Application Version'], "9.0.3");
    assert.equal(dict['Library Persistent ID'], "6F81D37F95101437");
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('sample1', async function () {
    const file = path.join(dirname, "sample1.bplist");
    const startTime = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime.getTime()) + 'ms');

    assert.equal(dict['CFBundleIdentifier'], 'com.apple.dictionary.MySample');
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('sample2', async function () {
    const file = path.join(dirname, "sample2.bplist");
    const startTime = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime.getTime()) + 'ms');

    assert.equal(dict['PopupMenu'][2]['Key'], "\n        #import <Cocoa/Cocoa.h>\n\n#import <MacRuby/MacRuby.h>\n\nint main(int argc, char *argv[])\n{\n  return macruby_main(\"rb_main.rb\", argc, argv);\n}\n");
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('airplay', async function () {
    const file = path.join(dirname, "airplay.bplist");
    const startTime = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime.getTime()) + 'ms');

    assert.equal(dict['duration'], 5555.0495000000001);
    assert.equal(dict['position'], 4.6269989039999997);
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('utf16', async function () {
    const file = path.join(dirname, "utf16.bplist");
    const startTime = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime.getTime()) + 'ms');

    assert.equal(dict['CFBundleName'], 'sellStuff');
    assert.equal(dict['CFBundleShortVersionString'], '2.6.1');
    assert.equal(dict['NSHumanReadableCopyright'], '©2008-2012, sellStuff, Inc.');
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('utf16chinese', async function () {
    const file = path.join(dirname, "utf16_chinese.plist");
    const startTime = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime.getTime()) + 'ms');

    assert.equal(dict['CFBundleName'], '天翼阅读');
    assert.equal(dict['CFBundleDisplayName'], '天翼阅读');
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('uid', async function () {
    const file = path.join(dirname, "uid.bplist");
    const startTime = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime.getTime()) + 'ms');

    assert.deepEqual(dict['$objects'][1]['NS.keys'], [{UID:2}, {UID:3}, {UID:4}]);
    assert.deepEqual(dict['$objects'][1]['NS.objects'], [{UID: 5}, {UID:6}, {UID:7}]);
    assert.deepEqual(dict['$top']['root'], {UID:1});
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('int64', async function () {
    const file = path.join(dirname, "int64.bplist");
    const startTime = new Date();

    const [dict] = await bplist.parseFile(file);
    const endTime = new Date();
    console.log('Parsed "' + file + '" in ' + (endTime.getTime() - startTime.getTime()) + 'ms');

    assert.equal(dict['zero'], '0');
    assert.equal(dict['int32item'], '1234567890');
    assert.equal(dict['int32itemsigned'], '-1234567890');
    assert.equal(dict['int64item'], '12345678901234567890');
    assert.deepEqual(dict, bplist.parseFileSync(file)[0]);
  });

  it('unsigned integer widths', function () {
    const cases = [
      { value: 0n, bytes: 1, expected: 0 },
      { value: 255n, bytes: 1, expected: 255 },
      { value: 256n, bytes: 2, expected: 256 },
      { value: 65535n, bytes: 2, expected: 65535 },
      { value: 65536n, bytes: 4, expected: 65536 },
      { value: 2147483647n, bytes: 4, expected: 2147483647 },
      { value: 2147483648n, bytes: 4, expected: 2147483648 },
      { value: 4294967295n, bytes: 4, expected: 4294967295 },
      { value: 4294967296n, bytes: 8, expected: 4294967296 },
      { value: 9007199254740991n, bytes: 8, expected: Number.MAX_SAFE_INTEGER },
      { value: 9223372036854775807n, bytes: 8, expected: 9223372036854775807n },
      { value: 9223372036854775808n, bytes: 16, expected: 9223372036854775808n },
      { value: 18446744073709551615n, bytes: 16, expected: 18446744073709551615n }
    ];

    const [values] = bplist.parseBuffer(makeIntegerArray(cases));
    assert.deepStrictEqual(values, cases.map(({expected}) => expected));
  });

  it('signed 64-bit integers', function () {
    const cases = [
      { value: -1n, bytes: 8, expected: -1 },
      { value: -2147483648n, bytes: 8, expected: -2147483648 },
      { value: -2147483649n, bytes: 8, expected: -2147483649 },
      { value: -9007199254740991n, bytes: 8, expected: Number.MIN_SAFE_INTEGER },
      { value: -9223372036854775808n, bytes: 8, expected: -9223372036854775808n }
    ];

    const [values] = bplist.parseBuffer(makeIntegerArray(cases));
    assert.deepStrictEqual(values, cases.map(({expected}) => expected));
  });

  it('signed 128-bit integers', function () {
    // Python's plistlib reads 16-byte integers as signed. CoreFoundation (CF
    // CFBinaryPList.c) keeps only the low 64 bits and reads them as unsigned,
    // so it cannot represent these values; we follow plistlib.
    const cases = [
      { value: -1n, bytes: 16, expected: -1 },
      { value: -5n, bytes: 16, expected: -5 },
      { value: -9223372036854775809n, bytes: 16, expected: -9223372036854775809n },
      { value: -(1n << 127n), bytes: 16, expected: -(1n << 127n) },
      { value: (1n << 127n) - 1n, bytes: 16, expected: (1n << 127n) - 1n }
    ];

    const [values] = bplist.parseBuffer(makeIntegerArray(cases));
    assert.deepStrictEqual(values, cases.map(({expected}) => expected));
  });

  it('keeps a "__proto__" dictionary key as an own property', function () {
    // plistlib.dumps({"__proto__": {"isAdmin": True}, "name": "x"}, fmt=plistlib.FMT_BINARY)
    const buf = Buffer.from(
      'YnBsaXN0MDDSAQIDBllfX3Byb3RvX19UbmFtZdEEBVdpc0FkbWluCVF4CA0XHB8nKAAAAAAAAAEBAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAq',
      'base64'
    );
    const [dict] = bplist.parseBuffer(buf);
    assert.deepStrictEqual(Object.keys(dict), ['__proto__', 'name']);
    assert.equal(Object.getPrototypeOf(dict), Object.prototype);
    assert.equal(dict.isAdmin, undefined);
    assert.deepStrictEqual(Object.getOwnPropertyDescriptor(dict, '__proto__'), {
      value: { isAdmin: true },
      enumerable: true,
      writable: true,
      configurable: true
    });
    assert.equal(dict.name, 'x');
  });

  it('defaults maxObjectCount to 1,000,000', function () {
    assert.strictEqual(bplist.maxObjectCount, 1000000);

    // more objects than the old default of 32768
    const plist = makePlistWithObjectOffsets(Buffer.from([0x10, 7]), new Array(40000).fill(0), [1]);
    assert.deepStrictEqual(bplist.parseBuffer(plist)[0], [7]);

    bplist.setMaxObjectCount(40000);
    try {
      assert.throws(() => bplist.parseBuffer(plist), /maxObjectCount exceeded/);
    } finally {
      bplist.setMaxObjectCount(1000000);
    }
  });

  it('rejects a truncated plist header', function () {
    assert.throws(function () {
      bplist.parseBuffer(Buffer.from('bplist00'));
    }, /Invalid binary plist/);
  });

  it('rejects malformed trailer and offset table values', function () {
    const base = makeIntegerArray([{ value: 1n, bytes: 1, expected: 1 }]);
    const trailerOffset = base.length - 32;
    const tableOffset = Number(base.readBigUInt64BE(trailerOffset + 24));

    assert.throws(() => bplist.parseBuffer(replaceTrailer(base, { objectCount: 0n })), /Object count/);
    assert.throws(() => bplist.parseBuffer(replaceTrailer(base, { topObject: 0xffffffffffffffffn })), /Top object/);
    assert.throws(() => bplist.parseBuffer(replaceTrailer(base, { offsetSize: 0 })), /Offset size/);
    assert.throws(() => bplist.parseBuffer(replaceTrailer(base, { offsetSize: 255 })), /Offset size/);
    assert.throws(() => bplist.parseBuffer(replaceTrailer(base, { objectRefSize: 0 })), /Object reference size/);
    assert.throws(() => bplist.parseBuffer(replaceTrailer(base, { objectRefSize: 9 })), /Object reference size/);
    assert.throws(() => bplist.parseBuffer(replaceTrailer(base, { offsetTableOffset: BigInt(tableOffset + 1000) })), /Offset table/);
    assert.throws(() => bplist.parseBuffer(replaceFirstObjectOffset(base, 0n)), /outside/);
    assert.throws(() => bplist.parseBuffer(replaceFirstObjectOffset(base, BigInt(tableOffset))), /outside/);
    assert.throws(() => bplist.parseBuffer(replaceFirstObjectOffset(base, BigInt(tableOffset + 1000))), /outside/);
  });

  it('rejects object references outside the object table', function () {
    const root = Buffer.concat([Buffer.from([0xA1]), Buffer.from([1])]);
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(root)), /Object reference/);
  });

  it('accepts multiple references to the same object offset', function () {
    const shared = Buffer.from([0x51, 0x78]);
    const [parsed] = bplist.parseBuffer(makePlistWithObjectOffsets(shared, [0, 0], [1, 2, 1]));
    assert.deepStrictEqual(parsed, ['x', 'x', 'x']);
  });

  it('decodes a string once for all of its references', function () {
    const string = Buffer.from([0x53, 0x61, 0x62, 0x63]);
    const plist = makePlistWithObjectOffsets(string, [0, 0], [1, 2, 1]);
    const readBytes = vi.spyOn(plist, 'subarray');

    const [parsed] = bplist.parseBuffer(plist);
    assert.deepStrictEqual(parsed, ['abc', 'abc', 'abc']);
    assert.equal(readBytes.mock.calls.filter(([start, end]) => start === 9 && end === 12).length, 1);
  });

  it('rejects overlapping object payloads before reading them', function () {
    const object = Buffer.concat([Buffer.from([0x4F, 0x11, 0x00, 0x10]), Buffer.alloc(16)]);
    const body = Buffer.concat([object, object, object]);
    const plist = makePlistWithObjectOffsets(body, [0, 4, 8], [1, 2, 3]);
    const readBytes = vi.spyOn(plist, 'subarray');

    assert.throws(() => bplist.parseBuffer(plist), /overlaps object/);
    assert.ok(!readBytes.mock.calls.some(([start, end]) => start === 12 && end === 28), 'read the overlapping payload');
  });

  it('rejects dictionary keys that are not strings', function () {
    // CoreFoundation reads these objects as values, but not as keys
    const makeDictionary = (key: Buffer) =>
      makePlistWithObjectOffsets(Buffer.concat([key, Buffer.from([0xD1, 1, 1])]), [0, key.length], [2]);

    assert.deepStrictEqual(bplist.parseBuffer(makeDictionary(Buffer.from([0x51, 0x78])))[0], [{ x: 'x' }]);

    // null, true, integer, real, date, data, UID, array and dictionary
    for (const marker of [0x00, 0x09, 0x10, 0x23, 0x33, 0x40, 0x80, 0xA0, 0xD0]) {
      const key = Buffer.concat([Buffer.from([marker]), Buffer.alloc(8)]);
      assert.throws(() => bplist.parseBuffer(makeDictionary(key)), /key that is not a string/);
    }
  });

  it('rejects payloads that extend outside the object data area', function () {
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.from([0x14, 1, 2]))), /integer extends outside/);
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.concat([Buffer.from([0x23]), Buffer.alloc(7)]))), /real extends outside/);
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.from([0x33, 1]))), /date extends outside/);
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.from([0x83, 1, 2]))), /UID extends outside/);
  });

  it('rejects unsupported integer, date, and extended length markers', function () {
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.concat([Buffer.from([0x15]), Buffer.alloc(32)]))), /Unsupported integer length/);
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.concat([Buffer.from([0x34]), Buffer.alloc(8)]))), /Unsupported date length marker/);

    for (const marker of [0x4F, 0x5F, 0x6F, 0xAF, 0xDF]) {
      const object = Buffer.concat([Buffer.from([marker, 0x14]), Buffer.alloc(16)]);
      assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(object)), /Unsupported \w+ length width/);
    }

    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.from([0x4F, 0x24]))), /Unexpected data length marker type/);
  });

  it('accepts UINT32_MAX and rejects larger UIDs', function () {
    const max = makeSingleObjectPlist(Buffer.from([0x83, 0xff, 0xff, 0xff, 0xff]));
    const oversized = makeSingleObjectPlist(Buffer.from([0x84, 1, 0, 0, 0, 0]));

    assert.strictEqual(bplist.parseBuffer(max)[0].UID, 0xffffffff);
    assert.throws(() => bplist.parseBuffer(oversized), /UID out of range/);
  });

  it('rejects UIDs wider than 8 bytes', function () {
    const object = Buffer.concat([Buffer.from([0x88]), writeUIntBE(1n, 9)]);
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(object)), /UID length/);
  });

  it('preserves negative zero reals', function () {
    const payload = Buffer.alloc(8);
    payload.writeDoubleBE(-0, 0);
    const [parsed] = bplist.parseBuffer(makeSingleObjectPlist(Buffer.concat([Buffer.from([0x23]), payload])));
    assert.ok(Object.is(parsed, -0));
  });

  it('accepts any "bplist0?" version header like CoreFoundation', function () {
    const plist = makeSingleObjectPlist(Buffer.from([0x10, 5]));
    for (const header of ['bplist01', 'bplist0x']) {
      const versioned = Buffer.from(plist);
      versioned.write(header, 0, 'latin1');
      assert.strictEqual(bplist.parseBuffer(versioned)[0], 5);
    }
    const v1 = Buffer.from(plist);
    v1.write('bplist10', 0, 'latin1');
    assert.throws(() => bplist.parseBuffer(v1), /Invalid binary plist/);
  });

  it('parses sets (0xC) as arrays', function () {
    const body = Buffer.from([0x10, 1, 0x10, 2]);
    const plist = makePlistWithObjectOffsets(body, [0, 2], [1, 2]);
    plist[8 + body.length] = 0xC2;
    assert.deepStrictEqual(bplist.parseBuffer(plist)[0], [1, 2]);
  });

  it('rejects array, set, and dictionary dictionary keys', function () {
    for (const keyMarker of [0xA0, 0xC0, 0xD0]) {
      const body = Buffer.from([0xD1, 2, 3, keyMarker, 0x10, 1]);
      const plist = makePlistWithObjectOffsets(body, [0, 3, 4], [1]);
      assert.throws(() => bplist.parseBuffer(plist), /dictionary key/i);
    }
  });

  it('reports the info nibble of an unhandled simple marker', function () {
    assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(Buffer.from([0x0C]))), /Unhandled simple type 0xc/);
  });

  it('rejects unsupported real widths', function () {
    for (const info of [0, 1, 4, 5]) {
      const object = Buffer.concat([Buffer.from([0x20 | info]), Buffer.alloc(2 ** info)]);
      assert.throws(() => bplist.parseBuffer(makeSingleObjectPlist(object)), /Unsupported real length/);
    }
  });

  it('gives errors to the callback without an unhandled rejection', async function () {
    const cases: [string | Buffer, RegExp][] = [
      [path.join(dirname, 'missing.bplist'), /ENOENT/],
      ['null\0byte.bplist', /null bytes/],
      [import.meta.filename, /Expected 'bplist0\?'/],
      [Buffer.from('not a plist'), /Expected 'bplist0\?'/]
    ];
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    process.on('unhandledRejection', onUnhandled);

    try {
      for (const [input, expected] of cases) {
        const callback = vi.fn();
        bplist.parseFile(input, callback);
        await vi.waitFor(() => assert.equal(callback.mock.calls.length, 1));
        // unhandled rejections are reported before the next setImmediate
        await new Promise((resolve) => setImmediate(resolve));

        assert.equal(callback.mock.calls.length, 1);
        assert.match(callback.mock.calls[0][0].message, expected);
        assert.deepEqual(unhandled, []);
      }
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }
  });

  it('rejects the promise with or without a callback', async function () {
    for (const input of [path.join(dirname, 'missing.bplist'), 'null\0byte.bplist', Buffer.from('not a plist')]) {
      await assert.rejects(bplist.parseFile(input));
      await assert.rejects(bplist.parseFile(input, () => {}));
    }
  });

  it('does not hide an error thrown by the callback', function () {
    for (const input of [makeIntegerArray([{ value: 1n, bytes: 1, expected: 1 }]), Buffer.from('not a plist')]) {
      const callback = vi.fn(() => { throw new Error('from the callback'); });
      assert.throws(() => bplist.parseFile(input, callback), /from the callback/);
      assert.equal(callback.mock.calls.length, 1);
    }
  });
});

type TrailerOverrides = {
  objectCount?: bigint;
  topObject?: bigint;
  offsetSize?: number;
  objectRefSize?: number;
  offsetTableOffset?: bigint;
};

function makeSingleObjectPlist(object: Buffer): Buffer {
  const offsetTableOffset = 8 + object.length;
  const offsetSize = byteWidth(offsetTableOffset);
  const trailer = Buffer.concat([
    Buffer.alloc(6),
    Buffer.from([offsetSize, 1]),
    writeUIntBE(1, 8),
    writeUIntBE(0, 8),
    writeUIntBE(offsetTableOffset, 8)
  ]);

  return Buffer.concat([
    Buffer.from('bplist00'),
    object,
    writeUIntBE(8, offsetSize),
    trailer
  ]);
}

function makePlistWithObjectOffsets(body: Buffer, objectOffsets: number[], rootRefs: number[]): Buffer {
  const objectRefSize = byteWidth(objectOffsets.length);
  const root = Buffer.concat([
    Buffer.from([0xA0 | rootRefs.length]),
    ...rootRefs.map((ref) => writeUIntBE(ref, objectRefSize))
  ]);
  const rootOffset = 8 + body.length;
  const offsetTableOffset = rootOffset + root.length;
  const offsetSize = byteWidth(offsetTableOffset);
  const offsetTable = Buffer.concat([
    writeUIntBE(rootOffset, offsetSize),
    ...objectOffsets.map((offset) => writeUIntBE(8 + offset, offsetSize))
  ]);
  const trailer = Buffer.concat([
    Buffer.alloc(6),
    Buffer.from([offsetSize, objectRefSize]),
    writeUIntBE(objectOffsets.length + 1, 8),
    writeUIntBE(0, 8),
    writeUIntBE(offsetTableOffset, 8)
  ]);

  return Buffer.concat([
    Buffer.from('bplist00'),
    body,
    root,
    offsetTable,
    trailer
  ]);
}

function replaceTrailer(input: Buffer, overrides: TrailerOverrides): Buffer {
  const result = Buffer.from(input);
  const trailerOffset = result.length - 32;

  if (overrides.objectCount !== undefined) {
    writeUIntBE(overrides.objectCount, 8).copy(result, trailerOffset + 8);
  }
  if (overrides.topObject !== undefined) {
    writeUIntBE(overrides.topObject, 8).copy(result, trailerOffset + 16);
  }
  if (overrides.offsetSize !== undefined) {
    result[trailerOffset + 6] = overrides.offsetSize;
  }
  if (overrides.objectRefSize !== undefined) {
    result[trailerOffset + 7] = overrides.objectRefSize;
  }
  if (overrides.offsetTableOffset !== undefined) {
    writeUIntBE(overrides.offsetTableOffset, 8).copy(result, trailerOffset + 24);
  }
  return result;
}

function replaceFirstObjectOffset(input: Buffer, value: bigint): Buffer {
  const result = Buffer.from(input);
  const trailerOffset = result.length - 32;
  const offsetSize = result[trailerOffset + 6];
  const tableOffset = Number(result.readBigUInt64BE(trailerOffset + 24));
  writeUIntBE(value, offsetSize).copy(result, tableOffset);
  return result;
}

type IntegerCase = { value: bigint; bytes: number; expected: number | bigint };

function makeIntegerArray(cases: IntegerCase[]): Buffer {
  if (cases.length >= 15) {
    throw new Error('test helper only supports short arrays');
  }

  const objectRefSize = byteWidth(cases.length);
  const root = Buffer.concat([
    Buffer.from([0xA0 | cases.length]),
    ...cases.map((_, index) => writeUIntBE(index + 1, objectRefSize))
  ]);
  const objects = [root, ...cases.map(({value, bytes}) => makeIntegerObject(value, bytes))];
  const offsets: number[] = [];
  let offset = 8;

  for (const object of objects) {
    offsets.push(offset);
    offset += object.length;
  }

  const offsetTableOffset = offset;
  const offsetSize = byteWidth(offsetTableOffset);
  const offsetTable = Buffer.concat(offsets.map((entryOffset) => writeUIntBE(entryOffset, offsetSize)));
  const trailer = Buffer.concat([
    Buffer.alloc(6),
    Buffer.from([offsetSize, objectRefSize]),
    writeUIntBE(objects.length, 8),
    writeUIntBE(0, 8),
    writeUIntBE(offsetTableOffset, 8)
  ]);

  return Buffer.concat([
    Buffer.from('bplist00'),
    ...objects,
    offsetTable,
    trailer
  ]);
}

function makeIntegerObject(value: bigint, byteLength: number): Buffer {
  const widthInfo: Record<number, number> = {
    1: 0,
    2: 1,
    4: 2,
    8: 3,
    16: 4
  };
  if (!Object.prototype.hasOwnProperty.call(widthInfo, byteLength)) {
    throw new Error('unsupported integer width: ' + byteLength);
  }

  return Buffer.concat([
    Buffer.from([0x10 | widthInfo[byteLength]]),
    writeUIntBE(value, byteLength)
  ]);
}

function writeUIntBE(value: bigint | number, byteLength: number): Buffer {
  let integer = BigInt(value);

  if (integer < 0n) {
    integer = (1n << BigInt(byteLength * 8)) + integer;
  }

  const buffer = Buffer.alloc(byteLength);
  for (let index = byteLength - 1; index >= 0; index--) {
    buffer[index] = Number(integer & 0xffn);
    integer >>= 8n;
  }
  return buffer;
}

function byteWidth(value: number): number {
  if (value <= 0xff) {
    return 1;
  }
  if (value <= 0xffff) {
    return 2;
  }
  if (value <= 0xffffffff) {
    return 4;
  }
  return 8;
}
