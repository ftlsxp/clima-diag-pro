var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/qrcode/lib/can-promise.js
var require_can_promise = __commonJS({
  "node_modules/qrcode/lib/can-promise.js"(exports, module) {
    module.exports = function() {
      return typeof Promise === "function" && Promise.prototype && Promise.prototype.then;
    };
  }
});

// node_modules/qrcode/lib/core/utils.js
var require_utils = __commonJS({
  "node_modules/qrcode/lib/core/utils.js"(exports) {
    var toSJISFunction;
    var CODEWORDS_COUNT = [
      0,
      // Not used
      26,
      44,
      70,
      100,
      134,
      172,
      196,
      242,
      292,
      346,
      404,
      466,
      532,
      581,
      655,
      733,
      815,
      901,
      991,
      1085,
      1156,
      1258,
      1364,
      1474,
      1588,
      1706,
      1828,
      1921,
      2051,
      2185,
      2323,
      2465,
      2611,
      2761,
      2876,
      3034,
      3196,
      3362,
      3532,
      3706
    ];
    exports.getSymbolSize = function getSymbolSize(version) {
      if (!version) throw new Error('"version" cannot be null or undefined');
      if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40');
      return version * 4 + 17;
    };
    exports.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
      return CODEWORDS_COUNT[version];
    };
    exports.getBCHDigit = function(data) {
      let digit = 0;
      while (data !== 0) {
        digit++;
        data >>>= 1;
      }
      return digit;
    };
    exports.setToSJISFunction = function setToSJISFunction(f) {
      if (typeof f !== "function") {
        throw new Error('"toSJISFunc" is not a valid function.');
      }
      toSJISFunction = f;
    };
    exports.isKanjiModeEnabled = function() {
      return typeof toSJISFunction !== "undefined";
    };
    exports.toSJIS = function toSJIS(kanji) {
      return toSJISFunction(kanji);
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-level.js
var require_error_correction_level = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-level.js"(exports) {
    exports.L = { bit: 1 };
    exports.M = { bit: 0 };
    exports.Q = { bit: 3 };
    exports.H = { bit: 2 };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "l":
        case "low":
          return exports.L;
        case "m":
        case "medium":
          return exports.M;
        case "q":
        case "quartile":
          return exports.Q;
        case "h":
        case "high":
          return exports.H;
        default:
          throw new Error("Unknown EC Level: " + string);
      }
    }
    exports.isValid = function isValid(level) {
      return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
    };
    exports.from = function from(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/bit-buffer.js
var require_bit_buffer = __commonJS({
  "node_modules/qrcode/lib/core/bit-buffer.js"(exports, module) {
    function BitBuffer() {
      this.buffer = [];
      this.length = 0;
    }
    BitBuffer.prototype = {
      get: function(index) {
        const bufIndex = Math.floor(index / 8);
        return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
      },
      put: function(num, length) {
        for (let i = 0; i < length; i++) {
          this.putBit((num >>> length - i - 1 & 1) === 1);
        }
      },
      getLengthInBits: function() {
        return this.length;
      },
      putBit: function(bit) {
        const bufIndex = Math.floor(this.length / 8);
        if (this.buffer.length <= bufIndex) {
          this.buffer.push(0);
        }
        if (bit) {
          this.buffer[bufIndex] |= 128 >>> this.length % 8;
        }
        this.length++;
      }
    };
    module.exports = BitBuffer;
  }
});

// node_modules/qrcode/lib/core/bit-matrix.js
var require_bit_matrix = __commonJS({
  "node_modules/qrcode/lib/core/bit-matrix.js"(exports, module) {
    function BitMatrix(size) {
      if (!size || size < 1) {
        throw new Error("BitMatrix size must be defined and greater than 0");
      }
      this.size = size;
      this.data = new Uint8Array(size * size);
      this.reservedBit = new Uint8Array(size * size);
    }
    BitMatrix.prototype.set = function(row, col, value, reserved) {
      const index = row * this.size + col;
      this.data[index] = value;
      if (reserved) this.reservedBit[index] = true;
    };
    BitMatrix.prototype.get = function(row, col) {
      return this.data[row * this.size + col];
    };
    BitMatrix.prototype.xor = function(row, col, value) {
      this.data[row * this.size + col] ^= value;
    };
    BitMatrix.prototype.isReserved = function(row, col) {
      return this.reservedBit[row * this.size + col];
    };
    module.exports = BitMatrix;
  }
});

// node_modules/qrcode/lib/core/alignment-pattern.js
var require_alignment_pattern = __commonJS({
  "node_modules/qrcode/lib/core/alignment-pattern.js"(exports) {
    var getSymbolSize = require_utils().getSymbolSize;
    exports.getRowColCoords = function getRowColCoords(version) {
      if (version === 1) return [];
      const posCount = Math.floor(version / 7) + 2;
      const size = getSymbolSize(version);
      const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
      const positions = [size - 7];
      for (let i = 1; i < posCount - 1; i++) {
        positions[i] = positions[i - 1] - intervals;
      }
      positions.push(6);
      return positions.reverse();
    };
    exports.getPositions = function getPositions(version) {
      const coords = [];
      const pos = exports.getRowColCoords(version);
      const posLength = pos.length;
      for (let i = 0; i < posLength; i++) {
        for (let j = 0; j < posLength; j++) {
          if (i === 0 && j === 0 || // top-left
          i === 0 && j === posLength - 1 || // bottom-left
          i === posLength - 1 && j === 0) {
            continue;
          }
          coords.push([pos[i], pos[j]]);
        }
      }
      return coords;
    };
  }
});

// node_modules/qrcode/lib/core/finder-pattern.js
var require_finder_pattern = __commonJS({
  "node_modules/qrcode/lib/core/finder-pattern.js"(exports) {
    var getSymbolSize = require_utils().getSymbolSize;
    var FINDER_PATTERN_SIZE = 7;
    exports.getPositions = function getPositions(version) {
      const size = getSymbolSize(version);
      return [
        // top-left
        [0, 0],
        // top-right
        [size - FINDER_PATTERN_SIZE, 0],
        // bottom-left
        [0, size - FINDER_PATTERN_SIZE]
      ];
    };
  }
});

// node_modules/qrcode/lib/core/mask-pattern.js
var require_mask_pattern = __commonJS({
  "node_modules/qrcode/lib/core/mask-pattern.js"(exports) {
    exports.Patterns = {
      PATTERN000: 0,
      PATTERN001: 1,
      PATTERN010: 2,
      PATTERN011: 3,
      PATTERN100: 4,
      PATTERN101: 5,
      PATTERN110: 6,
      PATTERN111: 7
    };
    var PenaltyScores = {
      N1: 3,
      N2: 3,
      N3: 40,
      N4: 10
    };
    exports.isValid = function isValid(mask) {
      return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
    };
    exports.from = function from(value) {
      return exports.isValid(value) ? parseInt(value, 10) : void 0;
    };
    exports.getPenaltyN1 = function getPenaltyN1(data) {
      const size = data.size;
      let points = 0;
      let sameCountCol = 0;
      let sameCountRow = 0;
      let lastCol = null;
      let lastRow = null;
      for (let row = 0; row < size; row++) {
        sameCountCol = sameCountRow = 0;
        lastCol = lastRow = null;
        for (let col = 0; col < size; col++) {
          let module2 = data.get(row, col);
          if (module2 === lastCol) {
            sameCountCol++;
          } else {
            if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
            lastCol = module2;
            sameCountCol = 1;
          }
          module2 = data.get(col, row);
          if (module2 === lastRow) {
            sameCountRow++;
          } else {
            if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
            lastRow = module2;
            sameCountRow = 1;
          }
        }
        if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
        if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
      }
      return points;
    };
    exports.getPenaltyN2 = function getPenaltyN2(data) {
      const size = data.size;
      let points = 0;
      for (let row = 0; row < size - 1; row++) {
        for (let col = 0; col < size - 1; col++) {
          const last = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
          if (last === 4 || last === 0) points++;
        }
      }
      return points * PenaltyScores.N2;
    };
    exports.getPenaltyN3 = function getPenaltyN3(data) {
      const size = data.size;
      let points = 0;
      let bitsCol = 0;
      let bitsRow = 0;
      for (let row = 0; row < size; row++) {
        bitsCol = bitsRow = 0;
        for (let col = 0; col < size; col++) {
          bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
          if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
          bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
          if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
        }
      }
      return points * PenaltyScores.N3;
    };
    exports.getPenaltyN4 = function getPenaltyN4(data) {
      let darkCount = 0;
      const modulesCount = data.data.length;
      for (let i = 0; i < modulesCount; i++) darkCount += data.data[i];
      const k = Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10);
      return k * PenaltyScores.N4;
    };
    function getMaskAt(maskPattern, i, j) {
      switch (maskPattern) {
        case exports.Patterns.PATTERN000:
          return (i + j) % 2 === 0;
        case exports.Patterns.PATTERN001:
          return i % 2 === 0;
        case exports.Patterns.PATTERN010:
          return j % 3 === 0;
        case exports.Patterns.PATTERN011:
          return (i + j) % 3 === 0;
        case exports.Patterns.PATTERN100:
          return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
        case exports.Patterns.PATTERN101:
          return i * j % 2 + i * j % 3 === 0;
        case exports.Patterns.PATTERN110:
          return (i * j % 2 + i * j % 3) % 2 === 0;
        case exports.Patterns.PATTERN111:
          return (i * j % 3 + (i + j) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + maskPattern);
      }
    }
    exports.applyMask = function applyMask(pattern, data) {
      const size = data.size;
      for (let col = 0; col < size; col++) {
        for (let row = 0; row < size; row++) {
          if (data.isReserved(row, col)) continue;
          data.xor(row, col, getMaskAt(pattern, row, col));
        }
      }
    };
    exports.getBestMask = function getBestMask(data, setupFormatFunc) {
      const numPatterns = Object.keys(exports.Patterns).length;
      let bestPattern = 0;
      let lowerPenalty = Infinity;
      for (let p = 0; p < numPatterns; p++) {
        setupFormatFunc(p);
        exports.applyMask(p, data);
        const penalty = exports.getPenaltyN1(data) + exports.getPenaltyN2(data) + exports.getPenaltyN3(data) + exports.getPenaltyN4(data);
        exports.applyMask(p, data);
        if (penalty < lowerPenalty) {
          lowerPenalty = penalty;
          bestPattern = p;
        }
      }
      return bestPattern;
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-code.js
var require_error_correction_code = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-code.js"(exports) {
    var ECLevel = require_error_correction_level();
    var EC_BLOCKS_TABLE = [
      // L  M  Q  H
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      2,
      2,
      1,
      2,
      2,
      4,
      1,
      2,
      4,
      4,
      2,
      4,
      4,
      4,
      2,
      4,
      6,
      5,
      2,
      4,
      6,
      6,
      2,
      5,
      8,
      8,
      4,
      5,
      8,
      8,
      4,
      5,
      8,
      11,
      4,
      8,
      10,
      11,
      4,
      9,
      12,
      16,
      4,
      9,
      16,
      16,
      6,
      10,
      12,
      18,
      6,
      10,
      17,
      16,
      6,
      11,
      16,
      19,
      6,
      13,
      18,
      21,
      7,
      14,
      21,
      25,
      8,
      16,
      20,
      25,
      8,
      17,
      23,
      25,
      9,
      17,
      23,
      34,
      9,
      18,
      25,
      30,
      10,
      20,
      27,
      32,
      12,
      21,
      29,
      35,
      12,
      23,
      34,
      37,
      12,
      25,
      34,
      40,
      13,
      26,
      35,
      42,
      14,
      28,
      38,
      45,
      15,
      29,
      40,
      48,
      16,
      31,
      43,
      51,
      17,
      33,
      45,
      54,
      18,
      35,
      48,
      57,
      19,
      37,
      51,
      60,
      19,
      38,
      53,
      63,
      20,
      40,
      56,
      66,
      21,
      43,
      59,
      70,
      22,
      45,
      62,
      74,
      24,
      47,
      65,
      77,
      25,
      49,
      68,
      81
    ];
    var EC_CODEWORDS_TABLE = [
      // L  M  Q  H
      7,
      10,
      13,
      17,
      10,
      16,
      22,
      28,
      15,
      26,
      36,
      44,
      20,
      36,
      52,
      64,
      26,
      48,
      72,
      88,
      36,
      64,
      96,
      112,
      40,
      72,
      108,
      130,
      48,
      88,
      132,
      156,
      60,
      110,
      160,
      192,
      72,
      130,
      192,
      224,
      80,
      150,
      224,
      264,
      96,
      176,
      260,
      308,
      104,
      198,
      288,
      352,
      120,
      216,
      320,
      384,
      132,
      240,
      360,
      432,
      144,
      280,
      408,
      480,
      168,
      308,
      448,
      532,
      180,
      338,
      504,
      588,
      196,
      364,
      546,
      650,
      224,
      416,
      600,
      700,
      224,
      442,
      644,
      750,
      252,
      476,
      690,
      816,
      270,
      504,
      750,
      900,
      300,
      560,
      810,
      960,
      312,
      588,
      870,
      1050,
      336,
      644,
      952,
      1110,
      360,
      700,
      1020,
      1200,
      390,
      728,
      1050,
      1260,
      420,
      784,
      1140,
      1350,
      450,
      812,
      1200,
      1440,
      480,
      868,
      1290,
      1530,
      510,
      924,
      1350,
      1620,
      540,
      980,
      1440,
      1710,
      570,
      1036,
      1530,
      1800,
      570,
      1064,
      1590,
      1890,
      600,
      1120,
      1680,
      1980,
      630,
      1204,
      1770,
      2100,
      660,
      1260,
      1860,
      2220,
      720,
      1316,
      1950,
      2310,
      750,
      1372,
      2040,
      2430
    ];
    exports.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    exports.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
  }
});

// node_modules/qrcode/lib/core/galois-field.js
var require_galois_field = __commonJS({
  "node_modules/qrcode/lib/core/galois-field.js"(exports) {
    var EXP_TABLE = new Uint8Array(512);
    var LOG_TABLE = new Uint8Array(256);
    (function initTables() {
      let x = 1;
      for (let i = 0; i < 255; i++) {
        EXP_TABLE[i] = x;
        LOG_TABLE[x] = i;
        x <<= 1;
        if (x & 256) {
          x ^= 285;
        }
      }
      for (let i = 255; i < 512; i++) {
        EXP_TABLE[i] = EXP_TABLE[i - 255];
      }
    })();
    exports.log = function log(n) {
      if (n < 1) throw new Error("log(" + n + ")");
      return LOG_TABLE[n];
    };
    exports.exp = function exp(n) {
      return EXP_TABLE[n];
    };
    exports.mul = function mul(x, y) {
      if (x === 0 || y === 0) return 0;
      return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
    };
  }
});

// node_modules/qrcode/lib/core/polynomial.js
var require_polynomial = __commonJS({
  "node_modules/qrcode/lib/core/polynomial.js"(exports) {
    var GF = require_galois_field();
    exports.mul = function mul(p1, p2) {
      const coeff = new Uint8Array(p1.length + p2.length - 1);
      for (let i = 0; i < p1.length; i++) {
        for (let j = 0; j < p2.length; j++) {
          coeff[i + j] ^= GF.mul(p1[i], p2[j]);
        }
      }
      return coeff;
    };
    exports.mod = function mod(divident, divisor) {
      let result = new Uint8Array(divident);
      while (result.length - divisor.length >= 0) {
        const coeff = result[0];
        for (let i = 0; i < divisor.length; i++) {
          result[i] ^= GF.mul(divisor[i], coeff);
        }
        let offset = 0;
        while (offset < result.length && result[offset] === 0) offset++;
        result = result.slice(offset);
      }
      return result;
    };
    exports.generateECPolynomial = function generateECPolynomial(degree) {
      let poly = new Uint8Array([1]);
      for (let i = 0; i < degree; i++) {
        poly = exports.mul(poly, new Uint8Array([1, GF.exp(i)]));
      }
      return poly;
    };
  }
});

// node_modules/qrcode/lib/core/reed-solomon-encoder.js
var require_reed_solomon_encoder = __commonJS({
  "node_modules/qrcode/lib/core/reed-solomon-encoder.js"(exports, module) {
    var Polynomial = require_polynomial();
    function ReedSolomonEncoder(degree) {
      this.genPoly = void 0;
      this.degree = degree;
      if (this.degree) this.initialize(this.degree);
    }
    ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
      this.degree = degree;
      this.genPoly = Polynomial.generateECPolynomial(this.degree);
    };
    ReedSolomonEncoder.prototype.encode = function encode(data) {
      if (!this.genPoly) {
        throw new Error("Encoder not initialized");
      }
      const paddedData = new Uint8Array(data.length + this.degree);
      paddedData.set(data);
      const remainder = Polynomial.mod(paddedData, this.genPoly);
      const start = this.degree - remainder.length;
      if (start > 0) {
        const buff = new Uint8Array(this.degree);
        buff.set(remainder, start);
        return buff;
      }
      return remainder;
    };
    module.exports = ReedSolomonEncoder;
  }
});

// node_modules/qrcode/lib/core/version-check.js
var require_version_check = __commonJS({
  "node_modules/qrcode/lib/core/version-check.js"(exports) {
    exports.isValid = function isValid(version) {
      return !isNaN(version) && version >= 1 && version <= 40;
    };
  }
});

// node_modules/qrcode/lib/core/regex.js
var require_regex = __commonJS({
  "node_modules/qrcode/lib/core/regex.js"(exports) {
    var numeric = "[0-9]+";
    var alphanumeric = "[A-Z $%*+\\-./:]+";
    var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
    kanji = kanji.replace(/u/g, "\\u");
    var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
    exports.KANJI = new RegExp(kanji, "g");
    exports.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
    exports.BYTE = new RegExp(byte, "g");
    exports.NUMERIC = new RegExp(numeric, "g");
    exports.ALPHANUMERIC = new RegExp(alphanumeric, "g");
    var TEST_KANJI = new RegExp("^" + kanji + "$");
    var TEST_NUMERIC = new RegExp("^" + numeric + "$");
    var TEST_ALPHANUMERIC = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
    exports.testKanji = function testKanji(str) {
      return TEST_KANJI.test(str);
    };
    exports.testNumeric = function testNumeric(str) {
      return TEST_NUMERIC.test(str);
    };
    exports.testAlphanumeric = function testAlphanumeric(str) {
      return TEST_ALPHANUMERIC.test(str);
    };
  }
});

// node_modules/qrcode/lib/core/mode.js
var require_mode = __commonJS({
  "node_modules/qrcode/lib/core/mode.js"(exports) {
    var VersionCheck = require_version_check();
    var Regex = require_regex();
    exports.NUMERIC = {
      id: "Numeric",
      bit: 1 << 0,
      ccBits: [10, 12, 14]
    };
    exports.ALPHANUMERIC = {
      id: "Alphanumeric",
      bit: 1 << 1,
      ccBits: [9, 11, 13]
    };
    exports.BYTE = {
      id: "Byte",
      bit: 1 << 2,
      ccBits: [8, 16, 16]
    };
    exports.KANJI = {
      id: "Kanji",
      bit: 1 << 3,
      ccBits: [8, 10, 12]
    };
    exports.MIXED = {
      bit: -1
    };
    exports.getCharCountIndicator = function getCharCountIndicator(mode, version) {
      if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid version: " + version);
      }
      if (version >= 1 && version < 10) return mode.ccBits[0];
      else if (version < 27) return mode.ccBits[1];
      return mode.ccBits[2];
    };
    exports.getBestModeForData = function getBestModeForData(dataStr) {
      if (Regex.testNumeric(dataStr)) return exports.NUMERIC;
      else if (Regex.testAlphanumeric(dataStr)) return exports.ALPHANUMERIC;
      else if (Regex.testKanji(dataStr)) return exports.KANJI;
      else return exports.BYTE;
    };
    exports.toString = function toString(mode) {
      if (mode && mode.id) return mode.id;
      throw new Error("Invalid mode");
    };
    exports.isValid = function isValid(mode) {
      return mode && mode.bit && mode.ccBits;
    };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "numeric":
          return exports.NUMERIC;
        case "alphanumeric":
          return exports.ALPHANUMERIC;
        case "kanji":
          return exports.KANJI;
        case "byte":
          return exports.BYTE;
        default:
          throw new Error("Unknown mode: " + string);
      }
    }
    exports.from = function from(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/version.js
var require_version = __commonJS({
  "node_modules/qrcode/lib/core/version.js"(exports) {
    var Utils = require_utils();
    var ECCode = require_error_correction_code();
    var ECLevel = require_error_correction_level();
    var Mode = require_mode();
    var VersionCheck = require_version_check();
    var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    var G18_BCH = Utils.getBCHDigit(G18);
    function getBestVersionForDataLength(mode, length, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    function getReservedBitsCount(mode, version) {
      return Mode.getCharCountIndicator(mode, version) + 4;
    }
    function getTotalBitsFromDataArray(segments, version) {
      let totalBits = 0;
      segments.forEach(function(data) {
        const reservedBits = getReservedBitsCount(data.mode, version);
        totalBits += reservedBits + data.getBitsLength();
      });
      return totalBits;
    }
    function getBestVersionForMixedData(segments, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        const length = getTotalBitsFromDataArray(segments, currentVersion);
        if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    exports.from = function from(value, defaultValue) {
      if (VersionCheck.isValid(value)) {
        return parseInt(value, 10);
      }
      return defaultValue;
    };
    exports.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid QR Code version");
      }
      if (typeof mode === "undefined") mode = Mode.BYTE;
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (mode === Mode.MIXED) return dataTotalCodewordsBits;
      const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
      switch (mode) {
        case Mode.NUMERIC:
          return Math.floor(usableBits / 10 * 3);
        case Mode.ALPHANUMERIC:
          return Math.floor(usableBits / 11 * 2);
        case Mode.KANJI:
          return Math.floor(usableBits / 13);
        case Mode.BYTE:
        default:
          return Math.floor(usableBits / 8);
      }
    };
    exports.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
      let seg;
      const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
      if (Array.isArray(data)) {
        if (data.length > 1) {
          return getBestVersionForMixedData(data, ecl);
        }
        if (data.length === 0) {
          return 1;
        }
        seg = data[0];
      } else {
        seg = data;
      }
      return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
    };
    exports.getEncodedBits = function getEncodedBits(version) {
      if (!VersionCheck.isValid(version) || version < 7) {
        throw new Error("Invalid QR Code version");
      }
      let d = version << 12;
      while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
        d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
      }
      return version << 12 | d;
    };
  }
});

// node_modules/qrcode/lib/core/format-info.js
var require_format_info = __commonJS({
  "node_modules/qrcode/lib/core/format-info.js"(exports) {
    var Utils = require_utils();
    var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    var G15_BCH = Utils.getBCHDigit(G15);
    exports.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
      const data = errorCorrectionLevel.bit << 3 | mask;
      let d = data << 10;
      while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
        d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
      }
      return (data << 10 | d) ^ G15_MASK;
    };
  }
});

// node_modules/qrcode/lib/core/numeric-data.js
var require_numeric_data = __commonJS({
  "node_modules/qrcode/lib/core/numeric-data.js"(exports, module) {
    var Mode = require_mode();
    function NumericData(data) {
      this.mode = Mode.NUMERIC;
      this.data = data.toString();
    }
    NumericData.getBitsLength = function getBitsLength(length) {
      return 10 * Math.floor(length / 3) + (length % 3 ? length % 3 * 3 + 1 : 0);
    };
    NumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    NumericData.prototype.getBitsLength = function getBitsLength() {
      return NumericData.getBitsLength(this.data.length);
    };
    NumericData.prototype.write = function write(bitBuffer) {
      let i, group, value;
      for (i = 0; i + 3 <= this.data.length; i += 3) {
        group = this.data.substr(i, 3);
        value = parseInt(group, 10);
        bitBuffer.put(value, 10);
      }
      const remainingNum = this.data.length - i;
      if (remainingNum > 0) {
        group = this.data.substr(i);
        value = parseInt(group, 10);
        bitBuffer.put(value, remainingNum * 3 + 1);
      }
    };
    module.exports = NumericData;
  }
});

// node_modules/qrcode/lib/core/alphanumeric-data.js
var require_alphanumeric_data = __commonJS({
  "node_modules/qrcode/lib/core/alphanumeric-data.js"(exports, module) {
    var Mode = require_mode();
    var ALPHA_NUM_CHARS = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z",
      " ",
      "$",
      "%",
      "*",
      "+",
      "-",
      ".",
      "/",
      ":"
    ];
    function AlphanumericData(data) {
      this.mode = Mode.ALPHANUMERIC;
      this.data = data;
    }
    AlphanumericData.getBitsLength = function getBitsLength(length) {
      return 11 * Math.floor(length / 2) + 6 * (length % 2);
    };
    AlphanumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    AlphanumericData.prototype.getBitsLength = function getBitsLength() {
      return AlphanumericData.getBitsLength(this.data.length);
    };
    AlphanumericData.prototype.write = function write(bitBuffer) {
      let i;
      for (i = 0; i + 2 <= this.data.length; i += 2) {
        let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45;
        value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1]);
        bitBuffer.put(value, 11);
      }
      if (this.data.length % 2) {
        bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6);
      }
    };
    module.exports = AlphanumericData;
  }
});

// node_modules/qrcode/lib/core/byte-data.js
var require_byte_data = __commonJS({
  "node_modules/qrcode/lib/core/byte-data.js"(exports, module) {
    var Mode = require_mode();
    function ByteData(data) {
      this.mode = Mode.BYTE;
      if (typeof data === "string") {
        this.data = new TextEncoder().encode(data);
      } else {
        this.data = new Uint8Array(data);
      }
    }
    ByteData.getBitsLength = function getBitsLength(length) {
      return length * 8;
    };
    ByteData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    ByteData.prototype.getBitsLength = function getBitsLength() {
      return ByteData.getBitsLength(this.data.length);
    };
    ByteData.prototype.write = function(bitBuffer) {
      for (let i = 0, l = this.data.length; i < l; i++) {
        bitBuffer.put(this.data[i], 8);
      }
    };
    module.exports = ByteData;
  }
});

// node_modules/qrcode/lib/core/kanji-data.js
var require_kanji_data = __commonJS({
  "node_modules/qrcode/lib/core/kanji-data.js"(exports, module) {
    var Mode = require_mode();
    var Utils = require_utils();
    function KanjiData(data) {
      this.mode = Mode.KANJI;
      this.data = data;
    }
    KanjiData.getBitsLength = function getBitsLength(length) {
      return length * 13;
    };
    KanjiData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    KanjiData.prototype.getBitsLength = function getBitsLength() {
      return KanjiData.getBitsLength(this.data.length);
    };
    KanjiData.prototype.write = function(bitBuffer) {
      let i;
      for (i = 0; i < this.data.length; i++) {
        let value = Utils.toSJIS(this.data[i]);
        if (value >= 33088 && value <= 40956) {
          value -= 33088;
        } else if (value >= 57408 && value <= 60351) {
          value -= 49472;
        } else {
          throw new Error(
            "Invalid SJIS character: " + this.data[i] + "\nMake sure your charset is UTF-8"
          );
        }
        value = (value >>> 8 & 255) * 192 + (value & 255);
        bitBuffer.put(value, 13);
      }
    };
    module.exports = KanjiData;
  }
});

// node_modules/dijkstrajs/dijkstra.js
var require_dijkstra = __commonJS({
  "node_modules/dijkstrajs/dijkstra.js"(exports, module) {
    "use strict";
    var dijkstra = {
      single_source_shortest_paths: function(graph, s, d) {
        var predecessors = {};
        var costs = {};
        costs[s] = 0;
        var open = dijkstra.PriorityQueue.make();
        open.push(s, 0);
        var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
        while (!open.empty()) {
          closest = open.pop();
          u = closest.value;
          cost_of_s_to_u = closest.cost;
          adjacent_nodes = graph[u] || {};
          for (v in adjacent_nodes) {
            if (adjacent_nodes.hasOwnProperty(v)) {
              cost_of_e = adjacent_nodes[v];
              cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
              cost_of_s_to_v = costs[v];
              first_visit = typeof costs[v] === "undefined";
              if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
                costs[v] = cost_of_s_to_u_plus_cost_of_e;
                open.push(v, cost_of_s_to_u_plus_cost_of_e);
                predecessors[v] = u;
              }
            }
          }
        }
        if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
          var msg = ["Could not find a path from ", s, " to ", d, "."].join("");
          throw new Error(msg);
        }
        return predecessors;
      },
      extract_shortest_path_from_predecessor_list: function(predecessors, d) {
        var nodes = [];
        var u = d;
        var predecessor;
        while (u) {
          nodes.push(u);
          predecessor = predecessors[u];
          u = predecessors[u];
        }
        nodes.reverse();
        return nodes;
      },
      find_path: function(graph, s, d) {
        var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
        return dijkstra.extract_shortest_path_from_predecessor_list(
          predecessors,
          d
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(opts) {
          var T = dijkstra.PriorityQueue, t = {}, key;
          opts = opts || {};
          for (key in T) {
            if (T.hasOwnProperty(key)) {
              t[key] = T[key];
            }
          }
          t.queue = [];
          t.sorter = opts.sorter || T.default_sorter;
          return t;
        },
        default_sorter: function(a, b) {
          return a.cost - b.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(value, cost) {
          var item = { value, cost };
          this.queue.push(item);
          this.queue.sort(this.sorter);
        },
        /**
         * Return the highest priority element in the queue.
         */
        pop: function() {
          return this.queue.shift();
        },
        empty: function() {
          return this.queue.length === 0;
        }
      }
    };
    if (typeof module !== "undefined") {
      module.exports = dijkstra;
    }
  }
});

// node_modules/qrcode/lib/core/segments.js
var require_segments = __commonJS({
  "node_modules/qrcode/lib/core/segments.js"(exports) {
    var Mode = require_mode();
    var NumericData = require_numeric_data();
    var AlphanumericData = require_alphanumeric_data();
    var ByteData = require_byte_data();
    var KanjiData = require_kanji_data();
    var Regex = require_regex();
    var Utils = require_utils();
    var dijkstra = require_dijkstra();
    function getStringByteLength(str) {
      return unescape(encodeURIComponent(str)).length;
    }
    function getSegments(regex, mode, str) {
      const segments = [];
      let result;
      while ((result = regex.exec(str)) !== null) {
        segments.push({
          data: result[0],
          index: result.index,
          mode,
          length: result[0].length
        });
      }
      return segments;
    }
    function getSegmentsFromString(dataStr) {
      const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
      const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
      let byteSegs;
      let kanjiSegs;
      if (Utils.isKanjiModeEnabled()) {
        byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
        kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
      } else {
        byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
        kanjiSegs = [];
      }
      const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs);
      return segs.sort(function(s1, s2) {
        return s1.index - s2.index;
      }).map(function(obj) {
        return {
          data: obj.data,
          mode: obj.mode,
          length: obj.length
        };
      });
    }
    function getSegmentBitsLength(length, mode) {
      switch (mode) {
        case Mode.NUMERIC:
          return NumericData.getBitsLength(length);
        case Mode.ALPHANUMERIC:
          return AlphanumericData.getBitsLength(length);
        case Mode.KANJI:
          return KanjiData.getBitsLength(length);
        case Mode.BYTE:
          return ByteData.getBitsLength(length);
      }
    }
    function mergeSegments(segs) {
      return segs.reduce(function(acc, curr) {
        const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
        if (prevSeg && prevSeg.mode === curr.mode) {
          acc[acc.length - 1].data += curr.data;
          return acc;
        }
        acc.push(curr);
        return acc;
      }, []);
    }
    function buildNodes(segs) {
      const nodes = [];
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        switch (seg.mode) {
          case Mode.NUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.ALPHANUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.KANJI:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
            break;
          case Mode.BYTE:
            nodes.push([
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
        }
      }
      return nodes;
    }
    function buildGraph(nodes, version) {
      const table = {};
      const graph = { start: {} };
      let prevNodeIds = ["start"];
      for (let i = 0; i < nodes.length; i++) {
        const nodeGroup = nodes[i];
        const currentNodeIds = [];
        for (let j = 0; j < nodeGroup.length; j++) {
          const node = nodeGroup[j];
          const key = "" + i + j;
          currentNodeIds.push(key);
          table[key] = { node, lastCount: 0 };
          graph[key] = {};
          for (let n = 0; n < prevNodeIds.length; n++) {
            const prevNodeId = prevNodeIds[n];
            if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
              graph[prevNodeId][key] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
              table[prevNodeId].lastCount += node.length;
            } else {
              if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
              graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
            }
          }
        }
        prevNodeIds = currentNodeIds;
      }
      for (let n = 0; n < prevNodeIds.length; n++) {
        graph[prevNodeIds[n]].end = 0;
      }
      return { map: graph, table };
    }
    function buildSingleSegment(data, modesHint) {
      let mode;
      const bestMode = Mode.getBestModeForData(data);
      mode = Mode.from(modesHint, bestMode);
      if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
        throw new Error('"' + data + '" cannot be encoded with mode ' + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
      }
      if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
        mode = Mode.BYTE;
      }
      switch (mode) {
        case Mode.NUMERIC:
          return new NumericData(data);
        case Mode.ALPHANUMERIC:
          return new AlphanumericData(data);
        case Mode.KANJI:
          return new KanjiData(data);
        case Mode.BYTE:
          return new ByteData(data);
      }
    }
    exports.fromArray = function fromArray(array) {
      return array.reduce(function(acc, seg) {
        if (typeof seg === "string") {
          acc.push(buildSingleSegment(seg, null));
        } else if (seg.data) {
          acc.push(buildSingleSegment(seg.data, seg.mode));
        }
        return acc;
      }, []);
    };
    exports.fromString = function fromString(data, version) {
      const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled());
      const nodes = buildNodes(segs);
      const graph = buildGraph(nodes, version);
      const path = dijkstra.find_path(graph.map, "start", "end");
      const optimizedSegs = [];
      for (let i = 1; i < path.length - 1; i++) {
        optimizedSegs.push(graph.table[path[i]].node);
      }
      return exports.fromArray(mergeSegments(optimizedSegs));
    };
    exports.rawSplit = function rawSplit(data) {
      return exports.fromArray(
        getSegmentsFromString(data, Utils.isKanjiModeEnabled())
      );
    };
  }
});

// node_modules/qrcode/lib/core/qrcode.js
var require_qrcode = __commonJS({
  "node_modules/qrcode/lib/core/qrcode.js"(exports) {
    var Utils = require_utils();
    var ECLevel = require_error_correction_level();
    var BitBuffer = require_bit_buffer();
    var BitMatrix = require_bit_matrix();
    var AlignmentPattern = require_alignment_pattern();
    var FinderPattern = require_finder_pattern();
    var MaskPattern = require_mask_pattern();
    var ECCode = require_error_correction_code();
    var ReedSolomonEncoder = require_reed_solomon_encoder();
    var Version = require_version();
    var FormatInfo = require_format_info();
    var Mode = require_mode();
    var Segments = require_segments();
    function setupFinderPattern(matrix, version) {
      const size = matrix.size;
      const pos = FinderPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -1; r <= 7; r++) {
          if (row + r <= -1 || size <= row + r) continue;
          for (let c = -1; c <= 7; c++) {
            if (col + c <= -1 || size <= col + c) continue;
            if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupTimingPattern(matrix) {
      const size = matrix.size;
      for (let r = 8; r < size - 8; r++) {
        const value = r % 2 === 0;
        matrix.set(r, 6, value, true);
        matrix.set(6, r, value, true);
      }
    }
    function setupAlignmentPattern(matrix, version) {
      const pos = AlignmentPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupVersionInfo(matrix, version) {
      const size = matrix.size;
      const bits = Version.getEncodedBits(version);
      let row, col, mod;
      for (let i = 0; i < 18; i++) {
        row = Math.floor(i / 3);
        col = i % 3 + size - 8 - 3;
        mod = (bits >> i & 1) === 1;
        matrix.set(row, col, mod, true);
        matrix.set(col, row, mod, true);
      }
    }
    function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
      const size = matrix.size;
      const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
      let i, mod;
      for (i = 0; i < 15; i++) {
        mod = (bits >> i & 1) === 1;
        if (i < 6) {
          matrix.set(i, 8, mod, true);
        } else if (i < 8) {
          matrix.set(i + 1, 8, mod, true);
        } else {
          matrix.set(size - 15 + i, 8, mod, true);
        }
        if (i < 8) {
          matrix.set(8, size - i - 1, mod, true);
        } else if (i < 9) {
          matrix.set(8, 15 - i - 1 + 1, mod, true);
        } else {
          matrix.set(8, 15 - i - 1, mod, true);
        }
      }
      matrix.set(size - 8, 8, 1, true);
    }
    function setupData(matrix, data) {
      const size = matrix.size;
      let inc = -1;
      let row = size - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (let c = 0; c < 2; c++) {
            if (!matrix.isReserved(row, col - c)) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) === 1;
              }
              matrix.set(row, col - c, dark);
              bitIndex--;
              if (bitIndex === -1) {
                byteIndex++;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || size <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    }
    function createData(version, errorCorrectionLevel, segments) {
      const buffer = new BitBuffer();
      segments.forEach(function(data) {
        buffer.put(data.mode.bit, 4);
        buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
        data.write(buffer);
      });
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 !== 0) {
        buffer.putBit(0);
      }
      const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
      for (let i = 0; i < remainingByte; i++) {
        buffer.put(i % 2 ? 17 : 236, 8);
      }
      return createCodewords(buffer, version, errorCorrectionLevel);
    }
    function createCodewords(bitBuffer, version, errorCorrectionLevel) {
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewords = totalCodewords - ecTotalCodewords;
      const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
      const blocksInGroup2 = totalCodewords % ecTotalBlocks;
      const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
      const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
      const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
      const rs = new ReedSolomonEncoder(ecCount);
      let offset = 0;
      const dcData = new Array(ecTotalBlocks);
      const ecData = new Array(ecTotalBlocks);
      let maxDataSize = 0;
      const buffer = new Uint8Array(bitBuffer.buffer);
      for (let b = 0; b < ecTotalBlocks; b++) {
        const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
        dcData[b] = buffer.slice(offset, offset + dataSize);
        ecData[b] = rs.encode(dcData[b]);
        offset += dataSize;
        maxDataSize = Math.max(maxDataSize, dataSize);
      }
      const data = new Uint8Array(totalCodewords);
      let index = 0;
      let i, r;
      for (i = 0; i < maxDataSize; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          if (i < dcData[r].length) {
            data[index++] = dcData[r][i];
          }
        }
      }
      for (i = 0; i < ecCount; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          data[index++] = ecData[r][i];
        }
      }
      return data;
    }
    function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
      let segments;
      if (Array.isArray(data)) {
        segments = Segments.fromArray(data);
      } else if (typeof data === "string") {
        let estimatedVersion = version;
        if (!estimatedVersion) {
          const rawSegments = Segments.rawSplit(data);
          estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
        }
        segments = Segments.fromString(data, estimatedVersion || 40);
      } else {
        throw new Error("Invalid data");
      }
      const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
      if (!bestVersion) {
        throw new Error("The amount of data is too big to be stored in a QR Code");
      }
      if (!version) {
        version = bestVersion;
      } else if (version < bestVersion) {
        throw new Error(
          "\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n"
        );
      }
      const dataBits = createData(version, errorCorrectionLevel, segments);
      const moduleCount = Utils.getSymbolSize(version);
      const modules = new BitMatrix(moduleCount);
      setupFinderPattern(modules, version);
      setupTimingPattern(modules);
      setupAlignmentPattern(modules, version);
      setupFormatInfo(modules, errorCorrectionLevel, 0);
      if (version >= 7) {
        setupVersionInfo(modules, version);
      }
      setupData(modules, dataBits);
      if (isNaN(maskPattern)) {
        maskPattern = MaskPattern.getBestMask(
          modules,
          setupFormatInfo.bind(null, modules, errorCorrectionLevel)
        );
      }
      MaskPattern.applyMask(maskPattern, modules);
      setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
      return {
        modules,
        version,
        errorCorrectionLevel,
        maskPattern,
        segments
      };
    }
    exports.create = function create(data, options) {
      if (typeof data === "undefined" || data === "") {
        throw new Error("No input text");
      }
      let errorCorrectionLevel = ECLevel.M;
      let version;
      let mask;
      if (typeof options !== "undefined") {
        errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
        version = Version.from(options.version);
        mask = MaskPattern.from(options.maskPattern);
        if (options.toSJISFunc) {
          Utils.setToSJISFunction(options.toSJISFunc);
        }
      }
      return createSymbol(data, version, errorCorrectionLevel, mask);
    };
  }
});

// node_modules/pngjs/lib/chunkstream.js
var require_chunkstream = __commonJS({
  "node_modules/pngjs/lib/chunkstream.js"(exports, module) {
    "use strict";
    var util = __require("util");
    var Stream = __require("stream");
    var ChunkStream = module.exports = function() {
      Stream.call(this);
      this._buffers = [];
      this._buffered = 0;
      this._reads = [];
      this._paused = false;
      this._encoding = "utf8";
      this.writable = true;
    };
    util.inherits(ChunkStream, Stream);
    ChunkStream.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
      process.nextTick(
        function() {
          this._process();
          if (this._paused && this._reads && this._reads.length > 0) {
            this._paused = false;
            this.emit("drain");
          }
        }.bind(this)
      );
    };
    ChunkStream.prototype.write = function(data, encoding) {
      if (!this.writable) {
        this.emit("error", new Error("Stream not writable"));
        return false;
      }
      let dataBuffer;
      if (Buffer.isBuffer(data)) {
        dataBuffer = data;
      } else {
        dataBuffer = Buffer.from(data, encoding || this._encoding);
      }
      this._buffers.push(dataBuffer);
      this._buffered += dataBuffer.length;
      this._process();
      if (this._reads && this._reads.length === 0) {
        this._paused = true;
      }
      return this.writable && !this._paused;
    };
    ChunkStream.prototype.end = function(data, encoding) {
      if (data) {
        this.write(data, encoding);
      }
      this.writable = false;
      if (!this._buffers) {
        return;
      }
      if (this._buffers.length === 0) {
        this._end();
      } else {
        this._buffers.push(null);
        this._process();
      }
    };
    ChunkStream.prototype.destroySoon = ChunkStream.prototype.end;
    ChunkStream.prototype._end = function() {
      if (this._reads.length > 0) {
        this.emit("error", new Error("Unexpected end of input"));
      }
      this.destroy();
    };
    ChunkStream.prototype.destroy = function() {
      if (!this._buffers) {
        return;
      }
      this.writable = false;
      this._reads = null;
      this._buffers = null;
      this.emit("close");
    };
    ChunkStream.prototype._processReadAllowingLess = function(read) {
      this._reads.shift();
      let smallerBuf = this._buffers[0];
      if (smallerBuf.length > read.length) {
        this._buffered -= read.length;
        this._buffers[0] = smallerBuf.slice(read.length);
        read.func.call(this, smallerBuf.slice(0, read.length));
      } else {
        this._buffered -= smallerBuf.length;
        this._buffers.shift();
        read.func.call(this, smallerBuf);
      }
    };
    ChunkStream.prototype._processRead = function(read) {
      this._reads.shift();
      let pos = 0;
      let count = 0;
      let data = Buffer.alloc(read.length);
      while (pos < read.length) {
        let buf = this._buffers[count++];
        let len = Math.min(buf.length, read.length - pos);
        buf.copy(data, pos, 0, len);
        pos += len;
        if (len !== buf.length) {
          this._buffers[--count] = buf.slice(len);
        }
      }
      if (count > 0) {
        this._buffers.splice(0, count);
      }
      this._buffered -= read.length;
      read.func.call(this, data);
    };
    ChunkStream.prototype._process = function() {
      try {
        while (this._buffered > 0 && this._reads && this._reads.length > 0) {
          let read = this._reads[0];
          if (read.allowLess) {
            this._processReadAllowingLess(read);
          } else if (this._buffered >= read.length) {
            this._processRead(read);
          } else {
            break;
          }
        }
        if (this._buffers && !this.writable) {
          this._end();
        }
      } catch (ex) {
        this.emit("error", ex);
      }
    };
  }
});

// node_modules/pngjs/lib/interlace.js
var require_interlace = __commonJS({
  "node_modules/pngjs/lib/interlace.js"(exports) {
    "use strict";
    var imagePasses = [
      {
        // pass 1 - 1px
        x: [0],
        y: [0]
      },
      {
        // pass 2 - 1px
        x: [4],
        y: [0]
      },
      {
        // pass 3 - 2px
        x: [0, 4],
        y: [4]
      },
      {
        // pass 4 - 4px
        x: [2, 6],
        y: [0, 4]
      },
      {
        // pass 5 - 8px
        x: [0, 2, 4, 6],
        y: [2, 6]
      },
      {
        // pass 6 - 16px
        x: [1, 3, 5, 7],
        y: [0, 2, 4, 6]
      },
      {
        // pass 7 - 32px
        x: [0, 1, 2, 3, 4, 5, 6, 7],
        y: [1, 3, 5, 7]
      }
    ];
    exports.getImagePasses = function(width, height) {
      let images = [];
      let xLeftOver = width % 8;
      let yLeftOver = height % 8;
      let xRepeats = (width - xLeftOver) / 8;
      let yRepeats = (height - yLeftOver) / 8;
      for (let i = 0; i < imagePasses.length; i++) {
        let pass = imagePasses[i];
        let passWidth = xRepeats * pass.x.length;
        let passHeight = yRepeats * pass.y.length;
        for (let j = 0; j < pass.x.length; j++) {
          if (pass.x[j] < xLeftOver) {
            passWidth++;
          } else {
            break;
          }
        }
        for (let j = 0; j < pass.y.length; j++) {
          if (pass.y[j] < yLeftOver) {
            passHeight++;
          } else {
            break;
          }
        }
        if (passWidth > 0 && passHeight > 0) {
          images.push({ width: passWidth, height: passHeight, index: i });
        }
      }
      return images;
    };
    exports.getInterlaceIterator = function(width) {
      return function(x, y, pass) {
        let outerXLeftOver = x % imagePasses[pass].x.length;
        let outerX = (x - outerXLeftOver) / imagePasses[pass].x.length * 8 + imagePasses[pass].x[outerXLeftOver];
        let outerYLeftOver = y % imagePasses[pass].y.length;
        let outerY = (y - outerYLeftOver) / imagePasses[pass].y.length * 8 + imagePasses[pass].y[outerYLeftOver];
        return outerX * 4 + outerY * width * 4;
      };
    };
  }
});

// node_modules/pngjs/lib/paeth-predictor.js
var require_paeth_predictor = __commonJS({
  "node_modules/pngjs/lib/paeth-predictor.js"(exports, module) {
    "use strict";
    module.exports = function paethPredictor(left, above, upLeft) {
      let paeth = left + above - upLeft;
      let pLeft = Math.abs(paeth - left);
      let pAbove = Math.abs(paeth - above);
      let pUpLeft = Math.abs(paeth - upLeft);
      if (pLeft <= pAbove && pLeft <= pUpLeft) {
        return left;
      }
      if (pAbove <= pUpLeft) {
        return above;
      }
      return upLeft;
    };
  }
});

// node_modules/pngjs/lib/filter-parse.js
var require_filter_parse = __commonJS({
  "node_modules/pngjs/lib/filter-parse.js"(exports, module) {
    "use strict";
    var interlaceUtils = require_interlace();
    var paethPredictor = require_paeth_predictor();
    function getByteWidth(width, bpp, depth) {
      let byteWidth = width * bpp;
      if (depth !== 8) {
        byteWidth = Math.ceil(byteWidth / (8 / depth));
      }
      return byteWidth;
    }
    var Filter = module.exports = function(bitmapInfo, dependencies) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let interlace = bitmapInfo.interlace;
      let bpp = bitmapInfo.bpp;
      let depth = bitmapInfo.depth;
      this.read = dependencies.read;
      this.write = dependencies.write;
      this.complete = dependencies.complete;
      this._imageIndex = 0;
      this._images = [];
      if (interlace) {
        let passes = interlaceUtils.getImagePasses(width, height);
        for (let i = 0; i < passes.length; i++) {
          this._images.push({
            byteWidth: getByteWidth(passes[i].width, bpp, depth),
            height: passes[i].height,
            lineIndex: 0
          });
        }
      } else {
        this._images.push({
          byteWidth: getByteWidth(width, bpp, depth),
          height,
          lineIndex: 0
        });
      }
      if (depth === 8) {
        this._xComparison = bpp;
      } else if (depth === 16) {
        this._xComparison = bpp * 2;
      } else {
        this._xComparison = 1;
      }
    };
    Filter.prototype.start = function() {
      this.read(
        this._images[this._imageIndex].byteWidth + 1,
        this._reverseFilterLine.bind(this)
      );
    };
    Filter.prototype._unFilterType1 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f1Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        unfilteredLine[x] = rawByte + f1Left;
      }
    };
    Filter.prototype._unFilterType2 = function(rawData, unfilteredLine, byteWidth) {
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f2Up = lastLine ? lastLine[x] : 0;
        unfilteredLine[x] = rawByte + f2Up;
      }
    };
    Filter.prototype._unFilterType3 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f3Up = lastLine ? lastLine[x] : 0;
        let f3Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f3Add = Math.floor((f3Left + f3Up) / 2);
        unfilteredLine[x] = rawByte + f3Add;
      }
    };
    Filter.prototype._unFilterType4 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f4Up = lastLine ? lastLine[x] : 0;
        let f4Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f4UpLeft = x > xBiggerThan && lastLine ? lastLine[x - xComparison] : 0;
        let f4Add = paethPredictor(f4Left, f4Up, f4UpLeft);
        unfilteredLine[x] = rawByte + f4Add;
      }
    };
    Filter.prototype._reverseFilterLine = function(rawData) {
      let filter = rawData[0];
      let unfilteredLine;
      let currentImage = this._images[this._imageIndex];
      let byteWidth = currentImage.byteWidth;
      if (filter === 0) {
        unfilteredLine = rawData.slice(1, byteWidth + 1);
      } else {
        unfilteredLine = Buffer.alloc(byteWidth);
        switch (filter) {
          case 1:
            this._unFilterType1(rawData, unfilteredLine, byteWidth);
            break;
          case 2:
            this._unFilterType2(rawData, unfilteredLine, byteWidth);
            break;
          case 3:
            this._unFilterType3(rawData, unfilteredLine, byteWidth);
            break;
          case 4:
            this._unFilterType4(rawData, unfilteredLine, byteWidth);
            break;
          default:
            throw new Error("Unrecognised filter type - " + filter);
        }
      }
      this.write(unfilteredLine);
      currentImage.lineIndex++;
      if (currentImage.lineIndex >= currentImage.height) {
        this._lastLine = null;
        this._imageIndex++;
        currentImage = this._images[this._imageIndex];
      } else {
        this._lastLine = unfilteredLine;
      }
      if (currentImage) {
        this.read(currentImage.byteWidth + 1, this._reverseFilterLine.bind(this));
      } else {
        this._lastLine = null;
        this.complete();
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-async.js
var require_filter_parse_async = __commonJS({
  "node_modules/pngjs/lib/filter-parse-async.js"(exports, module) {
    "use strict";
    var util = __require("util");
    var ChunkStream = require_chunkstream();
    var Filter = require_filter_parse();
    var FilterAsync = module.exports = function(bitmapInfo) {
      ChunkStream.call(this);
      let buffers = [];
      let that = this;
      this._filter = new Filter(bitmapInfo, {
        read: this.read.bind(this),
        write: function(buffer) {
          buffers.push(buffer);
        },
        complete: function() {
          that.emit("complete", Buffer.concat(buffers));
        }
      });
      this._filter.start();
    };
    util.inherits(FilterAsync, ChunkStream);
  }
});

// node_modules/pngjs/lib/constants.js
var require_constants = __commonJS({
  "node_modules/pngjs/lib/constants.js"(exports, module) {
    "use strict";
    module.exports = {
      PNG_SIGNATURE: [137, 80, 78, 71, 13, 10, 26, 10],
      TYPE_IHDR: 1229472850,
      TYPE_IEND: 1229278788,
      TYPE_IDAT: 1229209940,
      TYPE_PLTE: 1347179589,
      TYPE_tRNS: 1951551059,
      // eslint-disable-line camelcase
      TYPE_gAMA: 1732332865,
      // eslint-disable-line camelcase
      // color-type bits
      COLORTYPE_GRAYSCALE: 0,
      COLORTYPE_PALETTE: 1,
      COLORTYPE_COLOR: 2,
      COLORTYPE_ALPHA: 4,
      // e.g. grayscale and alpha
      // color-type combinations
      COLORTYPE_PALETTE_COLOR: 3,
      COLORTYPE_COLOR_ALPHA: 6,
      COLORTYPE_TO_BPP_MAP: {
        0: 1,
        2: 3,
        3: 1,
        4: 2,
        6: 4
      },
      GAMMA_DIVISION: 1e5
    };
  }
});

// node_modules/pngjs/lib/crc.js
var require_crc = __commonJS({
  "node_modules/pngjs/lib/crc.js"(exports, module) {
    "use strict";
    var crcTable = [];
    (function() {
      for (let i = 0; i < 256; i++) {
        let currentCrc = i;
        for (let j = 0; j < 8; j++) {
          if (currentCrc & 1) {
            currentCrc = 3988292384 ^ currentCrc >>> 1;
          } else {
            currentCrc = currentCrc >>> 1;
          }
        }
        crcTable[i] = currentCrc;
      }
    })();
    var CrcCalculator = module.exports = function() {
      this._crc = -1;
    };
    CrcCalculator.prototype.write = function(data) {
      for (let i = 0; i < data.length; i++) {
        this._crc = crcTable[(this._crc ^ data[i]) & 255] ^ this._crc >>> 8;
      }
      return true;
    };
    CrcCalculator.prototype.crc32 = function() {
      return this._crc ^ -1;
    };
    CrcCalculator.crc32 = function(buf) {
      let crc = -1;
      for (let i = 0; i < buf.length; i++) {
        crc = crcTable[(crc ^ buf[i]) & 255] ^ crc >>> 8;
      }
      return crc ^ -1;
    };
  }
});

// node_modules/pngjs/lib/parser.js
var require_parser = __commonJS({
  "node_modules/pngjs/lib/parser.js"(exports, module) {
    "use strict";
    var constants = require_constants();
    var CrcCalculator = require_crc();
    var Parser = module.exports = function(options, dependencies) {
      this._options = options;
      options.checkCRC = options.checkCRC !== false;
      this._hasIHDR = false;
      this._hasIEND = false;
      this._emittedHeadersFinished = false;
      this._palette = [];
      this._colorType = 0;
      this._chunks = {};
      this._chunks[constants.TYPE_IHDR] = this._handleIHDR.bind(this);
      this._chunks[constants.TYPE_IEND] = this._handleIEND.bind(this);
      this._chunks[constants.TYPE_IDAT] = this._handleIDAT.bind(this);
      this._chunks[constants.TYPE_PLTE] = this._handlePLTE.bind(this);
      this._chunks[constants.TYPE_tRNS] = this._handleTRNS.bind(this);
      this._chunks[constants.TYPE_gAMA] = this._handleGAMA.bind(this);
      this.read = dependencies.read;
      this.error = dependencies.error;
      this.metadata = dependencies.metadata;
      this.gamma = dependencies.gamma;
      this.transColor = dependencies.transColor;
      this.palette = dependencies.palette;
      this.parsed = dependencies.parsed;
      this.inflateData = dependencies.inflateData;
      this.finished = dependencies.finished;
      this.simpleTransparency = dependencies.simpleTransparency;
      this.headersFinished = dependencies.headersFinished || function() {
      };
    };
    Parser.prototype.start = function() {
      this.read(constants.PNG_SIGNATURE.length, this._parseSignature.bind(this));
    };
    Parser.prototype._parseSignature = function(data) {
      let signature = constants.PNG_SIGNATURE;
      for (let i = 0; i < signature.length; i++) {
        if (data[i] !== signature[i]) {
          this.error(new Error("Invalid file signature"));
          return;
        }
      }
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._parseChunkBegin = function(data) {
      let length = data.readUInt32BE(0);
      let type = data.readUInt32BE(4);
      let name = "";
      for (let i = 4; i < 8; i++) {
        name += String.fromCharCode(data[i]);
      }
      let ancillary = Boolean(data[4] & 32);
      if (!this._hasIHDR && type !== constants.TYPE_IHDR) {
        this.error(new Error("Expected IHDR on beggining"));
        return;
      }
      this._crc = new CrcCalculator();
      this._crc.write(Buffer.from(name));
      if (this._chunks[type]) {
        return this._chunks[type](length);
      }
      if (!ancillary) {
        this.error(new Error("Unsupported critical chunk type " + name));
        return;
      }
      this.read(length + 4, this._skipChunk.bind(this));
    };
    Parser.prototype._skipChunk = function() {
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._handleChunkEnd = function() {
      this.read(4, this._parseChunkEnd.bind(this));
    };
    Parser.prototype._parseChunkEnd = function(data) {
      let fileCrc = data.readInt32BE(0);
      let calcCrc = this._crc.crc32();
      if (this._options.checkCRC && calcCrc !== fileCrc) {
        this.error(new Error("Crc error - " + fileCrc + " - " + calcCrc));
        return;
      }
      if (!this._hasIEND) {
        this.read(8, this._parseChunkBegin.bind(this));
      }
    };
    Parser.prototype._handleIHDR = function(length) {
      this.read(length, this._parseIHDR.bind(this));
    };
    Parser.prototype._parseIHDR = function(data) {
      this._crc.write(data);
      let width = data.readUInt32BE(0);
      let height = data.readUInt32BE(4);
      let depth = data[8];
      let colorType = data[9];
      let compr = data[10];
      let filter = data[11];
      let interlace = data[12];
      if (depth !== 8 && depth !== 4 && depth !== 2 && depth !== 1 && depth !== 16) {
        this.error(new Error("Unsupported bit depth " + depth));
        return;
      }
      if (!(colorType in constants.COLORTYPE_TO_BPP_MAP)) {
        this.error(new Error("Unsupported color type"));
        return;
      }
      if (compr !== 0) {
        this.error(new Error("Unsupported compression method"));
        return;
      }
      if (filter !== 0) {
        this.error(new Error("Unsupported filter method"));
        return;
      }
      if (interlace !== 0 && interlace !== 1) {
        this.error(new Error("Unsupported interlace method"));
        return;
      }
      this._colorType = colorType;
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._colorType];
      this._hasIHDR = true;
      this.metadata({
        width,
        height,
        depth,
        interlace: Boolean(interlace),
        palette: Boolean(colorType & constants.COLORTYPE_PALETTE),
        color: Boolean(colorType & constants.COLORTYPE_COLOR),
        alpha: Boolean(colorType & constants.COLORTYPE_ALPHA),
        bpp,
        colorType
      });
      this._handleChunkEnd();
    };
    Parser.prototype._handlePLTE = function(length) {
      this.read(length, this._parsePLTE.bind(this));
    };
    Parser.prototype._parsePLTE = function(data) {
      this._crc.write(data);
      let entries = Math.floor(data.length / 3);
      for (let i = 0; i < entries; i++) {
        this._palette.push([data[i * 3], data[i * 3 + 1], data[i * 3 + 2], 255]);
      }
      this.palette(this._palette);
      this._handleChunkEnd();
    };
    Parser.prototype._handleTRNS = function(length) {
      this.simpleTransparency();
      this.read(length, this._parseTRNS.bind(this));
    };
    Parser.prototype._parseTRNS = function(data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR) {
        if (this._palette.length === 0) {
          this.error(new Error("Transparency chunk must be after palette"));
          return;
        }
        if (data.length > this._palette.length) {
          this.error(new Error("More transparent colors than palette size"));
          return;
        }
        for (let i = 0; i < data.length; i++) {
          this._palette[i][3] = data[i];
        }
        this.palette(this._palette);
      }
      if (this._colorType === constants.COLORTYPE_GRAYSCALE) {
        this.transColor([data.readUInt16BE(0)]);
      }
      if (this._colorType === constants.COLORTYPE_COLOR) {
        this.transColor([
          data.readUInt16BE(0),
          data.readUInt16BE(2),
          data.readUInt16BE(4)
        ]);
      }
      this._handleChunkEnd();
    };
    Parser.prototype._handleGAMA = function(length) {
      this.read(length, this._parseGAMA.bind(this));
    };
    Parser.prototype._parseGAMA = function(data) {
      this._crc.write(data);
      this.gamma(data.readUInt32BE(0) / constants.GAMMA_DIVISION);
      this._handleChunkEnd();
    };
    Parser.prototype._handleIDAT = function(length) {
      if (!this._emittedHeadersFinished) {
        this._emittedHeadersFinished = true;
        this.headersFinished();
      }
      this.read(-length, this._parseIDAT.bind(this, length));
    };
    Parser.prototype._parseIDAT = function(length, data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR && this._palette.length === 0) {
        throw new Error("Expected palette not found");
      }
      this.inflateData(data);
      let leftOverLength = length - data.length;
      if (leftOverLength > 0) {
        this._handleIDAT(leftOverLength);
      } else {
        this._handleChunkEnd();
      }
    };
    Parser.prototype._handleIEND = function(length) {
      this.read(length, this._parseIEND.bind(this));
    };
    Parser.prototype._parseIEND = function(data) {
      this._crc.write(data);
      this._hasIEND = true;
      this._handleChunkEnd();
      if (this.finished) {
        this.finished();
      }
    };
  }
});

// node_modules/pngjs/lib/bitmapper.js
var require_bitmapper = __commonJS({
  "node_modules/pngjs/lib/bitmapper.js"(exports) {
    "use strict";
    var interlaceUtils = require_interlace();
    var pixelBppMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos === data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = 255;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 1 >= data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = data[rawPos + 1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 2 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = 255;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 3 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = data[rawPos + 3];
      }
    ];
    var pixelBppCustomMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = maxBit;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, pixelData, pxPos) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = pixelData[1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = maxBit;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, pixelData, pxPos) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = pixelData[3];
      }
    ];
    function bitRetriever(data, depth) {
      let leftOver = [];
      let i = 0;
      function split() {
        if (i === data.length) {
          throw new Error("Ran out of data");
        }
        let byte = data[i];
        i++;
        let byte8, byte7, byte6, byte5, byte4, byte3, byte2, byte1;
        switch (depth) {
          default:
            throw new Error("unrecognised depth");
          case 16:
            byte2 = data[i];
            i++;
            leftOver.push((byte << 8) + byte2);
            break;
          case 4:
            byte2 = byte & 15;
            byte1 = byte >> 4;
            leftOver.push(byte1, byte2);
            break;
          case 2:
            byte4 = byte & 3;
            byte3 = byte >> 2 & 3;
            byte2 = byte >> 4 & 3;
            byte1 = byte >> 6 & 3;
            leftOver.push(byte1, byte2, byte3, byte4);
            break;
          case 1:
            byte8 = byte & 1;
            byte7 = byte >> 1 & 1;
            byte6 = byte >> 2 & 1;
            byte5 = byte >> 3 & 1;
            byte4 = byte >> 4 & 1;
            byte3 = byte >> 5 & 1;
            byte2 = byte >> 6 & 1;
            byte1 = byte >> 7 & 1;
            leftOver.push(byte1, byte2, byte3, byte4, byte5, byte6, byte7, byte8);
            break;
        }
      }
      return {
        get: function(count) {
          while (leftOver.length < count) {
            split();
          }
          let returner = leftOver.slice(0, count);
          leftOver = leftOver.slice(count);
          return returner;
        },
        resetAfterLine: function() {
          leftOver.length = 0;
        },
        end: function() {
          if (i !== data.length) {
            throw new Error("extra data found");
          }
        }
      };
    }
    function mapImage8Bit(image, pxData, getPxPos, bpp, data, rawPos) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppMapper[bpp](pxData, data, pxPos, rawPos);
          rawPos += bpp;
        }
      }
      return rawPos;
    }
    function mapImageCustomBit(image, pxData, getPxPos, bpp, bits, maxBit) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pixelData = bits.get(bpp);
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppCustomMapper[bpp](pxData, pixelData, pxPos, maxBit);
        }
        bits.resetAfterLine();
      }
    }
    exports.dataToBitMap = function(data, bitmapInfo) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let depth = bitmapInfo.depth;
      let bpp = bitmapInfo.bpp;
      let interlace = bitmapInfo.interlace;
      let bits;
      if (depth !== 8) {
        bits = bitRetriever(data, depth);
      }
      let pxData;
      if (depth <= 8) {
        pxData = Buffer.alloc(width * height * 4);
      } else {
        pxData = new Uint16Array(width * height * 4);
      }
      let maxBit = Math.pow(2, depth) - 1;
      let rawPos = 0;
      let images;
      let getPxPos;
      if (interlace) {
        images = interlaceUtils.getImagePasses(width, height);
        getPxPos = interlaceUtils.getInterlaceIterator(width, height);
      } else {
        let nonInterlacedPxPos = 0;
        getPxPos = function() {
          let returner = nonInterlacedPxPos;
          nonInterlacedPxPos += 4;
          return returner;
        };
        images = [{ width, height }];
      }
      for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
        if (depth === 8) {
          rawPos = mapImage8Bit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            data,
            rawPos
          );
        } else {
          mapImageCustomBit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            bits,
            maxBit
          );
        }
      }
      if (depth === 8) {
        if (rawPos !== data.length) {
          throw new Error("extra data found");
        }
      } else {
        bits.end();
      }
      return pxData;
    };
  }
});

// node_modules/pngjs/lib/format-normaliser.js
var require_format_normaliser = __commonJS({
  "node_modules/pngjs/lib/format-normaliser.js"(exports, module) {
    "use strict";
    function dePalette(indata, outdata, width, height, palette) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let color = palette[indata[pxPos]];
          if (!color) {
            throw new Error("index " + indata[pxPos] + " not in palette");
          }
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = color[i];
          }
          pxPos += 4;
        }
      }
    }
    function replaceTransparentColor(indata, outdata, width, height, transColor) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let makeTrans = false;
          if (transColor.length === 1) {
            if (transColor[0] === indata[pxPos]) {
              makeTrans = true;
            }
          } else if (transColor[0] === indata[pxPos] && transColor[1] === indata[pxPos + 1] && transColor[2] === indata[pxPos + 2]) {
            makeTrans = true;
          }
          if (makeTrans) {
            for (let i = 0; i < 4; i++) {
              outdata[pxPos + i] = 0;
            }
          }
          pxPos += 4;
        }
      }
    }
    function scaleDepth(indata, outdata, width, height, depth) {
      let maxOutSample = 255;
      let maxInSample = Math.pow(2, depth) - 1;
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = Math.floor(
              indata[pxPos + i] * maxOutSample / maxInSample + 0.5
            );
          }
          pxPos += 4;
        }
      }
    }
    module.exports = function(indata, imageData) {
      let depth = imageData.depth;
      let width = imageData.width;
      let height = imageData.height;
      let colorType = imageData.colorType;
      let transColor = imageData.transColor;
      let palette = imageData.palette;
      let outdata = indata;
      if (colorType === 3) {
        dePalette(indata, outdata, width, height, palette);
      } else {
        if (transColor) {
          replaceTransparentColor(indata, outdata, width, height, transColor);
        }
        if (depth !== 8) {
          if (depth === 16) {
            outdata = Buffer.alloc(width * height * 4);
          }
          scaleDepth(indata, outdata, width, height, depth);
        }
      }
      return outdata;
    };
  }
});

// node_modules/pngjs/lib/parser-async.js
var require_parser_async = __commonJS({
  "node_modules/pngjs/lib/parser-async.js"(exports, module) {
    "use strict";
    var util = __require("util");
    var zlib = __require("zlib");
    var ChunkStream = require_chunkstream();
    var FilterAsync = require_filter_parse_async();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    var ParserAsync = module.exports = function(options) {
      ChunkStream.call(this);
      this._parser = new Parser(options, {
        read: this.read.bind(this),
        error: this._handleError.bind(this),
        metadata: this._handleMetaData.bind(this),
        gamma: this.emit.bind(this, "gamma"),
        palette: this._handlePalette.bind(this),
        transColor: this._handleTransColor.bind(this),
        finished: this._finished.bind(this),
        inflateData: this._inflateData.bind(this),
        simpleTransparency: this._simpleTransparency.bind(this),
        headersFinished: this._headersFinished.bind(this)
      });
      this._options = options;
      this.writable = true;
      this._parser.start();
    };
    util.inherits(ParserAsync, ChunkStream);
    ParserAsync.prototype._handleError = function(err) {
      this.emit("error", err);
      this.writable = false;
      this.destroy();
      if (this._inflate && this._inflate.destroy) {
        this._inflate.destroy();
      }
      if (this._filter) {
        this._filter.destroy();
        this._filter.on("error", function() {
        });
      }
      this.errord = true;
    };
    ParserAsync.prototype._inflateData = function(data) {
      if (!this._inflate) {
        if (this._bitmapInfo.interlace) {
          this._inflate = zlib.createInflate();
          this._inflate.on("error", this.emit.bind(this, "error"));
          this._filter.on("complete", this._complete.bind(this));
          this._inflate.pipe(this._filter);
        } else {
          let rowSize = (this._bitmapInfo.width * this._bitmapInfo.bpp * this._bitmapInfo.depth + 7 >> 3) + 1;
          let imageSize = rowSize * this._bitmapInfo.height;
          let chunkSize = Math.max(imageSize, zlib.Z_MIN_CHUNK);
          this._inflate = zlib.createInflate({ chunkSize });
          let leftToInflate = imageSize;
          let emitError = this.emit.bind(this, "error");
          this._inflate.on("error", function(err) {
            if (!leftToInflate) {
              return;
            }
            emitError(err);
          });
          this._filter.on("complete", this._complete.bind(this));
          let filterWrite = this._filter.write.bind(this._filter);
          this._inflate.on("data", function(chunk) {
            if (!leftToInflate) {
              return;
            }
            if (chunk.length > leftToInflate) {
              chunk = chunk.slice(0, leftToInflate);
            }
            leftToInflate -= chunk.length;
            filterWrite(chunk);
          });
          this._inflate.on("end", this._filter.end.bind(this._filter));
        }
      }
      this._inflate.write(data);
    };
    ParserAsync.prototype._handleMetaData = function(metaData) {
      this._metaData = metaData;
      this._bitmapInfo = Object.create(metaData);
      this._filter = new FilterAsync(this._bitmapInfo);
    };
    ParserAsync.prototype._handleTransColor = function(transColor) {
      this._bitmapInfo.transColor = transColor;
    };
    ParserAsync.prototype._handlePalette = function(palette) {
      this._bitmapInfo.palette = palette;
    };
    ParserAsync.prototype._simpleTransparency = function() {
      this._metaData.alpha = true;
    };
    ParserAsync.prototype._headersFinished = function() {
      this.emit("metadata", this._metaData);
    };
    ParserAsync.prototype._finished = function() {
      if (this.errord) {
        return;
      }
      if (!this._inflate) {
        this.emit("error", "No Inflate block");
      } else {
        this._inflate.end();
      }
    };
    ParserAsync.prototype._complete = function(filteredData) {
      if (this.errord) {
        return;
      }
      let normalisedBitmapData;
      try {
        let bitmapData = bitmapper.dataToBitMap(filteredData, this._bitmapInfo);
        normalisedBitmapData = formatNormaliser(bitmapData, this._bitmapInfo);
        bitmapData = null;
      } catch (ex) {
        this._handleError(ex);
        return;
      }
      this.emit("parsed", normalisedBitmapData);
    };
  }
});

// node_modules/pngjs/lib/bitpacker.js
var require_bitpacker = __commonJS({
  "node_modules/pngjs/lib/bitpacker.js"(exports, module) {
    "use strict";
    var constants = require_constants();
    module.exports = function(dataIn, width, height, options) {
      let outHasAlpha = [constants.COLORTYPE_COLOR_ALPHA, constants.COLORTYPE_ALPHA].indexOf(
        options.colorType
      ) !== -1;
      if (options.colorType === options.inputColorType) {
        let bigEndian = (function() {
          let buffer = new ArrayBuffer(2);
          new DataView(buffer).setInt16(
            0,
            256,
            true
            /* littleEndian */
          );
          return new Int16Array(buffer)[0] !== 256;
        })();
        if (options.bitDepth === 8 || options.bitDepth === 16 && bigEndian) {
          return dataIn;
        }
      }
      let data = options.bitDepth !== 16 ? dataIn : new Uint16Array(dataIn.buffer);
      let maxValue = 255;
      let inBpp = constants.COLORTYPE_TO_BPP_MAP[options.inputColorType];
      if (inBpp === 4 && !options.inputHasAlpha) {
        inBpp = 3;
      }
      let outBpp = constants.COLORTYPE_TO_BPP_MAP[options.colorType];
      if (options.bitDepth === 16) {
        maxValue = 65535;
        outBpp *= 2;
      }
      let outData = Buffer.alloc(width * height * outBpp);
      let inIndex = 0;
      let outIndex = 0;
      let bgColor = options.bgColor || {};
      if (bgColor.red === void 0) {
        bgColor.red = maxValue;
      }
      if (bgColor.green === void 0) {
        bgColor.green = maxValue;
      }
      if (bgColor.blue === void 0) {
        bgColor.blue = maxValue;
      }
      function getRGBA() {
        let red;
        let green;
        let blue;
        let alpha = maxValue;
        switch (options.inputColorType) {
          case constants.COLORTYPE_COLOR_ALPHA:
            alpha = data[inIndex + 3];
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_COLOR:
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_ALPHA:
            alpha = data[inIndex + 1];
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          case constants.COLORTYPE_GRAYSCALE:
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          default:
            throw new Error(
              "input color type:" + options.inputColorType + " is not supported at present"
            );
        }
        if (options.inputHasAlpha) {
          if (!outHasAlpha) {
            alpha /= maxValue;
            red = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.red + alpha * red), 0),
              maxValue
            );
            green = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.green + alpha * green), 0),
              maxValue
            );
            blue = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.blue + alpha * blue), 0),
              maxValue
            );
          }
        }
        return { red, green, blue, alpha };
      }
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let rgba = getRGBA(data, inIndex);
          switch (options.colorType) {
            case constants.COLORTYPE_COLOR_ALPHA:
            case constants.COLORTYPE_COLOR:
              if (options.bitDepth === 8) {
                outData[outIndex] = rgba.red;
                outData[outIndex + 1] = rgba.green;
                outData[outIndex + 2] = rgba.blue;
                if (outHasAlpha) {
                  outData[outIndex + 3] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(rgba.red, outIndex);
                outData.writeUInt16BE(rgba.green, outIndex + 2);
                outData.writeUInt16BE(rgba.blue, outIndex + 4);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 6);
                }
              }
              break;
            case constants.COLORTYPE_ALPHA:
            case constants.COLORTYPE_GRAYSCALE: {
              let grayscale = (rgba.red + rgba.green + rgba.blue) / 3;
              if (options.bitDepth === 8) {
                outData[outIndex] = grayscale;
                if (outHasAlpha) {
                  outData[outIndex + 1] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(grayscale, outIndex);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 2);
                }
              }
              break;
            }
            default:
              throw new Error("unrecognised color Type " + options.colorType);
          }
          inIndex += inBpp;
          outIndex += outBpp;
        }
      }
      return outData;
    };
  }
});

// node_modules/pngjs/lib/filter-pack.js
var require_filter_pack = __commonJS({
  "node_modules/pngjs/lib/filter-pack.js"(exports, module) {
    "use strict";
    var paethPredictor = require_paeth_predictor();
    function filterNone(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        rawData[rawPos + x] = pxData[pxPos + x];
      }
    }
    function filterSumNone(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let i = pxPos; i < length; i++) {
        sum += Math.abs(pxData[i]);
      }
      return sum;
    }
    function filterSub(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumSub(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterUp(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - up;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumUp(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let x = pxPos; x < length; x++) {
        let up = pxPos > 0 ? pxData[x - byteWidth] : 0;
        let val = pxData[x] - up;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterAvg(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumAvg(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterPaeth(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumPaeth(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        sum += Math.abs(val);
      }
      return sum;
    }
    var filters = {
      0: filterNone,
      1: filterSub,
      2: filterUp,
      3: filterAvg,
      4: filterPaeth
    };
    var filterSums = {
      0: filterSumNone,
      1: filterSumSub,
      2: filterSumUp,
      3: filterSumAvg,
      4: filterSumPaeth
    };
    module.exports = function(pxData, width, height, options, bpp) {
      let filterTypes;
      if (!("filterType" in options) || options.filterType === -1) {
        filterTypes = [0, 1, 2, 3, 4];
      } else if (typeof options.filterType === "number") {
        filterTypes = [options.filterType];
      } else {
        throw new Error("unrecognised filter types");
      }
      if (options.bitDepth === 16) {
        bpp *= 2;
      }
      let byteWidth = width * bpp;
      let rawPos = 0;
      let pxPos = 0;
      let rawData = Buffer.alloc((byteWidth + 1) * height);
      let sel = filterTypes[0];
      for (let y = 0; y < height; y++) {
        if (filterTypes.length > 1) {
          let min = Infinity;
          for (let i = 0; i < filterTypes.length; i++) {
            let sum = filterSums[filterTypes[i]](pxData, pxPos, byteWidth, bpp);
            if (sum < min) {
              sel = filterTypes[i];
              min = sum;
            }
          }
        }
        rawData[rawPos] = sel;
        rawPos++;
        filters[sel](pxData, pxPos, byteWidth, rawData, rawPos, bpp);
        rawPos += byteWidth;
        pxPos += byteWidth;
      }
      return rawData;
    };
  }
});

// node_modules/pngjs/lib/packer.js
var require_packer = __commonJS({
  "node_modules/pngjs/lib/packer.js"(exports, module) {
    "use strict";
    var constants = require_constants();
    var CrcStream = require_crc();
    var bitPacker = require_bitpacker();
    var filter = require_filter_pack();
    var zlib = __require("zlib");
    var Packer = module.exports = function(options) {
      this._options = options;
      options.deflateChunkSize = options.deflateChunkSize || 32 * 1024;
      options.deflateLevel = options.deflateLevel != null ? options.deflateLevel : 9;
      options.deflateStrategy = options.deflateStrategy != null ? options.deflateStrategy : 3;
      options.inputHasAlpha = options.inputHasAlpha != null ? options.inputHasAlpha : true;
      options.deflateFactory = options.deflateFactory || zlib.createDeflate;
      options.bitDepth = options.bitDepth || 8;
      options.colorType = typeof options.colorType === "number" ? options.colorType : constants.COLORTYPE_COLOR_ALPHA;
      options.inputColorType = typeof options.inputColorType === "number" ? options.inputColorType : constants.COLORTYPE_COLOR_ALPHA;
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.colorType) === -1) {
        throw new Error(
          "option color type:" + options.colorType + " is not supported at present"
        );
      }
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.inputColorType) === -1) {
        throw new Error(
          "option input color type:" + options.inputColorType + " is not supported at present"
        );
      }
      if (options.bitDepth !== 8 && options.bitDepth !== 16) {
        throw new Error(
          "option bit depth:" + options.bitDepth + " is not supported at present"
        );
      }
    };
    Packer.prototype.getDeflateOptions = function() {
      return {
        chunkSize: this._options.deflateChunkSize,
        level: this._options.deflateLevel,
        strategy: this._options.deflateStrategy
      };
    };
    Packer.prototype.createDeflate = function() {
      return this._options.deflateFactory(this.getDeflateOptions());
    };
    Packer.prototype.filterData = function(data, width, height) {
      let packedData = bitPacker(data, width, height, this._options);
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._options.colorType];
      let filteredData = filter(packedData, width, height, this._options, bpp);
      return filteredData;
    };
    Packer.prototype._packChunk = function(type, data) {
      let len = data ? data.length : 0;
      let buf = Buffer.alloc(len + 12);
      buf.writeUInt32BE(len, 0);
      buf.writeUInt32BE(type, 4);
      if (data) {
        data.copy(buf, 8);
      }
      buf.writeInt32BE(
        CrcStream.crc32(buf.slice(4, buf.length - 4)),
        buf.length - 4
      );
      return buf;
    };
    Packer.prototype.packGAMA = function(gamma) {
      let buf = Buffer.alloc(4);
      buf.writeUInt32BE(Math.floor(gamma * constants.GAMMA_DIVISION), 0);
      return this._packChunk(constants.TYPE_gAMA, buf);
    };
    Packer.prototype.packIHDR = function(width, height) {
      let buf = Buffer.alloc(13);
      buf.writeUInt32BE(width, 0);
      buf.writeUInt32BE(height, 4);
      buf[8] = this._options.bitDepth;
      buf[9] = this._options.colorType;
      buf[10] = 0;
      buf[11] = 0;
      buf[12] = 0;
      return this._packChunk(constants.TYPE_IHDR, buf);
    };
    Packer.prototype.packIDAT = function(data) {
      return this._packChunk(constants.TYPE_IDAT, data);
    };
    Packer.prototype.packIEND = function() {
      return this._packChunk(constants.TYPE_IEND, null);
    };
  }
});

// node_modules/pngjs/lib/packer-async.js
var require_packer_async = __commonJS({
  "node_modules/pngjs/lib/packer-async.js"(exports, module) {
    "use strict";
    var util = __require("util");
    var Stream = __require("stream");
    var constants = require_constants();
    var Packer = require_packer();
    var PackerAsync = module.exports = function(opt) {
      Stream.call(this);
      let options = opt || {};
      this._packer = new Packer(options);
      this._deflate = this._packer.createDeflate();
      this.readable = true;
    };
    util.inherits(PackerAsync, Stream);
    PackerAsync.prototype.pack = function(data, width, height, gamma) {
      this.emit("data", Buffer.from(constants.PNG_SIGNATURE));
      this.emit("data", this._packer.packIHDR(width, height));
      if (gamma) {
        this.emit("data", this._packer.packGAMA(gamma));
      }
      let filteredData = this._packer.filterData(data, width, height);
      this._deflate.on("error", this.emit.bind(this, "error"));
      this._deflate.on(
        "data",
        function(compressedData) {
          this.emit("data", this._packer.packIDAT(compressedData));
        }.bind(this)
      );
      this._deflate.on(
        "end",
        function() {
          this.emit("data", this._packer.packIEND());
          this.emit("end");
        }.bind(this)
      );
      this._deflate.end(filteredData);
    };
  }
});

// node_modules/pngjs/lib/sync-inflate.js
var require_sync_inflate = __commonJS({
  "node_modules/pngjs/lib/sync-inflate.js"(exports, module) {
    "use strict";
    var assert2 = __require("assert").ok;
    var zlib = __require("zlib");
    var util = __require("util");
    var kMaxLength = __require("buffer").kMaxLength;
    function Inflate(opts) {
      if (!(this instanceof Inflate)) {
        return new Inflate(opts);
      }
      if (opts && opts.chunkSize < zlib.Z_MIN_CHUNK) {
        opts.chunkSize = zlib.Z_MIN_CHUNK;
      }
      zlib.Inflate.call(this, opts);
      this._offset = this._offset === void 0 ? this._outOffset : this._offset;
      this._buffer = this._buffer || this._outBuffer;
      if (opts && opts.maxLength != null) {
        this._maxLength = opts.maxLength;
      }
    }
    function createInflate(opts) {
      return new Inflate(opts);
    }
    function _close(engine, callback) {
      if (callback) {
        process.nextTick(callback);
      }
      if (!engine._handle) {
        return;
      }
      engine._handle.close();
      engine._handle = null;
    }
    Inflate.prototype._processChunk = function(chunk, flushFlag, asyncCb) {
      if (typeof asyncCb === "function") {
        return zlib.Inflate._processChunk.call(this, chunk, flushFlag, asyncCb);
      }
      let self = this;
      let availInBefore = chunk && chunk.length;
      let availOutBefore = this._chunkSize - this._offset;
      let leftToInflate = this._maxLength;
      let inOff = 0;
      let buffers = [];
      let nread = 0;
      let error;
      this.on("error", function(err) {
        error = err;
      });
      function handleChunk(availInAfter, availOutAfter) {
        if (self._hadError) {
          return;
        }
        let have = availOutBefore - availOutAfter;
        assert2(have >= 0, "have should not go down");
        if (have > 0) {
          let out = self._buffer.slice(self._offset, self._offset + have);
          self._offset += have;
          if (out.length > leftToInflate) {
            out = out.slice(0, leftToInflate);
          }
          buffers.push(out);
          nread += out.length;
          leftToInflate -= out.length;
          if (leftToInflate === 0) {
            return false;
          }
        }
        if (availOutAfter === 0 || self._offset >= self._chunkSize) {
          availOutBefore = self._chunkSize;
          self._offset = 0;
          self._buffer = Buffer.allocUnsafe(self._chunkSize);
        }
        if (availOutAfter === 0) {
          inOff += availInBefore - availInAfter;
          availInBefore = availInAfter;
          return true;
        }
        return false;
      }
      assert2(this._handle, "zlib binding closed");
      let res;
      do {
        res = this._handle.writeSync(
          flushFlag,
          chunk,
          // in
          inOff,
          // in_off
          availInBefore,
          // in_len
          this._buffer,
          // out
          this._offset,
          //out_off
          availOutBefore
        );
        res = res || this._writeState;
      } while (!this._hadError && handleChunk(res[0], res[1]));
      if (this._hadError) {
        throw error;
      }
      if (nread >= kMaxLength) {
        _close(this);
        throw new RangeError(
          "Cannot create final Buffer. It would be larger than 0x" + kMaxLength.toString(16) + " bytes"
        );
      }
      let buf = Buffer.concat(buffers, nread);
      _close(this);
      return buf;
    };
    util.inherits(Inflate, zlib.Inflate);
    function zlibBufferSync(engine, buffer) {
      if (typeof buffer === "string") {
        buffer = Buffer.from(buffer);
      }
      if (!(buffer instanceof Buffer)) {
        throw new TypeError("Not a string or buffer");
      }
      let flushFlag = engine._finishFlushFlag;
      if (flushFlag == null) {
        flushFlag = zlib.Z_FINISH;
      }
      return engine._processChunk(buffer, flushFlag);
    }
    function inflateSync(buffer, opts) {
      return zlibBufferSync(new Inflate(opts), buffer);
    }
    module.exports = exports = inflateSync;
    exports.Inflate = Inflate;
    exports.createInflate = createInflate;
    exports.inflateSync = inflateSync;
  }
});

// node_modules/pngjs/lib/sync-reader.js
var require_sync_reader = __commonJS({
  "node_modules/pngjs/lib/sync-reader.js"(exports, module) {
    "use strict";
    var SyncReader = module.exports = function(buffer) {
      this._buffer = buffer;
      this._reads = [];
    };
    SyncReader.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
    };
    SyncReader.prototype.process = function() {
      while (this._reads.length > 0 && this._buffer.length) {
        let read = this._reads[0];
        if (this._buffer.length && (this._buffer.length >= read.length || read.allowLess)) {
          this._reads.shift();
          let buf = this._buffer;
          this._buffer = buf.slice(read.length);
          read.func.call(this, buf.slice(0, read.length));
        } else {
          break;
        }
      }
      if (this._reads.length > 0) {
        return new Error("There are some read requests waitng on finished stream");
      }
      if (this._buffer.length > 0) {
        return new Error("unrecognised content at end of stream");
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-sync.js
var require_filter_parse_sync = __commonJS({
  "node_modules/pngjs/lib/filter-parse-sync.js"(exports) {
    "use strict";
    var SyncReader = require_sync_reader();
    var Filter = require_filter_parse();
    exports.process = function(inBuffer, bitmapInfo) {
      let outBuffers = [];
      let reader = new SyncReader(inBuffer);
      let filter = new Filter(bitmapInfo, {
        read: reader.read.bind(reader),
        write: function(bufferPart) {
          outBuffers.push(bufferPart);
        },
        complete: function() {
        }
      });
      filter.start();
      reader.process();
      return Buffer.concat(outBuffers);
    };
  }
});

// node_modules/pngjs/lib/parser-sync.js
var require_parser_sync = __commonJS({
  "node_modules/pngjs/lib/parser-sync.js"(exports, module) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = __require("zlib");
    var inflateSync = require_sync_inflate();
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var SyncReader = require_sync_reader();
    var FilterSync = require_filter_parse_sync();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    module.exports = function(buffer, options) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let err;
      function handleError(_err_) {
        err = _err_;
      }
      let metaData;
      function handleMetaData(_metaData_) {
        metaData = _metaData_;
      }
      function handleTransColor(transColor) {
        metaData.transColor = transColor;
      }
      function handlePalette(palette) {
        metaData.palette = palette;
      }
      function handleSimpleTransparency() {
        metaData.alpha = true;
      }
      let gamma;
      function handleGamma(_gamma_) {
        gamma = _gamma_;
      }
      let inflateDataList = [];
      function handleInflateData(inflatedData2) {
        inflateDataList.push(inflatedData2);
      }
      let reader = new SyncReader(buffer);
      let parser = new Parser(options, {
        read: reader.read.bind(reader),
        error: handleError,
        metadata: handleMetaData,
        gamma: handleGamma,
        palette: handlePalette,
        transColor: handleTransColor,
        inflateData: handleInflateData,
        simpleTransparency: handleSimpleTransparency
      });
      parser.start();
      reader.process();
      if (err) {
        throw err;
      }
      let inflateData = Buffer.concat(inflateDataList);
      inflateDataList.length = 0;
      let inflatedData;
      if (metaData.interlace) {
        inflatedData = zlib.inflateSync(inflateData);
      } else {
        let rowSize = (metaData.width * metaData.bpp * metaData.depth + 7 >> 3) + 1;
        let imageSize = rowSize * metaData.height;
        inflatedData = inflateSync(inflateData, {
          chunkSize: imageSize,
          maxLength: imageSize
        });
      }
      inflateData = null;
      if (!inflatedData || !inflatedData.length) {
        throw new Error("bad png - invalid inflate data response");
      }
      let unfilteredData = FilterSync.process(inflatedData, metaData);
      inflateData = null;
      let bitmapData = bitmapper.dataToBitMap(unfilteredData, metaData);
      unfilteredData = null;
      let normalisedBitmapData = formatNormaliser(bitmapData, metaData);
      metaData.data = normalisedBitmapData;
      metaData.gamma = gamma || 0;
      return metaData;
    };
  }
});

// node_modules/pngjs/lib/packer-sync.js
var require_packer_sync = __commonJS({
  "node_modules/pngjs/lib/packer-sync.js"(exports, module) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = __require("zlib");
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var constants = require_constants();
    var Packer = require_packer();
    module.exports = function(metaData, opt) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let options = opt || {};
      let packer = new Packer(options);
      let chunks = [];
      chunks.push(Buffer.from(constants.PNG_SIGNATURE));
      chunks.push(packer.packIHDR(metaData.width, metaData.height));
      if (metaData.gamma) {
        chunks.push(packer.packGAMA(metaData.gamma));
      }
      let filteredData = packer.filterData(
        metaData.data,
        metaData.width,
        metaData.height
      );
      let compressedData = zlib.deflateSync(
        filteredData,
        packer.getDeflateOptions()
      );
      filteredData = null;
      if (!compressedData || !compressedData.length) {
        throw new Error("bad png - invalid compressed data response");
      }
      chunks.push(packer.packIDAT(compressedData));
      chunks.push(packer.packIEND());
      return Buffer.concat(chunks);
    };
  }
});

// node_modules/pngjs/lib/png-sync.js
var require_png_sync = __commonJS({
  "node_modules/pngjs/lib/png-sync.js"(exports) {
    "use strict";
    var parse = require_parser_sync();
    var pack = require_packer_sync();
    exports.read = function(buffer, options) {
      return parse(buffer, options || {});
    };
    exports.write = function(png, options) {
      return pack(png, options);
    };
  }
});

// node_modules/pngjs/lib/png.js
var require_png = __commonJS({
  "node_modules/pngjs/lib/png.js"(exports) {
    "use strict";
    var util = __require("util");
    var Stream = __require("stream");
    var Parser = require_parser_async();
    var Packer = require_packer_async();
    var PNGSync = require_png_sync();
    var PNG = exports.PNG = function(options) {
      Stream.call(this);
      options = options || {};
      this.width = options.width | 0;
      this.height = options.height | 0;
      this.data = this.width > 0 && this.height > 0 ? Buffer.alloc(4 * this.width * this.height) : null;
      if (options.fill && this.data) {
        this.data.fill(0);
      }
      this.gamma = 0;
      this.readable = this.writable = true;
      this._parser = new Parser(options);
      this._parser.on("error", this.emit.bind(this, "error"));
      this._parser.on("close", this._handleClose.bind(this));
      this._parser.on("metadata", this._metadata.bind(this));
      this._parser.on("gamma", this._gamma.bind(this));
      this._parser.on(
        "parsed",
        function(data) {
          this.data = data;
          this.emit("parsed", data);
        }.bind(this)
      );
      this._packer = new Packer(options);
      this._packer.on("data", this.emit.bind(this, "data"));
      this._packer.on("end", this.emit.bind(this, "end"));
      this._parser.on("close", this._handleClose.bind(this));
      this._packer.on("error", this.emit.bind(this, "error"));
    };
    util.inherits(PNG, Stream);
    PNG.sync = PNGSync;
    PNG.prototype.pack = function() {
      if (!this.data || !this.data.length) {
        this.emit("error", "No data provided");
        return this;
      }
      process.nextTick(
        function() {
          this._packer.pack(this.data, this.width, this.height, this.gamma);
        }.bind(this)
      );
      return this;
    };
    PNG.prototype.parse = function(data, callback) {
      if (callback) {
        let onParsed, onError;
        onParsed = function(parsedData) {
          this.removeListener("error", onError);
          this.data = parsedData;
          callback(null, this);
        }.bind(this);
        onError = function(err) {
          this.removeListener("parsed", onParsed);
          callback(err, null);
        }.bind(this);
        this.once("parsed", onParsed);
        this.once("error", onError);
      }
      this.end(data);
      return this;
    };
    PNG.prototype.write = function(data) {
      this._parser.write(data);
      return true;
    };
    PNG.prototype.end = function(data) {
      this._parser.end(data);
    };
    PNG.prototype._metadata = function(metadata) {
      this.width = metadata.width;
      this.height = metadata.height;
      this.emit("metadata", metadata);
    };
    PNG.prototype._gamma = function(gamma) {
      this.gamma = gamma;
    };
    PNG.prototype._handleClose = function() {
      if (!this._parser.writable && !this._packer.readable) {
        this.emit("close");
      }
    };
    PNG.bitblt = function(src, dst, srcX, srcY, width, height, deltaX, deltaY) {
      srcX |= 0;
      srcY |= 0;
      width |= 0;
      height |= 0;
      deltaX |= 0;
      deltaY |= 0;
      if (srcX > src.width || srcY > src.height || srcX + width > src.width || srcY + height > src.height) {
        throw new Error("bitblt reading outside image");
      }
      if (deltaX > dst.width || deltaY > dst.height || deltaX + width > dst.width || deltaY + height > dst.height) {
        throw new Error("bitblt writing outside image");
      }
      for (let y = 0; y < height; y++) {
        src.data.copy(
          dst.data,
          (deltaY + y) * dst.width + deltaX << 2,
          (srcY + y) * src.width + srcX << 2,
          (srcY + y) * src.width + srcX + width << 2
        );
      }
    };
    PNG.prototype.bitblt = function(dst, srcX, srcY, width, height, deltaX, deltaY) {
      PNG.bitblt(this, dst, srcX, srcY, width, height, deltaX, deltaY);
      return this;
    };
    PNG.adjustGamma = function(src) {
      if (src.gamma) {
        for (let y = 0; y < src.height; y++) {
          for (let x = 0; x < src.width; x++) {
            let idx = src.width * y + x << 2;
            for (let i = 0; i < 3; i++) {
              let sample = src.data[idx + i] / 255;
              sample = Math.pow(sample, 1 / 2.2 / src.gamma);
              src.data[idx + i] = Math.round(sample * 255);
            }
          }
        }
        src.gamma = 0;
      }
    };
    PNG.prototype.adjustGamma = function() {
      PNG.adjustGamma(this);
    };
  }
});

// node_modules/qrcode/lib/renderer/utils.js
var require_utils2 = __commonJS({
  "node_modules/qrcode/lib/renderer/utils.js"(exports) {
    function hex2rgba(hex) {
      if (typeof hex === "number") {
        hex = hex.toString();
      }
      if (typeof hex !== "string") {
        throw new Error("Color should be defined as hex string");
      }
      let hexCode = hex.slice().replace("#", "").split("");
      if (hexCode.length < 3 || hexCode.length === 5 || hexCode.length > 8) {
        throw new Error("Invalid hex color: " + hex);
      }
      if (hexCode.length === 3 || hexCode.length === 4) {
        hexCode = Array.prototype.concat.apply([], hexCode.map(function(c) {
          return [c, c];
        }));
      }
      if (hexCode.length === 6) hexCode.push("F", "F");
      const hexValue = parseInt(hexCode.join(""), 16);
      return {
        r: hexValue >> 24 & 255,
        g: hexValue >> 16 & 255,
        b: hexValue >> 8 & 255,
        a: hexValue & 255,
        hex: "#" + hexCode.slice(0, 6).join("")
      };
    }
    exports.getOptions = function getOptions(options) {
      if (!options) options = {};
      if (!options.color) options.color = {};
      const margin = typeof options.margin === "undefined" || options.margin === null || options.margin < 0 ? 4 : options.margin;
      const width = options.width && options.width >= 21 ? options.width : void 0;
      const scale = options.scale || 4;
      return {
        width,
        scale: width ? 4 : scale,
        margin,
        color: {
          dark: hex2rgba(options.color.dark || "#000000ff"),
          light: hex2rgba(options.color.light || "#ffffffff")
        },
        type: options.type,
        rendererOpts: options.rendererOpts || {}
      };
    };
    exports.getScale = function getScale(qrSize, opts) {
      return opts.width && opts.width >= qrSize + opts.margin * 2 ? opts.width / (qrSize + opts.margin * 2) : opts.scale;
    };
    exports.getImageWidth = function getImageWidth(qrSize, opts) {
      const scale = exports.getScale(qrSize, opts);
      return Math.floor((qrSize + opts.margin * 2) * scale);
    };
    exports.qrToImageData = function qrToImageData(imgData, qr, opts) {
      const size = qr.modules.size;
      const data = qr.modules.data;
      const scale = exports.getScale(size, opts);
      const symbolSize = Math.floor((size + opts.margin * 2) * scale);
      const scaledMargin = opts.margin * scale;
      const palette = [opts.color.light, opts.color.dark];
      for (let i = 0; i < symbolSize; i++) {
        for (let j = 0; j < symbolSize; j++) {
          let posDst = (i * symbolSize + j) * 4;
          let pxColor = opts.color.light;
          if (i >= scaledMargin && j >= scaledMargin && i < symbolSize - scaledMargin && j < symbolSize - scaledMargin) {
            const iSrc = Math.floor((i - scaledMargin) / scale);
            const jSrc = Math.floor((j - scaledMargin) / scale);
            pxColor = palette[data[iSrc * size + jSrc] ? 1 : 0];
          }
          imgData[posDst++] = pxColor.r;
          imgData[posDst++] = pxColor.g;
          imgData[posDst++] = pxColor.b;
          imgData[posDst] = pxColor.a;
        }
      }
    };
  }
});

// node_modules/qrcode/lib/renderer/png.js
var require_png2 = __commonJS({
  "node_modules/qrcode/lib/renderer/png.js"(exports) {
    var fs = __require("fs");
    var PNG = require_png().PNG;
    var Utils = require_utils2();
    exports.render = function render(qrData, options) {
      const opts = Utils.getOptions(options);
      const pngOpts = opts.rendererOpts;
      const size = Utils.getImageWidth(qrData.modules.size, opts);
      pngOpts.width = size;
      pngOpts.height = size;
      const pngImage = new PNG(pngOpts);
      Utils.qrToImageData(pngImage.data, qrData, opts);
      return pngImage;
    };
    exports.renderToDataURL = function renderToDataURL(qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      exports.renderToBuffer(qrData, options, function(err, output) {
        if (err) cb(err);
        let url = "data:image/png;base64,";
        url += output.toString("base64");
        cb(null, url);
      });
    };
    exports.renderToBuffer = function renderToBuffer(qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      const png = exports.render(qrData, options);
      const buffer = [];
      png.on("error", cb);
      png.on("data", function(data) {
        buffer.push(data);
      });
      png.on("end", function() {
        cb(null, Buffer.concat(buffer));
      });
      png.pack();
    };
    exports.renderToFile = function renderToFile(path, qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      let called = false;
      const done = (...args) => {
        if (called) return;
        called = true;
        cb.apply(null, args);
      };
      const stream = fs.createWriteStream(path);
      stream.on("error", done);
      stream.on("close", done);
      exports.renderToFileStream(stream, qrData, options);
    };
    exports.renderToFileStream = function renderToFileStream(stream, qrData, options) {
      const png = exports.render(qrData, options);
      png.pack().pipe(stream);
    };
  }
});

// node_modules/qrcode/lib/renderer/utf8.js
var require_utf8 = __commonJS({
  "node_modules/qrcode/lib/renderer/utf8.js"(exports) {
    var Utils = require_utils2();
    var BLOCK_CHAR = {
      WW: " ",
      WB: "\u2584",
      BB: "\u2588",
      BW: "\u2580"
    };
    var INVERTED_BLOCK_CHAR = {
      BB: " ",
      BW: "\u2584",
      WW: "\u2588",
      WB: "\u2580"
    };
    function getBlockChar(top, bottom, blocks) {
      if (top && bottom) return blocks.BB;
      if (top && !bottom) return blocks.BW;
      if (!top && bottom) return blocks.WB;
      return blocks.WW;
    }
    exports.render = function(qrData, options, cb) {
      const opts = Utils.getOptions(options);
      let blocks = BLOCK_CHAR;
      if (opts.color.dark.hex === "#ffffff" || opts.color.light.hex === "#000000") {
        blocks = INVERTED_BLOCK_CHAR;
      }
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      let output = "";
      let hMargin = Array(size + opts.margin * 2 + 1).join(blocks.WW);
      hMargin = Array(opts.margin / 2 + 1).join(hMargin + "\n");
      const vMargin = Array(opts.margin + 1).join(blocks.WW);
      output += hMargin;
      for (let i = 0; i < size; i += 2) {
        output += vMargin;
        for (let j = 0; j < size; j++) {
          const topModule = data[i * size + j];
          const bottomModule = data[(i + 1) * size + j];
          output += getBlockChar(topModule, bottomModule, blocks);
        }
        output += vMargin + "\n";
      }
      output += hMargin.slice(0, -1);
      if (typeof cb === "function") {
        cb(null, output);
      }
      return output;
    };
    exports.renderToFile = function renderToFile(path, qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      const fs = __require("fs");
      const utf8 = exports.render(qrData, options);
      fs.writeFile(path, utf8, cb);
    };
  }
});

// node_modules/qrcode/lib/renderer/terminal/terminal.js
var require_terminal = __commonJS({
  "node_modules/qrcode/lib/renderer/terminal/terminal.js"(exports) {
    exports.render = function(qrData, options, cb) {
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const black = "\x1B[40m  \x1B[0m";
      const white = "\x1B[47m  \x1B[0m";
      let output = "";
      const hMargin = Array(size + 3).join(white);
      const vMargin = Array(2).join(white);
      output += hMargin + "\n";
      for (let i = 0; i < size; ++i) {
        output += white;
        for (let j = 0; j < size; j++) {
          output += data[i * size + j] ? black : white;
        }
        output += vMargin + "\n";
      }
      output += hMargin + "\n";
      if (typeof cb === "function") {
        cb(null, output);
      }
      return output;
    };
  }
});

// node_modules/qrcode/lib/renderer/terminal/terminal-small.js
var require_terminal_small = __commonJS({
  "node_modules/qrcode/lib/renderer/terminal/terminal-small.js"(exports) {
    var backgroundWhite = "\x1B[47m";
    var backgroundBlack = "\x1B[40m";
    var foregroundWhite = "\x1B[37m";
    var foregroundBlack = "\x1B[30m";
    var reset = "\x1B[0m";
    var lineSetupNormal = backgroundWhite + foregroundBlack;
    var lineSetupInverse = backgroundBlack + foregroundWhite;
    var createPalette = function(lineSetup, foregroundWhite2, foregroundBlack2) {
      return {
        // 1 ... white, 2 ... black, 0 ... transparent (default)
        "00": reset + " " + lineSetup,
        "01": reset + foregroundWhite2 + "\u2584" + lineSetup,
        "02": reset + foregroundBlack2 + "\u2584" + lineSetup,
        10: reset + foregroundWhite2 + "\u2580" + lineSetup,
        11: " ",
        12: "\u2584",
        20: reset + foregroundBlack2 + "\u2580" + lineSetup,
        21: "\u2580",
        22: "\u2588"
      };
    };
    var mkCodePixel = function(modules, size, x, y) {
      const sizePlus = size + 1;
      if (x >= sizePlus || y >= sizePlus || y < -1 || x < -1) return "0";
      if (x >= size || y >= size || y < 0 || x < 0) return "1";
      const idx = y * size + x;
      return modules[idx] ? "2" : "1";
    };
    var mkCode = function(modules, size, x, y) {
      return mkCodePixel(modules, size, x, y) + mkCodePixel(modules, size, x, y + 1);
    };
    exports.render = function(qrData, options, cb) {
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const inverse = !!(options && options.inverse);
      const lineSetup = options && options.inverse ? lineSetupInverse : lineSetupNormal;
      const white = inverse ? foregroundBlack : foregroundWhite;
      const black = inverse ? foregroundWhite : foregroundBlack;
      const palette = createPalette(lineSetup, white, black);
      const newLine = reset + "\n" + lineSetup;
      let output = lineSetup;
      for (let y = -1; y < size + 1; y += 2) {
        for (let x = -1; x < size; x++) {
          output += palette[mkCode(data, size, x, y)];
        }
        output += palette[mkCode(data, size, size, y)] + newLine;
      }
      output += reset;
      if (typeof cb === "function") {
        cb(null, output);
      }
      return output;
    };
  }
});

// node_modules/qrcode/lib/renderer/terminal.js
var require_terminal2 = __commonJS({
  "node_modules/qrcode/lib/renderer/terminal.js"(exports) {
    var big = require_terminal();
    var small = require_terminal_small();
    exports.render = function(qrData, options, cb) {
      if (options && options.small) {
        return small.render(qrData, options, cb);
      }
      return big.render(qrData, options, cb);
    };
  }
});

// node_modules/qrcode/lib/renderer/svg-tag.js
var require_svg_tag = __commonJS({
  "node_modules/qrcode/lib/renderer/svg-tag.js"(exports) {
    var Utils = require_utils2();
    function getColorAttrib(color, attrib) {
      const alpha = color.a / 255;
      const str = attrib + '="' + color.hex + '"';
      return alpha < 1 ? str + " " + attrib + '-opacity="' + alpha.toFixed(2).slice(1) + '"' : str;
    }
    function svgCmd(cmd, x, y) {
      let str = cmd + x;
      if (typeof y !== "undefined") str += " " + y;
      return str;
    }
    function qrToPath(data, size, margin) {
      let path = "";
      let moveBy = 0;
      let newRow = false;
      let lineLength = 0;
      for (let i = 0; i < data.length; i++) {
        const col = Math.floor(i % size);
        const row = Math.floor(i / size);
        if (!col && !newRow) newRow = true;
        if (data[i]) {
          lineLength++;
          if (!(i > 0 && col > 0 && data[i - 1])) {
            path += newRow ? svgCmd("M", col + margin, 0.5 + row + margin) : svgCmd("m", moveBy, 0);
            moveBy = 0;
            newRow = false;
          }
          if (!(col + 1 < size && data[i + 1])) {
            path += svgCmd("h", lineLength);
            lineLength = 0;
          }
        } else {
          moveBy++;
        }
      }
      return path;
    }
    exports.render = function render(qrData, options, cb) {
      const opts = Utils.getOptions(options);
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const qrcodesize = size + opts.margin * 2;
      const bg = !opts.color.light.a ? "" : "<path " + getColorAttrib(opts.color.light, "fill") + ' d="M0 0h' + qrcodesize + "v" + qrcodesize + 'H0z"/>';
      const path = "<path " + getColorAttrib(opts.color.dark, "stroke") + ' d="' + qrToPath(data, size, opts.margin) + '"/>';
      const viewBox = 'viewBox="0 0 ' + qrcodesize + " " + qrcodesize + '"';
      const width = !opts.width ? "" : 'width="' + opts.width + '" height="' + opts.width + '" ';
      const svgTag = '<svg xmlns="http://www.w3.org/2000/svg" ' + width + viewBox + ' shape-rendering="crispEdges">' + bg + path + "</svg>\n";
      if (typeof cb === "function") {
        cb(null, svgTag);
      }
      return svgTag;
    };
  }
});

// node_modules/qrcode/lib/renderer/svg.js
var require_svg = __commonJS({
  "node_modules/qrcode/lib/renderer/svg.js"(exports) {
    var svgTagRenderer = require_svg_tag();
    exports.render = svgTagRenderer.render;
    exports.renderToFile = function renderToFile(path, qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      const fs = __require("fs");
      const svgTag = exports.render(qrData, options);
      const xmlStr = '<?xml version="1.0" encoding="utf-8"?><!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">' + svgTag;
      fs.writeFile(path, xmlStr, cb);
    };
  }
});

// node_modules/qrcode/lib/renderer/canvas.js
var require_canvas = __commonJS({
  "node_modules/qrcode/lib/renderer/canvas.js"(exports) {
    var Utils = require_utils2();
    function clearCanvas(ctx, canvas, size) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!canvas.style) canvas.style = {};
      canvas.height = size;
      canvas.width = size;
      canvas.style.height = size + "px";
      canvas.style.width = size + "px";
    }
    function getCanvasElement() {
      try {
        return document.createElement("canvas");
      } catch (e) {
        throw new Error("You need to specify a canvas element");
      }
    }
    exports.render = function render(qrData, canvas, options) {
      let opts = options;
      let canvasEl = canvas;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!canvas) {
        canvasEl = getCanvasElement();
      }
      opts = Utils.getOptions(opts);
      const size = Utils.getImageWidth(qrData.modules.size, opts);
      const ctx = canvasEl.getContext("2d");
      const image = ctx.createImageData(size, size);
      Utils.qrToImageData(image.data, qrData, opts);
      clearCanvas(ctx, canvasEl, size);
      ctx.putImageData(image, 0, 0);
      return canvasEl;
    };
    exports.renderToDataURL = function renderToDataURL(qrData, canvas, options) {
      let opts = options;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!opts) opts = {};
      const canvasEl = exports.render(qrData, canvas, opts);
      const type = opts.type || "image/png";
      const rendererOpts = opts.rendererOpts || {};
      return canvasEl.toDataURL(type, rendererOpts.quality);
    };
  }
});

// node_modules/qrcode/lib/browser.js
var require_browser = __commonJS({
  "node_modules/qrcode/lib/browser.js"(exports) {
    var canPromise = require_can_promise();
    var QRCode2 = require_qrcode();
    var CanvasRenderer = require_canvas();
    var SvgRenderer = require_svg_tag();
    function renderCanvas(renderFunc, canvas, text, opts, cb) {
      const args = [].slice.call(arguments, 1);
      const argsNum = args.length;
      const isLastArgCb = typeof args[argsNum - 1] === "function";
      if (!isLastArgCb && !canPromise()) {
        throw new Error("Callback required as last argument");
      }
      if (isLastArgCb) {
        if (argsNum < 2) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 2) {
          cb = text;
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 3) {
          if (canvas.getContext && typeof cb === "undefined") {
            cb = opts;
            opts = void 0;
          } else {
            cb = opts;
            opts = text;
            text = canvas;
            canvas = void 0;
          }
        }
      } else {
        if (argsNum < 1) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 1) {
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 2 && !canvas.getContext) {
          opts = text;
          text = canvas;
          canvas = void 0;
        }
        return new Promise(function(resolve, reject) {
          try {
            const data = QRCode2.create(text, opts);
            resolve(renderFunc(data, canvas, opts));
          } catch (e) {
            reject(e);
          }
        });
      }
      try {
        const data = QRCode2.create(text, opts);
        cb(null, renderFunc(data, canvas, opts));
      } catch (e) {
        cb(e);
      }
    }
    exports.create = QRCode2.create;
    exports.toCanvas = renderCanvas.bind(null, CanvasRenderer.render);
    exports.toDataURL = renderCanvas.bind(null, CanvasRenderer.renderToDataURL);
    exports.toString = renderCanvas.bind(null, function(data, _, opts) {
      return SvgRenderer.render(data, opts);
    });
  }
});

// node_modules/qrcode/lib/server.js
var require_server = __commonJS({
  "node_modules/qrcode/lib/server.js"(exports) {
    var canPromise = require_can_promise();
    var QRCode2 = require_qrcode();
    var PngRenderer = require_png2();
    var Utf8Renderer = require_utf8();
    var TerminalRenderer = require_terminal2();
    var SvgRenderer = require_svg();
    function checkParams(text, opts, cb) {
      if (typeof text === "undefined") {
        throw new Error("String required as first argument");
      }
      if (typeof cb === "undefined") {
        cb = opts;
        opts = {};
      }
      if (typeof cb !== "function") {
        if (!canPromise()) {
          throw new Error("Callback required as last argument");
        } else {
          opts = cb || {};
          cb = null;
        }
      }
      return {
        opts,
        cb
      };
    }
    function getTypeFromFilename(path) {
      return path.slice((path.lastIndexOf(".") - 1 >>> 0) + 2).toLowerCase();
    }
    function getRendererFromType(type) {
      switch (type) {
        case "svg":
          return SvgRenderer;
        case "txt":
        case "utf8":
          return Utf8Renderer;
        case "png":
        case "image/png":
        default:
          return PngRenderer;
      }
    }
    function getStringRendererFromType(type) {
      switch (type) {
        case "svg":
          return SvgRenderer;
        case "terminal":
          return TerminalRenderer;
        case "utf8":
        default:
          return Utf8Renderer;
      }
    }
    function render(renderFunc, text, params) {
      if (!params.cb) {
        return new Promise(function(resolve, reject) {
          try {
            const data = QRCode2.create(text, params.opts);
            return renderFunc(data, params.opts, function(err, data2) {
              return err ? reject(err) : resolve(data2);
            });
          } catch (e) {
            reject(e);
          }
        });
      }
      try {
        const data = QRCode2.create(text, params.opts);
        return renderFunc(data, params.opts, params.cb);
      } catch (e) {
        params.cb(e);
      }
    }
    exports.create = QRCode2.create;
    exports.toCanvas = require_browser().toCanvas;
    exports.toString = function toString(text, opts, cb) {
      const params = checkParams(text, opts, cb);
      const type = params.opts ? params.opts.type : void 0;
      const renderer = getStringRendererFromType(type);
      return render(renderer.render, text, params);
    };
    exports.toDataURL = function toDataURL(text, opts, cb) {
      const params = checkParams(text, opts, cb);
      const renderer = getRendererFromType(params.opts.type);
      return render(renderer.renderToDataURL, text, params);
    };
    exports.toBuffer = function toBuffer(text, opts, cb) {
      const params = checkParams(text, opts, cb);
      const renderer = getRendererFromType(params.opts.type);
      return render(renderer.renderToBuffer, text, params);
    };
    exports.toFile = function toFile(path, text, opts, cb) {
      if (typeof path !== "string" || !(typeof text === "string" || typeof text === "object")) {
        throw new Error("Invalid argument");
      }
      if (arguments.length < 3 && !canPromise()) {
        throw new Error("Too few arguments provided");
      }
      const params = checkParams(text, opts, cb);
      const type = params.opts.type || getTypeFromFilename(path);
      const renderer = getRendererFromType(type);
      const renderToFile = renderer.renderToFile.bind(null, path);
      return render(renderToFile, text, params);
    };
    exports.toFileStream = function toFileStream(stream, text, opts) {
      if (arguments.length < 2) {
        throw new Error("Too few arguments provided");
      }
      const params = checkParams(text, opts, stream.emit.bind(stream, "error"));
      const renderer = getRendererFromType("png");
      const renderToFileStream = renderer.renderToFileStream.bind(null, stream);
      render(renderToFileStream, text, params);
    };
  }
});

// node_modules/qrcode/lib/index.js
var require_lib = __commonJS({
  "node_modules/qrcode/lib/index.js"(exports, module) {
    module.exports = require_server();
  }
});

// scripts/verify-data.ts
import assert from "node:assert/strict";

// src/data/blocks.ts
var DIAGNOSTIC_BLOCKS = [
  {
    id: "nao-gela",
    code: "B01",
    title: "Nao Gela ou Gela Pouco",
    shortTitle: "Nao Gela",
    description: "Baixo rendimento termico, falta/excesso de fluido, restricao, sujeira e falha de compressao.",
    accentColor: "#0ea5e9"
  },
  {
    id: "nao-liga",
    code: "B02",
    title: "Nao Liga ou Desliga Sozinho",
    shortTitle: "Nao Liga",
    description: "Unidade inerte, display apagado, desarme por protecao termica e desligamento intermitente.",
    accentColor: "#ef4444"
  },
  {
    id: "eletrica",
    code: "B03",
    title: "Parte Eletrica e Motores",
    shortTitle: "Eletrica",
    description: "Disjuntor desarmando, capacitores, contatoras, cabos de interligacao e motores ventiladores.",
    accentColor: "#f59e0b"
  },
  {
    id: "agua-gelo",
    code: "B04",
    title: "Agua, Dreno e Congelamento",
    shortTitle: "Agua e Gelo",
    description: "Vazamento na parede, gotejamento, sudacao de tubulacao e bloqueio de gelo na serpentina.",
    accentColor: "#06b6d4"
  },
  {
    id: "ruidos",
    code: "B05",
    title: "Ruidos e Vibracoes",
    shortTitle: "Ruidos",
    description: "Turbina desbalanceada, mancal, helice, carcaca vibrando, calco hidraulico e compressor.",
    accentColor: "#8b5cf6"
  },
  {
    id: "comando",
    code: "B06",
    title: "Comando, Sensores e Controle",
    shortTitle: "Comando",
    description: "Controle remoto, placa receptora, sensores NTC fora da curva, aletas swing e Wi-Fi.",
    accentColor: "#10b981"
  },
  {
    id: "codigos",
    code: "B07",
    title: "Codigos de Erro e Protecoes",
    shortTitle: "Codigos",
    description: "Interpretacao de falhas de comunicacao, sensores, sobrecorrente, zero-cross e falsos alarmes.",
    accentColor: "#ec4899"
  },
  {
    id: "inverter",
    code: "B08",
    title: "Sistema e Placa Inverter",
    shortTitle: "Inverter",
    description: "Modulo IPM, ponte retificadora, barramento DC, PTC, reator PFC, BLDC 5 fios e valvula EEV.",
    accentColor: "#3b82f6"
  },
  {
    id: "instalacao",
    code: "B09",
    title: "Erros de Instalacao",
    shortTitle: "Instalacao",
    description: "Tubulacao curta, estrangulamento, vacuo deficiente, microvazamento em flange e recirculacao.",
    accentColor: "#f97316"
  },
  {
    id: "comercial-vrf",
    code: "B10",
    title: "Cassete, Piso-Teto, Multi, ACJ e VRF",
    shortTitle: "Comercial/VRF",
    description: "Bomba de dreno, trifasico com inversao de fase, conflito de modo Multi Split, ACJ e fundamentos VRF.",
    accentColor: "#14b8a6"
  }
];
var BRAND_OPTIONS = [
  "Midea / Springer / Carrier",
  "LG",
  "Samsung",
  "Daikin",
  "Fujitsu",
  "Gree",
  "Elgin",
  "Consul",
  "Electrolux",
  "TCL",
  "Agratto",
  "Philco",
  "Hitachi",
  "York"
];

// src/data/cards/block01NaoGela.ts
var BLOCK_01_CARDS = [
  {
    id: "D-001",
    blockId: "nao-gela",
    title: "Ar sai frio, mas ambiente nao esfria",
    subtitle: "Insuflamento gelado na saida, porem o comodo permanece quente apos 30 min",
    system: "Refrigeracao / Carga Termica",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Termometro digital", "Trena / Medicao de area", "Alicate amperimetro"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Capacidade (BTU/h) subdimensionada para o ambiente", probabilityPct: 45, level: "MUITO COMUM", detail: "Insolacao direta, pe-direito alto, muitas pessoas ou equipamentos geram carga termica acima da capacidade da maquina." },
      { rank: 2, title: "Baixa vazao de ar por filtro ou turbina suja", probabilityPct: 30, level: "MUITO COMUM", detail: "Ar sai frio porque passa devagar pela serpentina, mas nao ha volume (CFM) para trocar calor no ambiente." },
      { rank: 3, title: "Portas/janelas abertas ou perda termica por vidro", probabilityPct: 15, level: "COMUM", detail: "Infiltracao continua de ar quente externo impede a queda de temperatura." },
      { rank: 4, title: "Carga de fluido levemente baixa ou Inverter limitado", probabilityPct: 10, level: "MENOS COMUM", detail: "Equipamento trabalha em rotacao reduzida por protecao termica ou subcarga parcial." }
    ],
    steps: [
      { num: "01", title: "Medir Delta T na evaporadora", action: "Me\xE7a temperatura de retorno (topo) e insuflamento (aletas) apos 15 min.", confirmation: "Delta T entre 8 C e 13 C confirma que a maquina troca calor.", expectedRange: "8 a 13 C" },
      { num: "02", title: "Avaliar velocidade do vento (vazao)", action: "Coloque em ventilacao maxima e sinta o alcance do fluxo de ar.", confirmation: "Fluxo fraco ou irregular indica turbina obstruida por biofilme.", expectedRange: "Jato uniforme > 3 m" },
      { num: "03", title: "Calcular carga termica do comodo", action: "Multiplique area (m2) x 600 a 800 BTU + 600 por pessoa/eletronico.", confirmation: "Se a demanda superar os BTUs da etiqueta, o aparelho esta subdimensionado." },
      { num: "04", title: "Checar corrente de trabalho", action: "Me\xE7a com alicate amperimetro na fase de alimentacao.", confirmation: "Corrente muito abaixo da nominal sugere limitacao ou subcarga." },
      { num: "05", title: "Inspecionar vedacao e incidencia solar", action: "Verifique frestas, cortinas ausentes ou cozinha integrada.", confirmation: "Carga termica externa anula o ganho do equipamento." }
    ],
    decisionTree: [
      { condition: "SE Delta T > 14 C e fluxo de ar muito fraco", action: "Executar higienizacao tecnica completa da turbina e serpentina", linkedCardId: "D-002" },
      { condition: "SE Delta T < 6 C e corrente baixa", action: "Avaliar falta de fluido refrigerante e superaquecimento", linkedCardId: "D-004" },
      { condition: "SE Delta T normal e area excede BTUs", action: "Emitir laudo tecnico de subdimensionamento termico ao cliente" }
    ],
    beforeReplacingWarning: "Nao complete gas nem troque placa quando o Delta T esta normal e o fluxo de ar esta bom. O problema e carga termica ou vazao.",
    safetyNote: "Use escada estavel ao medir retorno no topo da evaporadora.",
    preventionSummary: "Laudo tecnico comprovando eficiencia termica da maquina e evitando troca desnecessaria de compressor ou placa.",
    estimatedAvoidedCost: "R$ 750 a R$ 1.400",
    relatedCalculator: "deltat",
    suggestedServices: ["srv-diag", "srv-higienizacao"]
  },
  {
    id: "D-002",
    blockId: "nao-gela",
    title: "Gela pouco no calor do dia",
    subtitle: "Funciona bem a noite, mas perde rendimento entre 11h e 16h",
    system: "Refrigeracao / Condensacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Manifold", "Termometro de contato", "Alicate amperimetro"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Condensadora obstruida por poeira/gordura", probabilityPct: 40, level: "MUITO COMUM", detail: "Aletas externas sujas impedem rejeicao de calor quando a temperatura ambiente sobe." },
      { rank: 2, title: "Recirculacao de ar quente na condensadora", probabilityPct: 25, level: "MUITO COMUM", detail: "Maquina enclausurada em sacada fechada, poco de luz ou com obstaculo a menos de 50 cm da descarga." },
      { rank: 3, title: "Motor ventilador externo lento ou capacitor fraco", probabilityPct: 20, level: "COMUM", detail: "Ventilador perde RPM, elevando a pressao de alta e causando desarme ou reducao de frequencia." },
      { rank: 4, title: "Excesso de fluido refrigerante ou nao-condensaveis", probabilityPct: 15, level: "MENOS COMUM", detail: "Pressao de alta dispara no calor e o Inverter reduz rotacao por protecao." }
    ],
    steps: [
      { num: "01", title: "Inspecionar aletas da condensadora", action: "Ilumine atraves da serpentina externa procurando bloqueio por poeira.", confirmation: "Tapete de sujeira bloqueia a passagem de ar e eleva a pressao de alta." },
      { num: "02", title: "Checar local de instalacao", action: "Observe se o ar quente da helice bate em parede/veneziana e retorna.", confirmation: "Ar de admissao da condensadora acima de 40 C derruba o rendimento.", expectedRange: "Descarga livre >= 60 cm" },
      { num: "03", title: "Testar ventilador externo e capacitor", action: "Me\xE7a rotacao visual, corrente e capacitor do ventilador.", confirmation: "Capacitor abaixo de -5% reduz drasticamente a vazao externa.", expectedRange: "Tolerancia +/- 5%" },
      { num: "04", title: "Medir pressao de baixa e alta + SH/SC", action: "Conecte manifold e termometro de contato.", confirmation: "Subresfriamento muito alto (> 10 C) com condensadora quente indica ma troca externa." },
      { num: "05", title: "Monitorar corrente do compressor", action: "Acompanhe amperagem por 10 minutos no pico de calor.", confirmation: "Corrente subindo continuamente antecede desarme termico." }
    ],
    decisionTree: [
      { condition: "SE condensadora suja ou obstruida", action: "Executar lavagem tecnica da serpentina externa" },
      { condition: "SE capacitor do ventilador fora da faixa", action: "Substituir capacitor e retestar pressao de alta", linkedCardId: "D-029" },
      { condition: "SE local enclausurado sem ventilacao", action: "Propor reposicionamento da condensadora", linkedCardId: "D-089" }
    ],
    beforeReplacingWarning: 'Nunca libere gas para "baixar a pressao" sem antes lavar a condensadora e testar o ventilador externo.',
    safetyNote: "Desligue o disjuntor antes de remover a grade ou lavar a condensadora perto da placa.",
    preventionSummary: "Correcao da troca de calor externa evitando superaquecimento e queima prematura do compressor.",
    estimatedAvoidedCost: "R$ 1.200 a R$ 2.400",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-higienizacao", "srv-capacitor"]
  },
  {
    id: "D-003",
    blockId: "nao-gela",
    title: "Compressor nao parte (so ventila)",
    subtitle: "Evaporadora sopra ar natural; unidade externa nao aciona o compressor",
    system: "Eletrica / Comando",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Multimetro", "Capacimetro", "Alicate amperimetro"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Capacitor do compressor esgotado ou aberto", probabilityPct: 45, level: "MUITO COMUM", detail: "Muito comum em Split Convencional e ACJ; o compressor ronca, puxa pico e desarma no termico." },
      { rank: 2, title: "Falta de sinal de comando (borne 1/2 ou S)", probabilityPct: 25, level: "COMUM", detail: "Rele da placa interna nao atraca ou cabo de interligacao partido." },
      { rank: 3, title: "Protetor termico aberto ou compressor travado", probabilityPct: 15, level: "COMUM", detail: "Compressor quente com protetor aberto ou rotor mecanicamente travado." },
      { rank: 4, title: "Falha de placa Inverter / IPM ou sensor NTC alterado", probabilityPct: 15, level: "MENOS COMUM", detail: "Sensor de ambiente lendo temperatura falsa abaixo do setpoint impede a partida." }
    ],
    steps: [
      { num: "01", title: "Confirmar modo COOL e temperatura minima", action: "Ajuste controle para 17 C e aguarde os 3 minutos de protecao.", confirmation: "Se estiver em FAN ou temperatura ambiente abaixo do setpoint, nao parte." },
      { num: "02", title: "Medir sinal de saida na borneira interna", action: "Me\xE7a tensao AC entre N e pino de comando do compressor (ou S/N em Inverter).", confirmation: "Sem 220V (convencional) ou pulso (Inverter), o problema e placa interna ou sensor.", expectedRange: "220 V CA ou pulso DC" },
      { num: "03", title: "Testar capacitor fora do circuito", action: "Descarregue o capacitor e me\xE7a em uF com capacimetro.", confirmation: "Desvio acima de +/- 5% impede o conjugado de partida.", expectedRange: "Etiqueta +/- 5%" },
      { num: "04", title: "Medir bobinas C-R-S ou U-V-W do compressor", action: "Desconecte os cabos e me\xE7a resistencia entre bornes e carcaca.", confirmation: "Circuito aberto ou fuga para massa condena o compressor." },
      { num: "05", title: "Testar amperagem na tentativa de partida", action: "Observe o pico de corrente com alicate amperimetro.", confirmation: "Pico de Rotor Travado (LRA) seguido de corte indica travamento ou capacitor." }
    ],
    decisionTree: [
      { condition: "SE capacitor abaixo de 90% da etiqueta", action: "Trocar capacitor e testar partida", linkedCardId: "D-026" },
      { condition: "SE nao chega comando na condensadora", action: "Verificar cabo de interligacao e rele da placa interna", linkedCardId: "D-025" },
      { condition: "SE for modelo Inverter com condensadora morta", action: "Seguir sequencia anti-queima de 4 passos", linkedCardId: "D-070" }
    ],
    beforeReplacingWarning: "Compressor que nao parte em convencional quase sempre e capacitor ou protetor termico aberto por calor; nunca condene compressor quente sem esfriar e medir.",
    safetyNote: "Sempre descarregue o capacitor com resistor adequado antes de encostar pontas ou maos.",
    preventionSummary: "Diagnostico preciso entre capacitor, comando e compressor evitando troca indevida de unidade condensadora.",
    estimatedAvoidedCost: "R$ 950 a R$ 1.800",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-capacitor", "srv-interligacao"]
  },
  {
    id: "D-004",
    blockId: "nao-gela",
    title: "Falta de fluido refrigerante (subcarga)",
    subtitle: "Pressao baixa, superaquecimento alto e cano fino congelando",
    system: "Refrigeracao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto", "janela"],
    tools: ["Manifold", "Termometro de contato", "Cilindro de nitrogenio", "Detector / Espuma"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Microvazamento em porca flangeada da condensadora/evaporadora", probabilityPct: 55, level: "MUITO COMUM", detail: "Flange trincada, sem torquimetro ou com rebarba perde gas lentamente." },
      { rank: 2, title: "Vazamento na valvula de servico (Schrader ou tampa)", probabilityPct: 20, level: "COMUM", detail: "Nucleo da valvula ressecado ou tampa sem anel de vedacao." },
      { rank: 3, title: "Furo por corrosao ou vibracao em serpentina/solda", probabilityPct: 20, level: "COMUM", detail: "Maresia ou tubo encostando em chapa causa desgaste e furo." },
      { rank: 4, title: "Instalacao anterior sem carga adicional por metro", probabilityPct: 5, level: "MENOS COMUM", detail: "Linha longa acima de 5-7,5 m sem complemento de massa." }
    ],
    steps: [
      { num: "01", title: "Checar manchas de oleo nas conexoes", action: "Inspecione visualmente flanges, valvulas e curvas de retorno.", confirmation: "Oleo lubrificante acompanhado de poeira denuncia o ponto de vazamento." },
      { num: "02", title: "Medir pressao de baixa e Superaquecimento (SH)", action: "Conecte manifold na succao e termometro no tubo grosso.", confirmation: "Pressao abaixo do normal e SH alto (> 10 C) confirmam subcarga.", expectedRange: "SH alvo 4 a 8 C" },
      { num: "03", title: "Observar congelamento na linha de liquido", action: "Verifique se o tubo fino (alta) cria gelo na saida da valvula.", confirmation: "Expansao prematura por falta de pressao congela o cano fino." },
      { num: "04", title: "Pressurizar com nitrogenio seco", action: "Recolha/isole e aplique 300 a 400 PSI de nitrogenio seco.", confirmation: "Queda no manometro confirma vazamento ativo no circuito.", expectedRange: "300 a 400 PSI estavel" },
      { num: "05", title: "Aplicar espuma e reparar ponto exato", action: "Refaca flange ou brasagem com fluxo de nitrogenio, faca vacuo <= 500 microns.", confirmation: "Estanqueidade aprovada antes da carga por balanca." }
    ],
    decisionTree: [
      { condition: "SE R-410A ou R-32 com vazamento parcial", action: "Recolher restante, sanar vazamento, fazer vacuo e carregar massa total por balanca", linkedCardId: "D-083" },
      { condition: "SE flange trincada na valvula", action: "Cortar ponta, escarear e refazer flange com torquimetro", linkedCardId: "D-082" }
    ],
    beforeReplacingWarning: "JAMAIS complete R-410A na fase gasosa ou sem achar o vazamento. Alem de perder a proporcao do blend, o cliente tera o mesmo defeito em semanas.",
    safetyNote: "Use regulador de pressao no cilindro de nitrogenio e oculos de protecao; nunca use oxigenio.",
    preventionSummary: "Eliminacao definitiva do vazamento com vacuo controlado, evitando retorno gratuito e perda de compressor por falta de oleo.",
    estimatedAvoidedCost: "R$ 850 a R$ 1.600",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-flange", "srv-carga-r32"]
  },
  {
    id: "D-005",
    blockId: "nao-gela",
    title: "Excesso de fluido refrigerante (sobrecarga)",
    subtitle: "Corrente alta, tubo de succao muito gelado/suando ate o compressor e SH baixo",
    system: "Refrigeracao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Manifold", "Termometro de contato", "Alicate amperimetro", "Recolhedora"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: 'Carga feita "no chute" sem balanca por tecnico anterior', probabilityPct: 70, level: "MUITO COMUM", detail: "Completar gas em dia frio ou com condensadora suja leva a sobrecarga severa." },
      { rank: 2, title: "Linha mais curta que o padrao sem ajuste de massa", probabilityPct: 20, level: "COMUM", detail: "Instalacao curta reduz o volume interno do sistema." },
      { rank: 3, title: "Confusao de tabela entre R-22 e R-410A/R-32", probabilityPct: 10, level: "MENOS COMUM", detail: "Tentativa de igualar pressoes em temperatura baixa." }
    ],
    steps: [
      { num: "01", title: "Medir Superaquecimento (SH)", action: "Me\xE7a pressao de baixa e temperatura no tubo de succao.", confirmation: "SH muito baixo (< 2 C) indica retorno de liquido para o compressor.", expectedRange: "SH < 2 C" },
      { num: "02", title: "Medir Subresfriamento (SC) ou temp da descarga", action: "Se houver tomada de alta, calcule SC; observe tambem a carcaca do compressor.", confirmation: "SC alto (> 10 C) + SH baixo confirma excesso de fluido." },
      { num: "03", title: "Medir corrente de operacao", action: "Compare amperagem com a etiqueta da condensadora.", confirmation: "Corrente acima da nominal com evaporadora limpa aponta sobrecarga." },
      { num: "04", title: "Descartar bloqueio de fluxo de ar interno", action: "Confirme que filtros, serpentina e turbina estao limpos.", confirmation: "Evaporadora suja tambem derruba o SH; limpe antes de retirar fluido." },
      { num: "05", title: "Ajustar carga por recolhimento controlado", action: "Recolha pequenas fracoes em recolhedora (R-410A/R-32) e aguarde 10 min estabilizar.", confirmation: "SH retorna para faixa de 4 a 8 C e corrente normaliza." }
    ],
    decisionTree: [
      { condition: "SE SH < 2 C e evaporadora suja", action: "Higienizar evaporadora antes de mexer no gas", linkedCardId: "D-039" },
      { condition: "SE SH < 2 C e SC > 10 C com maquinas limpas", action: "Recolher excesso de fluido ou refazer carga por balanca" }
    ],
    beforeReplacingWarning: "Nao condene o compressor por barulho metalico ou desarme antes de corrigir o excesso de fluido que causa golpe de liquido.",
    safetyNote: "Nunca ventile fluido na atmosfera nem libere R-32 perto de fontes de ignicao.",
    preventionSummary: "Protecao imediata contra golpe de liquido que quebra palhetas e espirais do compressor.",
    estimatedAvoidedCost: "R$ 1.300 a R$ 2.500",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-carga-r32", "srv-diag"]
  },
  {
    id: "D-006",
    blockId: "nao-gela",
    title: "Restricao na linha de liquido / capilar entupido",
    subtitle: "Pressao de baixa cai para vacuo ou perto de zero; tubo cria gelo localizado",
    system: "Refrigeracao",
    equipmentTypes: ["split-conv", "split-inverter", "janela", "cassete", "piso-teto"],
    tools: ["Manifold", "Termometro de contato", "Ma\xE7arico / Bomba de vacuo"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Tubo de cobre dobrado / estrangulado na curva", probabilityPct: 40, level: "MUITO COMUM", detail: "Dobra feita sem curvador na passagem da parede ou atras da evaporadora." },
      { rank: 2, title: "Umidade congelando ou borra obstruindo capilar/filtro", probabilityPct: 35, level: "MUITO COMUM", detail: "Falta de vacuo na instalacao forma acido e borra que entopem o tubo capilar." },
      { rank: 3, title: "Valvula de expansao eletronica (EEV) travada fechada", probabilityPct: 15, level: "COMUM", detail: "Bobina queimada ou sujeira travando a agulha da EEV." },
      { rank: 4, title: "Valvula de servico parcialmente fechada", probabilityPct: 10, level: "MENOS COMUM", detail: "Registro Allen nao foi aberto ate o fim na instalacao." }
    ],
    steps: [
      { num: "01", title: "Verificar abertura total das valvulas de servico", action: "Retire as tampas e confira com chave Allen se ambas estao totalmente abertas.", confirmation: "Registro meio fechado gera restricao imediata." },
      { num: "02", title: "Inspecionar visualmente toda a tubulacao aparente", action: "Procure amassados e pontos com geada pontual no meio do tubo.", confirmation: "Diferenca brusca de temperatura antes e depois de uma curva indica estrangulamento." },
      { num: "03", title: "Ler pressao de succao e Superaquecimento", action: "Observe o manometro de baixa durante 5 minutos.", confirmation: "Pressao cai rapidamente para vacuo/muito baixa com SH altissimo (> 15 C)." },
      { num: "04", title: "Comparar com Subresfriamento / filtro secador", action: "Me\xE7a temperatura na entrada e saida do filtro secador.", confirmation: "Diferenca > 2 C entre entrada e saida do filtro indica entupimento." },
      { num: "05", title: "Testar bobina da EEV (se Inverter)", action: "Desconecte o plugue da placa e me\xE7a ohms entre comum e fases.", confirmation: "Bobina aberta ou desequilibrada impede abertura da valvula.", expectedRange: "40 a 50 Ohm por fase" }
    ],
    decisionTree: [
      { condition: "SE tubo amassado na passagem", action: "Cortar trecho amassado, soldar luva com nitrogenio e refazer vacuo", linkedCardId: "D-084" },
      { condition: "SE bobina da EEV aberta ou em curto", action: "Substituir bobina EEV e validar passos do motor", linkedCardId: "D-078" },
      { condition: "SE capilar obstruido por borra/umidade", action: "Limpar sistema com R-141b/nitrogenio, trocar filtro/capilar e fazer vacuo profundo" }
    ],
    beforeReplacingWarning: "Sintoma de pressao baixa com tubo de liquido congelando engana muito: se colocar mais gas numa restricao, a pressao de alta explode e queima o compressor.",
    safetyNote: "Use nitrogenio passante durante qualquer brasagem para evitar carepa de oxido de cobre.",
    preventionSummary: "Desobstrucao correta do circuito evitando sobrecarga de alta pressao e contaminacao do oleo.",
    estimatedAvoidedCost: "R$ 900 a R$ 1.700",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-eev", "srv-carga-r32"]
  },
  {
    id: "D-007",
    blockId: "nao-gela",
    title: "Compressor perdeu compressao mecanica",
    subtitle: "Compressor gira com corrente baixa, nao gela e pressao nao cai na succao",
    system: "Refrigeracao / Mecanica",
    equipmentTypes: ["split-conv", "split-inverter", "janela", "cassete", "piso-teto"],
    tools: ["Manifold", "Alicate amperimetro", "Termometro de contato"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Desgaste das palhetas ou espirais por falta de oleo/golpe de liquido", probabilityPct: 55, level: "MUITO COMUM", detail: "Vazamentos prolongados ou excesso de liquido destroem a vedacao interna da camara de compressao." },
      { rank: 2, title: "Valvula de descarga interna danificada / empenada", probabilityPct: 30, level: "COMUM", detail: "Alta temperatura de descarga por condensadora suja danifica a palheta de descarga." },
      { rank: 3, title: "Valvula de 4 vias dando bypass interno (ciclo quente/frio)", probabilityPct: 15, level: "MENOS COMUM", detail: "Vazamento interno na reversora equaliza alta e baixa, simulando compressor sem compressao." }
    ],
    steps: [
      { num: "01", title: "Medir pressao parada vs pressao em funcionamento", action: "Anote pressao estatica e ligue o compressor.", confirmation: "Se a pressao de succao quase nao cai e a de alta nao sobe, nao ha bombeamento." },
      { num: "02", title: "Medir corrente de trabalho", action: "Use alicate amperimetro com o compressor ligado.", confirmation: 'Corrente fica muito abaixo da nominal (trabalhando "leve"), apesar de girar.' },
      { num: "03", title: "Descartar bypass na valvula de 4 vias", action: "Me\xE7a temperatura nos 4 tubos da valvula reversora.", confirmation: "Se o tubo de succao estiver tao quente quanto a descarga, o bypass e na 4 vias." },
      { num: "04", title: "Verificar temperatura do corpo do compressor", action: "Me\xE7a com termometro infravermelho ou contato.", confirmation: "Compressor sem compressao esquenta rapido na parte superior por recirculacao interna." },
      { num: "05", title: "Confirmar se ha fluido no sistema", action: "Compare pressao estatica com temperatura ambiente na tabela P-T.", confirmation: "Pressao estatica compativel com o ambiente descarta falta total de gas." }
    ],
    decisionTree: [
      { condition: "SE 4 vias com equalizacao termica entre tubos", action: "Diagnosticar valvula reversora de 4 vias antes de condenar compressor", linkedCardId: "D-010" },
      { condition: "SE 4 vias ok e pressao estatica normal sem bombeamento", action: "Confirmar perda de compressao e orcar substituicao do compressor + limpeza do circuito" }
    ],
    beforeReplacingWarning: "Sempre descarte bypass de valvula de 4 vias (maquinas Quente/Frio) e baixa frequencia de placa Inverter antes de condenar o compressor.",
    safetyNote: "Ao substituir compressor queimado, avalie acidez do oleo e limpe toda a linha.",
    preventionSummary: "Diagnostico certeiro separando falha de valvula reversora de falha mecanica real.",
    estimatedAvoidedCost: "R$ 650 a R$ 1.900",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-4vias", "srv-carga-r32"]
  },
  {
    id: "D-008",
    blockId: "nao-gela",
    title: "Ventilador da condensadora nao gira ou gira lento",
    subtitle: "Compressor liga e desarma em poucos minutos por alta pressao/temperatura",
    system: "Eletrica / Condensacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Capacimetro", "Termometro"],
    diagramType: "bldc-eev-4way",
    causes: [
      { rank: 1, title: "Capacitor do ventilador externo fraco (Convencional)", probabilityPct: 45, level: "MUITO COMUM", detail: "Capacitor de 1,5 a 5 uF perde capacitancia e o motor perde torque ou trava." },
      { rank: 2, title: "Rolamento do motor travado ou eixo oxidado", probabilityPct: 25, level: "COMUM", detail: "Entrada de chuva ou maresia trava os rolamentos." },
      { rank: 3, title: "Motor BLDC ou sinal de placa Inverter danificado", probabilityPct: 20, level: "COMUM", detail: "Placa interna do motor BLDC em curto ou falta dos 15V/310V." },
      { rank: 4, title: "Helice quebrada, solta ou obstruida por objeto", probabilityPct: 10, level: "MENOS COMUM", detail: "Galho, plastico ou porca frouxa." }
    ],
    steps: [
      { num: "01", title: "Testar giro livre da helice (desenergizado)", action: "Desligue o disjuntor e gire a helice com a mao.", confirmation: "Peso ou rangido indica rolamento travado." },
      { num: "02", title: "Medir capacitor do ventilador (se AC)", action: "Retire os terminais e me\xE7a em uF.", confirmation: "Qualquer queda > 5% compromete a partida e a rotacao." },
      { num: "03", title: "Medir tensao enviada pela placa", action: "Ligue a maquina e me\xE7a 220V (AC) ou tensoes do conector 5 fios (BLDC).", confirmation: "Se chega alimentacao e o motor nao gira, o motor esta defeituoso.", expectedRange: "AC 220V | BLDC 310V / 15V" },
      { num: "04", title: "Medir resistencia das bobinas (motor AC)", action: "Me\xE7a continuidade entre comum, auxiliar e trabalho.", confirmation: "Circuito aberto indica protetor termico interno aberto ou bobina queimada." },
      { num: "05", title: "Testar curto em motor BLDC antes de ligar placa nova", action: "Me\xE7a ohms entre pino HV (310V) e GND no conector do motor.", confirmation: "Curto no BLDC queima o driver da placa condensadora." }
    ],
    decisionTree: [
      { condition: "SE capacitor abaixo da faixa nominal", action: "Substituir capacitor do ventilador", linkedCardId: "D-026" },
      { condition: "SE motor BLDC em curto entre HV e GND", action: "Trocar motor BLDC e inspecionar placa Inverter", linkedCardId: "D-076" }
    ],
    beforeReplacingWarning: "Em Inverter, NUNCA conecte uma placa condensadora nova sem antes testar curto no motor BLDC, pois ele queima a placa nova na hora.",
    safetyNote: "Aguarde descarga do barramento DC (~310 V) antes de desconectar motor BLDC.",
    preventionSummary: "Protege a placa condensadora Inverter e evita queima do compressor por alta pressao.",
    estimatedAvoidedCost: "R$ 800 a R$ 1.500",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-motor-cond", "srv-capacitor"]
  },
  {
    id: "D-009",
    blockId: "nao-gela",
    title: "Evaporadora suja ou filtro obstruido (baixo fluxo)",
    subtitle: "Ar gelado nao sai com forca; pode congelar serpentina e pingar agua",
    system: "Fluxo de Ar / Manutencao",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Lanterna", "Termometro digital", "Bolsa coletora"],
    diagramType: "airflow-noise",
    causes: [
      { rank: 1, title: "Telas de filtro entupidas por poeira/pelos", probabilityPct: 50, level: "MUITO COMUM", detail: "Bloqueio na admissao superior reduz drasticamente a vazao de ar." },
      { rank: 2, title: "Turbina (rotor) incrustada de lodo/biofilme", probabilityPct: 35, level: "MUITO COMUM", detail: "Mesmo com filtro limpo, as pas da turbina preenchidas por sujeira nao empurram ar." },
      { rank: 3, title: "Serpentina com colmeia fechada por gordura/poeira", probabilityPct: 15, level: "COMUM", detail: "Impede a transferencia de calor entre o ar e o cobre." }
    ],
    steps: [
      { num: "01", title: "Remover e inspecionar os filtros de tela", action: "Levante a tampa frontal e observe contra a luz.", confirmation: "Se a luz nao atravessa, ha bloqueio severo de admissao." },
      { num: "02", title: "Iluminar a turbina pela saida de ar", action: "Abra a aleta horizontal e ilumine o rotor cilindrico interno.", confirmation: "Pas arredondadas por lodo indicam perda de ate 60% da vazao." },
      { num: "03", title: "Medir Delta T na evaporadora", action: "Me\xE7a temperatura de retorno vs insuflamento.", confirmation: "Delta T muito alto (> 14 C) com pouco vento confirma restricao de ar." },
      { num: "04", title: "Verificar formacao de gelo nas aletas", action: "Observe se a serpentina cria geada nos primeiros minutos.", confirmation: "Falta de fluxo de ar reduz a pressao de evaporacao abaixo de 0 C." },
      { num: "05", title: "Avaliar necessidade de desmontagem de bandeja", action: "Verifique se ha lodo na bandeja de dreno.", confirmation: "Higienizacao com bolsa e jato controlado restabelece vazao nominal." }
    ],
    decisionTree: [
      { condition: "SE turbina e serpentina obstruidas", action: "Realizar higienizacao completa com desmontagem de carenagem" },
      { condition: "SE apos limpeza continuar congelando", action: "Investigar falta de fluido ou sensor de tubo", linkedCardId: "D-039" }
    ],
    beforeReplacingWarning: "Nao mexa na carga de gas com a evaporadora ou turbina sujas. A pressao de baixa cai artificialmente e induz erro de diagnostico.",
    safetyNote: "Proteja a placa eletronica e o motor da evaporadora com plastico antes de aplicar agua.",
    preventionSummary: "Restaura capacidade nominal, reduz consumo eletrico em ate 25% e evita congelamento e vazamento de agua.",
    estimatedAvoidedCost: "R$ 450 a R$ 900",
    relatedCalculator: "deltat",
    suggestedServices: ["srv-higienizacao"]
  },
  {
    id: "D-010",
    blockId: "nao-gela",
    title: "Valvula de 4 vias travada ou vazando internamente",
    subtitle: "Maquina Quente/Frio sopra ar morno no modo Frio ou nao inverte para Quente",
    system: "Refrigeracao / Reversao",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Termometro de contato", "Manifold"],
    diagramType: "bldc-eev-4way",
    causes: [
      { rank: 1, title: "Bobina solenoide queimada ou sem alimentacao da placa", probabilityPct: 45, level: "MUITO COMUM", detail: "Em muitas marcas a bobina e energizada no modo Quente (ou Frio em algumas); sem tensao nao comuta." },
      { rank: 2, title: "Embolo mecanico travado no meio do curso", probabilityPct: 35, level: "COMUM", detail: "Sujeira, oxidacao ou falta de diferencial de pressao trava o pistao." },
      { rank: 3, title: "Vazamento interno pela sede de teflon", probabilityPct: 20, level: "MENOS COMUM", detail: "Aquecimento excessivo por brasagem sem pano umido danifica a vedacao interna." }
    ],
    steps: [
      { num: "01", title: "Checar modo selecionado no controle", action: "Garanta modo COOL (floco de neve) e nao HEAT ou AUTO.", confirmation: "Modo AUTO pode acionar aquecimento se ambiente estiver frio." },
      { num: "02", title: "Medir tensao na bobina da valvula reversora", action: "Me\xE7a na saida da placa para a bobina nos modos COOL e HEAT.", confirmation: "Deve haver 220V (ou tensao especificada) em um modo e 0V no outro." },
      { num: "03", title: "Medir resistencia da bobina solenoide", action: "Desconecte da placa e me\xE7a em Ohms.", confirmation: "Circuito aberto (OL) confirma bobina queimada \u2014 troca simples sem abrir gas.", expectedRange: "Tipico 1,5 a 3,5 kOhm" },
      { num: "04", title: "Medir temperaturas nos 4 tubos da valvula", action: "Compare tubo superior (descarga) com os 3 inferiores.", confirmation: "Os dois tubos de retorno/succao devem estar frios; se todos ficarem mornos, ha bypass interno." },
      { num: "05", title: "Testar diferenca de pressao alta vs baixa", action: "Avalie se o compressor gera diferencial suficiente (> 80 PSI) para mover o embolo.", confirmation: "Sem diferencial de pressao o pistao nao desloca." }
    ],
    decisionTree: [
      { condition: "SE bobina aberta na medicao em Ohms", action: "Trocar apenas a bobina solenoide sem recolher gas" },
      { condition: "SE placa nao envia tensao ao alternar modo", action: "Verificar rele da valvula reversora na placa" },
      { condition: "SE bobina aciona e tubos equalizam temperatura", action: "Substituir valvula de 4 vias com brasagem resfriada e nitrogenio" }
    ],
    beforeReplacingWarning: "Teste a bobina solenoide antes de cortar a valvula! Trocar a bobina leva 5 minutos e nao exige abrir o circuito frigorifico.",
    safetyNote: "Se houver substituicao por brasagem, envolva o corpo da valvula com pano umido e passe nitrogenio.",
    preventionSummary: "Evita abertura desnecessaria do sistema de gas quando o defeito e apenas eletrico na bobina.",
    estimatedAvoidedCost: "R$ 500 a R$ 1.100",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-4vias"]
  },
  {
    id: "D-011",
    blockId: "nao-gela",
    title: "Compressor armando e desarmando por alta corrente",
    subtitle: "Gela por alguns minutos e corta por protetor termico ou sobrecorrente",
    system: "Eletrica / Refrigeracao",
    equipmentTypes: ["split-conv", "split-inverter", "janela", "piso-teto"],
    tools: ["Alicate amperimetro", "Manifold", "Multimetro"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Tensao da rede eletrica baixa (< 195V)", probabilityPct: 35, level: "MUITO COMUM", detail: "Queda de tensao sob carga obriga o compressor a puxar mais corrente." },
      { rank: 2, title: "Condensadora superaquecida ou ventilador lento", probabilityPct: 30, level: "MUITO COMUM", detail: "Alta pressao de descarga eleva o torque e a corrente do motor." },
      { rank: 3, title: "Capacitor permanente cansado ou excesso de fluido", probabilityPct: 20, level: "COMUM", detail: "Desequilibrio eletrico ou sobrecarga frigorifica." },
      { rank: 4, title: "Desgaste mecanico ou curto entre espiras no compressor", probabilityPct: 15, level: "MENOS COMUM", detail: "Corrente sobe rapido mesmo com pressao e tensao normais." }
    ],
    steps: [
      { num: "01", title: "Monitorar tensao AC durante a partida", action: "Me\xE7a na borneira da condensadora no momento em que o compressor entra.", confirmation: "Queda abaixo de 198V (em 220V) indica fiacao fina ou queda da concessionaria.", expectedRange: "198 a 242 V~" },
      { num: "02", title: "Acompanhar corrente (A) vs etiqueta nominal", action: "Prenda o alicate amperimetro no fio do compressor.", confirmation: "Corrente subindo acima da nominal antes do corte confirma sobrecarga." },
      { num: "03", title: "Verificar pressao de descarga e limpeza externa", action: "Confirme ventilador externo em rotacao plena e serpentina limpa.", confirmation: "Condensacao alta empurra a amperagem para o limite do termico." },
      { num: "04", title: "Testar capacitor do compressor", action: "Me\xE7a capacitancia em uF fora do circuito.", confirmation: "Capacitor fraco eleva corrente no enrolamento principal." },
      { num: "05", title: "Testar isolamento e equilibrio ohmico", action: "Com compressor frio, me\xE7a bobinas e isolacao a massa.", confirmation: "Curto parcial entre espiras gera aquecimento rapido e desarme." }
    ],
    decisionTree: [
      { condition: "SE tensao cai abaixo de 198V sob carga", action: "Adequar bitola da alimentacao eletrica do cliente", linkedCardId: "D-030" },
      { condition: "SE capacitor fora de +/- 5%", action: "Substituir capacitor e reavaliar corrente", linkedCardId: "D-026" },
      { condition: "SE tudo normal e corrente excede LRA/RLA", action: "Diagnosticar travamento mecanico do compressor" }
    ],
    beforeReplacingWarning: "Nunca troque o protetor termico por outro de maior capacidade; ele e o ultimo fusivel de seguranca contra incendio do compressor.",
    safetyNote: "A carcaca do compressor pode ultrapassar 95 C durante desarmes termicos.",
    preventionSummary: "Preserva o enrolamento do compressor identificando queda de tensao ou falha de condensacao na raiz.",
    estimatedAvoidedCost: "R$ 1.200 a R$ 2.200",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-capacitor", "srv-adequacao-eletrica"]
  },
  {
    id: "D-012",
    blockId: "nao-gela",
    title: "Sensor NTC de ambiente ou tubo alterado (sem codigo)",
    subtitle: "Maquina desliga o compressor cedo demais achando que o quarto ja gelou",
    system: "Controle / Eletronica",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Termometro digital"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Sensor ambiente fora da curva (resistencia alta)", probabilityPct: 50, level: "MUITO COMUM", detail: "Um NTC 10k lendo como se estivesse 16 C quando o ambiente esta a 26 C corta o compressor." },
      { rank: 2, title: "Sensor de ambiente mal posicionado tocando a serpentina", probabilityPct: 25, level: "COMUM", detail: "Apos limpeza, o bulbo fica encostado no cobre gelado e le frio falso." },
      { rank: 3, title: "Sensor de tubo (degelo) lendo negativo falso", probabilityPct: 25, level: "COMUM", detail: "Aciona protecao anti-congelamento sem haver gelo real." }
    ],
    steps: [
      { num: "01", title: "Verificar posicao fisica dos dois sensores", action: "Abra a tampa da evaporadora e confira onde esta o sensor preto (ar) e o de metal (tubo).", confirmation: "Sensor de ar nao pode tocar a serpentina nem ficar preso atras do filtro sujo." },
      { num: "02", title: "Medir temperatura exata no local do bulbo", action: "Encoste a ponta do termometro digital junto ao sensor.", confirmation: "Referencia exata para comparar na tabela NTC." },
      { num: "03", title: "Desconectar sensor da placa e medir em kOhm", action: "Com placa desligada, me\xE7a o conector do sensor.", confirmation: "Desvio > 15% do valor nominal naquela temperatura confirma sensor alterado.", expectedRange: "Variancia <= +/- 10%" },
      { num: "04", title: "Fazer teste dinamico com o calor da mao", action: "Segure o bulbo observando o multimetro.", confirmation: "Resistencia deve cair de forma continua e suave sem saltos." },
      { num: "05", title: "Testar setpoint em 16/17 C (ou modo TEST)", action: "Observe se o compressor entra ao forcar temperatura minima.", confirmation: "Se entra em 16 C mas corta em 22 C com quarto a 28 C, sensor esta desviado." }
    ],
    decisionTree: [
      { condition: "SE sensor fora da curva na calculadora NTC", action: "Substituir sensor pelo valor nominal correto (5k/10k/20k)" },
      { condition: "SE sensor apenas deslocado da presilha", action: "Reposicionar no suporte plastico afastado do cobre" }
    ],
    beforeReplacingWarning: "Um sensor alterado nao gera codigo de erro porque nao esta aberto nem em curto \u2014 ele apenas mente a temperatura para a placa.",
    safetyNote: "Sempre desligue o equipamento antes de plugar ou desplugar sensores na PCI.",
    preventionSummary: "Solucao rapida e de baixo custo evitando troca desnecessaria de placa eletronica.",
    estimatedAvoidedCost: "R$ 550 a R$ 1.100",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-sensor"]
  },
  {
    id: "D-013",
    blockId: "nao-gela",
    title: "Evaporadora gela so metade da serpentina",
    subtitle: "Primeiras curvas ficam bem geladas ou com geada; restante fica seco",
    system: "Refrigeracao",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Manifold", "Termometro de contato", "Bomba de vacuo"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Falta parcial de fluido refrigerante", probabilityPct: 60, level: "MUITO COMUM", detail: "O liquido evapora logo na entrada da serpentina e nao preenche o trocador." },
      { rank: 2, title: "Obstrucao parcial em distribuidor/aranha da serpentina", probabilityPct: 25, level: "COMUM", detail: "Um dos caminhos capilares internos esta parcialmente obstruido." },
      { rank: 3, title: "EEV abrindo insuficientemente (Inverter)", probabilityPct: 15, level: "MENOS COMUM", detail: "Motor de passo com passos perdidos ou leitura falsa de sensor de descarga/succao." }
    ],
    steps: [
      { num: "01", title: "Mapear temperatura nos retornos da serpentina", action: "Toque ou me\xE7a com termometro a entrada vs meio vs saida da evaporadora.", confirmation: "Metade gelada/congelada e metade morna confirma evaporador subalimentado." },
      { num: "02", title: "Medir pressao de baixa e SH", action: "Conecte manifold e termometro na linha de succao.", confirmation: "SH muito alto (> 12 C) confirma falta de liquido chegando ao fim da serpentina." },
      { num: "03", title: "Checar temperatura na entrada e saida do capilar/EEV", action: "Verifique se ha formacao de gelo apenas em um capilar do distribuidor.", confirmation: "Um tubo fino branco de gelo e outros secos indica obstrucao parcial." },
      { num: "04", title: "Conferir sensores da condensadora (Inverter)", action: "Me\xE7a sensores de tubo externo e succao.", confirmation: "Sensor alterado faz a EEV fechar o fluxo." },
      { num: "05", title: "Executar teste de estanqueidade", action: "Procure vazamentos antes de repor massa de fluido.", confirmation: "Garante que a meia serpentina nao seja apenas subcarga." }
    ],
    decisionTree: [
      { condition: "SE pressao baixa e vazamento localizado", action: "Sanar vazamento, fazer vacuo e carregar por balanca", linkedCardId: "D-004" },
      { condition: "SE carga ok e EEV travada em abertura minima", action: "Testar bobina e pulso da valvula EEV", linkedCardId: "D-078" }
    ],
    beforeReplacingWarning: "Meia serpentina gelando e sintoma classico de falta de fluido ou restricao \u2014 nao troque o ventilador interno.",
    safetyNote: "Aguarde degelo completo antes de pressurizar com nitrogenio.",
    preventionSummary: "Diagnostico preciso do circuito frigorifico evitando perda de eficiencia e superaquecimento do compressor.",
    estimatedAvoidedCost: "R$ 700 a R$ 1.300",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-carga-r32", "srv-eev"]
  },
  {
    id: "D-014",
    blockId: "nao-gela",
    title: "Inverter trava em frequencia minima (nao acelera)",
    subtitle: "Compressor parte suave, porem nao sobe rotacao mesmo com quarto quente",
    system: "Inverter / Controle",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Alicate amperimetro", "Multimetro", "Termometro"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Sensor de tubo externo, descarga ou IPM superaquecendo", probabilityPct: 45, level: "MUITO COMUM", detail: "A placa limita a frequencia (derating) para nao queimar o IPM ou compressor." },
      { rank: 2, title: "Sensor de temperatura ambiente interno alterado ou modo ECO/SLEEP", probabilityPct: 25, level: "COMUM", detail: "Modo ECO ativo ou sensor ambiente lendo temperatura menor que a real." },
      { rank: 3, title: "Queda de tensao na rede ou falta de fluido parcial", probabilityPct: 20, level: "COMUM", detail: "Para proteger a corrente de entrada, o software limita o compressor." },
      { rank: 4, title: "Pasta termica seca no dissipador do IPM", probabilityPct: 10, level: "MENOS COMUM", detail: "Dissipador nao transfere calor do modulo de potencia." }
    ],
    steps: [
      { num: "01", title: "Desativar funcoes ECO / SLEEP / GEAR", action: "Coloque em COOL, 17 C, ventilacao maxima (ou TURBO).", confirmation: "Alguns modelos limitam a potencia em 50% no modo GEAR/ECO." },
      { num: "02", title: "Medir corrente progressiva durante 5 minutos", action: "Observe no alicate amperimetro se a corrente sobe gradualmente.", confirmation: "Corrente estagnada em 1,5 A a 2,5 A com quarto quente confirma limitacao." },
      { num: "03", title: "Conferir todos os sensores NTC (internos e externos)", action: "Me\xE7a ambiente, serpentina e especialmente descarga do compressor (50k).", confirmation: "Sensor de descarga alterado simula superaquecimento e trava a rampa." },
      { num: "04", title: "Verificar tensao AC durante aceleracao", action: "Me\xE7a na borneira enquanto o compressor tenta subir.", confirmation: "Tensao caindo abaixo de 195V aciona limitacao de corrente." },
      { num: "05", title: "Inspecionar condensadora e dissipador do IPM", action: "Cheque limpeza externa e temperatura do dissipador de aluminio.", confirmation: "Condensadora suja ou pasta termica ressecada geram derating termico." }
    ],
    decisionTree: [
      { condition: "SE sensor NTC de descarga ou ambiente fora da curva", action: "Substituir sensor NTC e testar rampa de aceleracao", linkedCardId: "D-012" },
      { condition: "SE condensadora suja elevando temp do IPM", action: "Higienizar condensadora e renovar pasta termica do IPM", linkedCardId: "D-071" }
    ],
    beforeReplacingWarning: "Placa Inverter que limita frequencia esta cumprindo protecao de software; encontre qual sensor, sujeira ou queda de tensao esta pedindo a reducao.",
    safetyNote: "Nao toque no dissipador da placa Inverter com a maquina energizada.",
    preventionSummary: "Evita condenacao injusta de placa Inverter e compressor quando o defeito e um sensor ou limitacao termica.",
    estimatedAvoidedCost: "R$ 950 a R$ 1.800",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-sensor", "srv-higienizacao"]
  }
];

// src/data/cards/block02NaoLiga.ts
var BLOCK_02_CARDS = [
  {
    id: "D-015",
    blockId: "nao-liga",
    title: "Nao liga, display totalmente apagado",
    subtitle: "Equipamento inerte: sem bip, sem LEDs e sem resposta no controle ou botao manual",
    system: "Eletrica / Fonte",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Multimetro", "Chave teste / Philips"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Disjuntor desarmado, tomada sem energia ou cabo solto", probabilityPct: 40, level: "MUITO COMUM", detail: "Falta de tensao antes mesmo da placa eletronica." },
      { rank: 2, title: "Fusivel queimado por pico de tensao ou varistor em curto", probabilityPct: 30, level: "MUITO COMUM", detail: "Surto eletrico rompeu o fusivel de entrada da placa interna (ou externa em modelos alimentados pela condensadora)." },
      { rank: 3, title: "Fonte chaveada da placa (CI VIPer/TNY, diodo, capacitor) danificada", probabilityPct: 20, level: "COMUM", detail: "Tensao 220V chega na placa, mas nao gera 12V/5V para o microcontrolador." },
      { rank: 4, title: "Cabo de comunicacao/alimentacao partido entre unidades", probabilityPct: 10, level: "MENOS COMUM", detail: "Em maquinas com alimentacao na condensadora, falha no cabo apaga a evaporadora." }
    ],
    steps: [
      { num: "01", title: "Medir tensao no disjuntor e tomada", action: "Me\xE7a tensao AC na saida do disjuntor e na tomada/borneira principal.", confirmation: "Sem 220V (ou 127V), o defeito esta na instalacao predial.", expectedRange: "198 a 242 V~ (ou 110-130V)" },
      { num: "02", title: "Medir chegada na borneira da unidade alimentada", action: "Verifique se a maquina e alimentada pela evaporadora ou condensadora.", confirmation: "Tensao deve estar presente entre L e N na entrada." },
      { num: "03", title: "Testar botao de emergencia (Force/Auto) na evaporadora", action: "Pressione o botao fisico sob a tampa frontal.", confirmation: "Se ligar pelo botao, o problema esta no receptor ou controle remoto." },
      { num: "04", title: "Inspecionar fusivel e varistor da placa", action: "Desligue o disjuntor e me\xE7a continuidade do fusivel na placa.", confirmation: "Fusivel aberto com varistor estourado aponta surto eletrico; checar curto antes de repor." },
      { num: "05", title: "Medir saidas 12V e 5V da fonte na placa", action: "Me\xE7a tensao DC nos capacitores do secundario da fonte.", confirmation: "220V na entrada sem 12V/5V confirma falha na fonte chaveada da placa." }
    ],
    decisionTree: [
      { condition: "SE nao ha tensao na tomada ou disjuntor", action: "Resolver alimentacao eletrica predial antes de abrir a maquina", linkedCardId: "D-025" },
      { condition: "SE fusivel aberto e varistor/ponte em curto", action: "Investigar curto na placa ou carga ligada a ela antes de ligar outro fusivel", linkedCardId: "D-027" },
      { condition: "SE alimentacao pela condensadora nao sobe para evaporadora", action: "Verificar cabo de interligacao e fonte da placa externa", linkedCardId: "D-072" }
    ],
    beforeReplacingWarning: "Fusivel queimado e sintoma, nao causa. Trocar fusivel sem testar varistor e ponte em curto faz queimar na hora.",
    safetyNote: "Desligue o disjuntor antes de abrir a caixa eletrica e aguarde descarga dos capacitores.",
    preventionSummary: "Evita troca completa de evaporadora ou placa cara quando o reparo e fusivel, varistor ou fonte.",
    estimatedAvoidedCost: "R$ 550 a R$ 1.200",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-reparo-placa", "srv-adequacao-eletrica"]
  },
  {
    id: "D-016",
    blockId: "nao-liga",
    title: "Desliga sozinho depois de alguns minutos",
    subtitle: "Liga normal, funciona de 2 a 15 minutos e desarma por completo ou entra em standby",
    system: "Protecao / Controle",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Multimetro", "Alicate amperimetro", "Manifold"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Sensor NTC de tubo ou ambiente alterado", probabilityPct: 35, level: "MUITO COMUM", detail: "Leitura falsa de congelamento ou temperatura atingida desliga o sistema." },
      { rank: 2, title: "Sobrecarga / superaquecimento no compressor ou IPM", probabilityPct: 30, level: "MUITO COMUM", detail: "Condensadora suja, falta de ventilacao ou excesso de gas desarma protecao." },
      { rank: 3, title: "Motor ventilador interno sem sinal de rotacao (Hall/PG)", probabilityPct: 20, level: "COMUM", detail: "Placa corta em ~60 segundos por nao receber pulso de RPM da turbina." },
      { rank: 4, title: "Timer / Sleep programado ou capacitor de fonte fraco", probabilityPct: 15, level: "MENOS COMUM", detail: "Configuracao no controle ou microcontrolador resetando por instabilidade de 5V." }
    ],
    steps: [
      { num: "01", title: "Cronometrar tempo exato ate desligar", action: "Observe se corta em ~1 min (ventilador/sensor), ~5 min (sobrecorrente) ou 15+ min (termico).", confirmation: "O tempo de corte direciona para controle, corrente ou condensacao." },
      { num: "02", title: "Observar LEDs piscando ou codigo no display", action: "Nao desligue o disjuntor ainda; conte quantas vezes o LED pisca.", confirmation: "Piscada apos o corte revela o motivo da protecao." },
      { num: "03", title: "Medir sensores NTC fora da placa", action: "Compare ambiente e tubo com a curva do fabricante.", confirmation: "Desvio > 15% causa desligamento precoce." },
      { num: "04", title: "Monitorar corrente e tensao ate o momento do corte", action: "Acompanhe amperagem e tensao AC com alicate e multimetro.", confirmation: "Pico de corrente ou queda de tensao abaixo de 190V explica o desarme." },
      { num: "05", title: "Checar giro e sensor Hall do ventilador interno", action: "Observe se a turbina mantem rotacao estavel antes do corte.", confirmation: "Oscilacao ou parada da turbina aciona protecao em 1 minuto." }
    ],
    decisionTree: [
      { condition: "SE desliga em 30-90s e turbina para ou oscila", action: "Testar motor da evaporadora e capacitor/Hall", linkedCardId: "D-031" },
      { condition: "SE desliga com corrente alta na condensadora", action: "Checar limpeza externa, ventilador e carga de gas", linkedCardId: "D-011" },
      { condition: "SE desliga sem codigo com sensores alterados", action: "Testar e trocar sensor NTC fora da curva", linkedCardId: "D-012" }
    ],
    beforeReplacingWarning: "Nao condene a placa por desligamento intermitente sem antes medir tensao de rede, sensores NTC e corrente ate o momento exato do corte.",
    safetyNote: "Evite tocar na placa energizada durante o monitoramento.",
    preventionSummary: "Isola exatamente qual protecao esta atuando, evitando condenacao errada da placa.",
    estimatedAvoidedCost: "R$ 700 a R$ 1.400",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-sensor", "srv-higienizacao"]
  },
  {
    id: "D-017",
    blockId: "nao-liga",
    title: "Evaporadora liga, condensadora totalmente apagada",
    subtitle: "Unidade interna ventila normal, mas na unidade externa nao ha sinal de vida ou LED",
    system: "Eletrica / Comunicacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Alicate amperimetro"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Cabo de interligacao partido, invertido ou borne oxidado", probabilityPct: 35, level: "MUITO COMUM", detail: "Emendas no meio do caminho, fios invertidos (1-2-3/S) ou parafuso frouxo." },
      { rank: 2, title: "Fusivel ou PTC de pre-carga aberto na placa condensadora", probabilityPct: 30, level: "MUITO COMUM", detail: "Placa externa recebe 220V mas nao energiza a fonte ou o barramento DC." },
      { rank: 3, title: "Rele de potencia da evaporadora nao fecha contato", probabilityPct: 20, level: "COMUM", detail: "Placa interna nao envia 220V para o borne de saida." },
      { rank: 4, title: "Ponte retificadora / IPM em curto derrubando fonte externa", probabilityPct: 15, level: "MENOS COMUM", detail: "Curto na etapa de potencia abriu fusivel ou desarmou fonte." }
    ],
    steps: [
      { num: "01", title: "Medir 220V na borneira da condensadora (L e N)", action: "Me\xE7a entre fase e neutro (ou 1 e 2) diretamente na unidade externa.", confirmation: "Sem tensao na entrada externa, o defeito esta no cabo ou na evaporadora.", expectedRange: "198 a 242 V~" },
      { num: "02", title: "Conferir sequencia dos fios entre interna e externa", action: "Compare as cores nos bornes 1, 2, 3 / L, N, S das duas unidades.", confirmation: "Fio invertido em emenda impede comunicacao e alimentacao." },
      { num: "03", title: "Testar fusivel e PTC na placa externa (desenergizado)", action: "Me\xE7a continuidade no fusivel principal e resistencia do PTC.", confirmation: "PTC aberto ou estourado impede carregamento do barramento DC." },
      { num: "04", title: "Medir barramento DC (P-N) na placa externa", action: "Com cuidado e 220V chegando, me\xE7a tensao DC nos capacitores grandes.", confirmation: "Deve haver ~310 V CC. Se 0 V CC, falha esta na ponte, fusivel ou reator.", expectedRange: "280 a 330 V CC" },
      { num: "05", title: "Testar IPM e compressor antes de trocar fusivel", action: "Com placa descarregada, me\xE7a diodos do IPM.", confirmation: "IPM em curto rompe o fusivel novamente se apenas repor." }
    ],
    decisionTree: [
      { condition: "SE nao chega 220V na condensadora", action: "Testar saida da evaporadora e continuidade do cabo", linkedCardId: "D-025" },
      { condition: "SE chega 220V mas barramento DC = 0V", action: "Executar sequencia Inverter de fusivel, PTC e ponte retificadora", linkedCardId: "D-070" }
    ],
    beforeReplacingWarning: "Placa externa apagada com 220V chegando pode ser apenas um PTC de pre-carga ou fusivel por falta de aterramento \u2014 teste antes de orcar placa nova.",
    safetyNote: "Capacitores de barramento DC retem > 300V mesmo apos desligar; aguarde 5 min e confira com multimetro.",
    preventionSummary: "Evita condenacao prematura de placa condensadora de alto valor.",
    estimatedAvoidedCost: "R$ 950 a R$ 1.600",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa", "srv-interligacao"]
  },
  {
    id: "D-018",
    blockId: "nao-liga",
    title: "Inverter da 3 tentativas de partida e desarma",
    subtitle: "Compressor tenta arrancar (ouve-se o zunido/pulso), cai e tenta mais 2 vezes antes de dar erro",
    system: "Inverter / Compressor",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Alicate amperimetro", "Manifold"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Falha de fase / desequilibrio no modulo IPM", probabilityPct: 35, level: "MUITO COMUM", detail: "Uma das 6 chaves IGBT do IPM nao conduz ou esta alterada." },
      { rank: 2, title: "Compressor mecanicamente travado ou em curto entre espiras", probabilityPct: 30, level: "MUITO COMUM", detail: "Placa injeta corrente, rotor nao gira e aciona protecao de sobrecorrente." },
      { rank: 3, title: "Capacitor do barramento DC seco / sem capacitancia", probabilityPct: 20, level: "COMUM", detail: "Tensao DC cai abruptamente no momento em que o compressor puxa carga." },
      { rank: 4, title: "Pressao do sistema desigualada ou excesso de liquido", probabilityPct: 15, level: "MENOS COMUM", detail: "Tentativa de partida com alta pressao ou liquido no carter." }
    ],
    steps: [
      { num: "01", title: "Testar IPM a frio (escala de diodo)", action: "Descarregue a placa e me\xE7a P->UVW e N->UVW.", confirmation: "Todas as 3 fases devem ter queda equilibrada (0,35 a 0,65 V).", expectedRange: "0,35 a 0,65 V" },
      { num: "02", title: "Testar bobinas do compressor (U-V-W) e massa", action: "Desconecte o chicote do compressor e me\xE7a Ohms.", confirmation: "Tres leituras identicas e OL para carcaca.", expectedRange: "Equilibradas, OL massa" },
      { num: "03", title: "Monitorar tensao DC (P-N) na tentativa de partida", action: "Observe se os ~310V caem abaixo de 220V quando o compressor tenta arrancar.", confirmation: "Afundamento de tensao DC indica capacitor eletrolitico seco ou rede fraca." },
      { num: "04", title: "Medir corrente nas 3 fases ou na entrada AC", action: "Observe o pico de corrente antes do corte.", confirmation: "Pico brusco com bobinas e IPM bons aponta travamento mecanico do compressor." },
      { num: "05", title: "Testar placa com testador de compressor / UVW", action: "Verifique se as 3 fases de saida da placa modulam igualmente.", confirmation: "Ausencia de uma fase confirma defeito no driver/IPM." }
    ],
    decisionTree: [
      { condition: "SE IPM fora de equilibrio na escala de diodo", action: "Substituir modulo IPM ou placa condensadora (apos checar compressor)", linkedCardId: "D-071" },
      { condition: "SE IPM e placa ok mas compressor puxa pico e trava", action: "Confirmar travamento mecanico e orcar substituicao do compressor", linkedCardId: "D-074" }
    ],
    beforeReplacingWarning: "NUNCA troque apenas a placa Inverter quando o compressor esta travado ou com fuga a massa, nem troque o compressor sem testar o IPM antes.",
    safetyNote: "Use pontas isoladas ao medir barramento DC energizado.",
    preventionSummary: "Impede queima dupla de placa nova em compressor travado ou vice-versa.",
    estimatedAvoidedCost: "R$ 1.200 a R$ 2.500",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa", "srv-troca-placa"]
  },
  {
    id: "D-019",
    blockId: "nao-liga",
    title: "Disjuntor da casa cai na hora que liga a maquina",
    subtitle: "Ao acionar o disjuntor ou quando a condensadora entra, o disjuntor geral desarma",
    system: "Eletrica / Curto-circuito",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Multimetro", "Alicate amperimetro", "Megometro (opcional)"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Curto-circuito na ponte retificadora, varistor ou IPM", probabilityPct: 40, level: "MUITO COMUM", detail: "Desarme instantaneo mesmo antes de acionar pelo controle." },
      { rank: 2, title: "Fuga para terra / carcaca no compressor ou cabo esmagado", probabilityPct: 30, level: "MUITO COMUM", detail: "Isolamento rompido desarma disjuntor ou DR imediatamente." },
      { rank: 3, title: "Disjuntor subdimensionado, velho ou com borne frouxo aquecendo", probabilityPct: 20, level: "COMUM", detail: "Disjuntor de 10A ou curva B em maquina de alto pico desarma." },
      { rank: 4, title: "Compressor travado (LRA continuo)", probabilityPct: 10, level: "MENOS COMUM", detail: "Desarma alguns segundos apos o comando de partida." }
    ],
    steps: [
      { num: "01", title: "Isolar se o curto e na rede ou na maquina", action: "Desconecte a alimentacao na borneira da maquina e ligue o disjuntor.", confirmation: "Se cair mesmo desconectada, o curto esta no cabo da parede." },
      { num: "02", title: "Medir continuidade entre L, N e Terra na maquina", action: "Com disjuntor desligado, me\xE7a Ohms na entrada de alimentacao.", confirmation: "Resistencia proxima de 0 Ohm indica curto franco na placa ou motor.", expectedRange: "> 100 kOhm / OL" },
      { num: "03", title: "Desconectar compressor e testar novamente", action: "Com fios do compressor soltos e isolados, me\xE7a se o curto sumiu.", confirmation: "Separa defeito de placa/cabo de defeito no compressor." },
      { num: "04", title: "Testar isolamento do compressor e motores para carcaca", action: "Me\xE7a cada borne contra tubo de cobre raspado.", confirmation: "Qualquer leitura de continuidade para carcaca indica fuga a massa." },
      { num: "05", title: "Conferir amperagem do disjuntor e aperto dos bornes", action: "Compare corrente nominal da maquina com o disjuntor instalado.", confirmation: "Disjuntor frouxo esquenta e desarma por efeito termico." }
    ],
    decisionTree: [
      { condition: "SE curto some ao desligar placa externa", action: "Inspecionar varistor, ponte retificadora e IPM da placa", linkedCardId: "D-027" },
      { condition: "SE compressor com fuga para a carcaca", action: "Condenar compressor e lavar circuito contaminado" },
      { condition: "SE maquina ok e disjuntor aquecendo/subdimensionado", action: "Adequar disjuntor curva C e cabeamento conforme manual", linkedCardId: "D-030" }
    ],
    beforeReplacingWarning: 'Nunca troque o disjuntor por outro maior para "parar de cair". Se desarma na partida, ha curto, fuga ou sobrecarga.',
    safetyNote: "Trave o disjuntor desligado antes de desconectar cabos de potencia.",
    preventionSummary: "Elimina risco de incendio eletrico e identifica exatamente qual componente esta em curto.",
    estimatedAvoidedCost: "R$ 900 a R$ 3.000",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-adequacao-eletrica", "srv-reparo-placa"]
  },
  {
    id: "D-020",
    blockId: "nao-liga",
    title: "DR (Diferencial Residual) desarmando ao ligar o ar",
    subtitle: "Disjuntor comum nao cai, mas o DR do quadro geral desarma quando o ar parte",
    system: "Eletrica / Aterramento",
    equipmentTypes: ["split-inverter", "split-conv", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Alicate amperimetro de fuga"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Fuga de corrente no filtro EMI / capacitores Y da placa Inverter", probabilityPct: 40, level: "MUITO COMUM", detail: "Inverters geram fuga natural de alta frequencia para o terra; DR comum de 30mA sensivel pode atuar se houver varias maquinas." },
      { rank: 2, title: "Umidade ou agua dentro de motor ventilador / borneira externa", probabilityPct: 30, level: "MUITO COMUM", detail: "Chuva ou condensacao cria fuga real fase-terra." },
      { rank: 3, title: "Fuga de isolamento no compressor", probabilityPct: 20, level: "COMUM", detail: "Verniz das bobinas degradado por acidez/temperatura." },
      { rank: 4, title: "Neutro e Terra trocados ou interligados apos o DR", probabilityPct: 10, level: "MENOS COMUM", detail: "Erro na instalacao eletrica predial." }
    ],
    steps: [
      { num: "01", title: "Identificar em qual momento o DR cai", action: "Observe se cai ao ligar o disjuntor, ao ligar evaporadora ou ao entrar compressor.", confirmation: "Isola se a fuga e na fonte, ventilador ou compressor." },
      { num: "02", title: "Inspecionar borneiras e caixas de passagem", action: "Procure umidade, insetos, zinabre ou fita isolante molhada.", confirmation: "Umidade na borneira externa e causa frequente pos-chuva." },
      { num: "03", title: "Desconectar fio terra da unidade apenas para teste rapido", action: "ATENCAO: teste pontual isolado sem tocar na carcaca para confirmar fuga.", confirmation: "Se parar de cair, ha fuga real para carcaca ou filtro EMI somado." },
      { num: "04", title: "Testar isolacao do compressor e motores para terra", action: "Me\xE7a resistencia entre fases e carcaca.", confirmation: "Leitura baixa confirma perda de isolacao." },
      { num: "05", title: "Conferir ligacao de Neutro no quadro", action: "Garanta que o neutro do circuito do ar nao esta misturado com terra.", confirmation: "Mistura de neutro/terra pos-DR desarma imediatamente." }
    ],
    decisionTree: [
      { condition: "SE umidade na borneira ou cabo", action: "Secar, refazer emendas estanques e vedar entrada de agua" },
      { condition: "SE fuga no compressor ou motor", action: "Substituir componente com isolacao comprometida" },
      { condition: "SE fuga normal de multiplos Inverters", action: "Orientar eletricista a usar DR tipo A/SI dedicado por circuito" }
    ],
    beforeReplacingWarning: "Jamais elimine ou corte o fio terra do cliente como solucao definitiva. Isso deixa a carcaca da condensadora energizada com risco de choque.",
    safetyNote: "Nunca toque na carcaca metalica se o terra estiver desconectado durante diagnostico.",
    preventionSummary: "Mantem protecao contra choques eletricos em conformidade com a NBR 5410.",
    estimatedAvoidedCost: "R$ 800 a R$ 2.000",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-adequacao-eletrica", "srv-interligacao"]
  },
  {
    id: "D-021",
    blockId: "nao-liga",
    title: "Placa da evaporadora bipa, mas nao acende LED nem gira",
    subtitle: "Ao plugar na tomada ou apertar controle emite som, porem nao inicia operacao",
    system: "Eletronica / Controle",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Cabo flat do display solto ou oxidado", probabilityPct: 45, level: "MUITO COMUM", detail: "Conector do painel frontal desconectado apos limpeza ou instalacao." },
      { rank: 2, title: "Capacitor eletrolitico de 5V/12V seco na placa", probabilityPct: 30, level: "COMUM", detail: "Tensao cai quando o rele ou motor tenta acionar, reiniciando a placa." },
      { rank: 3, title: "Motor de passo da aleta ou motor ventilador em curto derrubando 12V", probabilityPct: 15, level: "COMUM", detail: "Carga em curto na linha de 12V/5V trava o regulador de tensao." },
      { rank: 4, title: "EEPROM / microcontrolador corrompido", probabilityPct: 10, level: "MENOS COMUM", detail: "Defeito logico na placa interna." }
    ],
    steps: [
      { num: "01", title: "Checar cabo do display e receptor IR", action: "Desligue a energia, abra a caixa e reencaixe o conector do display.", confirmation: "Mau contato deixa o display apagado mesmo com placa viva." },
      { num: "02", title: "Desconectar perifericos de 5V/12V (swing, sensores)", action: "Desplugue motor da aleta e sensores temporariamente e observe.", confirmation: "Se a placa acender, um dos perifericos estava em curto matando a fonte." },
      { num: "03", title: "Medir linhas de 12V e 5V sob carga", action: "Observe se os 5V caem abaixo de 4,5V ao dar o comando de ligar.", confirmation: "Queda de tensao indica capacitor esgotado na fonte." },
      { num: "04", title: "Inspecionar capacitores estufados ou oxidacao na PCI", action: "Procure manchas verdes de umidade ou topos abaulados.", confirmation: "Limpeza quimica e recap da fonte resolvem na bancada." },
      { num: "05", title: "Testar acionamento direto do ventilador", action: "Verifique se chega tensao no conector do motor interno.", confirmation: "Confirma integridade do comando da placa." }
    ],
    decisionTree: [
      { condition: "SE display volta ao desligar motor swing", action: "Substituir motor de passo da aleta" },
      { condition: "SE tensao de 5V cai ao acionar rele", action: "Reparar fonte secundaria da placa evaporadora", linkedCardId: "D-015" }
    ],
    beforeReplacingWarning: "Desconecte perifericos (swing, Wi-Fi, sensores) antes de condenar a placa interna; um motorzinho de aleta em curto derruba toda a linha de 12V.",
    safetyNote: "Desenergize a unidade antes de desconectar chicotes da placa.",
    preventionSummary: "Reparo rapido de periferico ou capacitor evitando compra de placa completa.",
    estimatedAvoidedCost: "R$ 450 a R$ 900",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-022",
    blockId: "nao-liga",
    title: "Compressor liga direto assim que sobe o disjuntor",
    subtitle: "Mesmo com a evaporadora desligada no controle, a condensadora fica rodando direto",
    system: "Eletrica / Placa",
    equipmentTypes: ["split-conv", "janela", "piso-teto"],
    tools: ["Multimetro", "Chave de fenda"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Rele de potencia na placa evaporadora colado (contatos soldados)", probabilityPct: 70, level: "MUITO COMUM", detail: "Faiscamento por sobrecarga soldou os contatos internos do rele, mantendo 220V direto." },
      { rank: 2, title: "Contatora na condensadora travada mecanicamente (Piso-Teto/Convencional)", probabilityPct: 20, level: "COMUM", detail: "Contatos da contatora colados por sujeira, formigas ou pico." },
      { rank: 3, title: "Fio de comando em curto com fase na emenda", probabilityPct: 10, level: "MENOS COMUM", detail: "Isolacao derretida uniu fase direta ao retorno do compressor." }
    ],
    steps: [
      { num: "01", title: "Desligar evaporadora no controle e medir saida de comando", action: "Me\xE7a tensao no borne de saida para o compressor na evaporadora.", confirmation: "Se houver 220V com a evaporadora em standby, o rele interno esta colado." },
      { num: "02", title: "Desconectar fio de comando na evaporadora", action: "Com disjuntor desligado, solte o fio de retorno do compressor e ligue o disjuntor.", confirmation: "Se a condensadora parar, o defeito e o rele da placa; se continuar, e na contatora ou cabo." },
      { num: "03", title: "Inspecionar contatora da condensadora (se houver)", action: "Verifique se o nucleo da contatora esta recuado mas ainda passa tensao.", confirmation: "Continuidade com bobina desenergizada confirma contatora colada." },
      { num: "04", title: "Testar bobina do rele na placa", action: "Me\xE7a continuidade entre os pinos de contato do rele sem energia.", confirmation: "Bip continuo sem energia confirma contato soldado." },
      { num: "05", title: "Avaliar causa da soldagem do rele", action: "Me\xE7a corrente do compressor e capacitor.", confirmation: "Compressor puxando corrente alta costuma colar o rele." }
    ],
    decisionTree: [
      { condition: "SE rele da placa evaporadora colado", action: "Substituir o rele na placa e verificar corrente do compressor" },
      { condition: "SE contatora travada fechada", action: "Trocar contatora com mesma capacidade de corrente (AC-3)", linkedCardId: "D-034" }
    ],
    beforeReplacingWarning: "Compressor rodando direto com evaporadora desligada congela toda a unidade interna e pode quebrar o compressor por retorno de liquido.",
    safetyNote: "Desligue o disjuntor imediatamente ao identificar esse sintoma.",
    preventionSummary: "Substituicao de rele ou contatora de baixo custo evitando perda total do compressor por congelamento.",
    estimatedAvoidedCost: "R$ 1.200 a R$ 2.300",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-reparo-placa", "srv-contatora"]
  },
  {
    id: "D-023",
    blockId: "nao-liga",
    title: "Aguardando partida / delay de 3 minutos nao libera",
    subtitle: "Evaporadora ligada em COOL, porem condensadora nao recebe ordem mesmo apos 5 minutos",
    system: "Controle / Sensores",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Termometro digital"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Setpoint no controle maior que a temperatura do ambiente", probabilityPct: 40, level: "MUITO COMUM", detail: "Ex: controle em 24 C em sala a 22 C; placa entende que ja atingiu a meta." },
      { rank: 2, title: "Sensor de temperatura ambiente alterado lendo frio falso", probabilityPct: 35, level: "MUITO COMUM", detail: "Resistencia alta faz a placa ler 15 C." },
      { rank: 3, title: "Modo selecionado incorreto (FAN, DRY intermitente ou HEAT)", probabilityPct: 15, level: "COMUM", detail: "Usuario deixou no modo ventilacao ou aquecimento." },
      { rank: 4, title: "Falha no circuito de acionamento do rele ou comunicacao", probabilityPct: 10, level: "MENOS COMUM", detail: "ULN2003/transistor driver ou optoacoplador aberto." }
    ],
    steps: [
      { num: "01", title: "Colocar em modo COOL e temperatura minima (16/17 C)", action: "Confirme icone de floco de neve no controle remoto.", confirmation: "Garante demanda maxima de refrigeracao." },
      { num: "02", title: "Aguardar 3 a 4 minutos completos", action: "Cronometre o tempo de protecao antiretorno do compressor.", confirmation: "Tempo normal de protecao varia de 3 a 5 minutos." },
      { num: "03", title: "Medir sensor NTC de ambiente", action: "Compare resistencia do sensor com a temperatura real do comodo.", confirmation: "Sensor fora da curva engana o termostato." },
      { num: "04", title: "Verificar tensao no pino de comando / comunicacao", action: "Me\xE7a apos os 4 minutos na borneira interna.", confirmation: "Se liberar comando mas nao chegar fora, problema e no cabo." },
      { num: "05", title: "Testar acionamento no modo TESTE / Emergencia", action: "Use funcao de teste rapido do fabricante (quando disponivel).", confirmation: "Se partir no modo teste, confirma problema de leitura de sensor ou controle." }
    ],
    decisionTree: [
      { condition: "SE sensor NTC ambiente lendo temperatura menor", action: "Substituir sensor NTC", linkedCardId: "D-012" },
      { condition: "SE nao ha falha e era apenas modo FAN/setpoint alto", action: 'Registrar "Nao e Defeito" e orientar cliente' }
    ],
    beforeReplacingWarning: 'Muitos chamados de "nao gela" sao apenas modo FAN/AUTO ou setpoint acima da temperatura ambiente. Confira antes de abrir a maquina.',
    safetyNote: "Aguarde o ciclo de 3 minutos sem ficar ligando e desligando o disjuntor.",
    preventionSummary: "Agiliza o diagnostico em menos de 5 minutos sem desmontagem desnecessaria.",
    estimatedAvoidedCost: "R$ 300 a R$ 700",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-diag", "srv-sensor"]
  },
  {
    id: "D-024",
    blockId: "nao-liga",
    title: "Oscilacao de energia apaga e reinicia o equipamento",
    subtitle: "Ar desliga e bipa sozinho voltando a ligar em momentos aleatorios do dia",
    system: "Eletrica / Alimentacao",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro (True RMS)", "Alicate amperimetro"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Mau contato em tomada, disjuntor ou emenda com fita frouxa", probabilityPct: 45, level: "MUITO COMUM", detail: "Faiscamento intermitente derruba a tensao momentaneamente e reinicia a placa." },
      { rank: 2, title: "Subtensao da rede eletrica (< 190V) quando outro aparelho liga", probabilityPct: 30, level: "MUITO COMUM", detail: "Chuveiro, bomba ou geladeira no mesmo circuito derruba a tensao." },
      { rank: 3, title: "Capacitor da fonte interna seco perdendo sustentacao", probabilityPct: 15, level: "COMUM", detail: "Microcontrolador reseta em qualquer micro-oscilacao." },
      { rank: 4, title: "Funcao Auto-Restart desativada ou ativada gerando confusao", probabilityPct: 10, level: "MENOS COMUM", detail: "Quedas rapidas da concessionaria." }
    ],
    steps: [
      { num: "01", title: "Inspecionar plugue, tomada e bornes do disjuntor", action: "Procure sinais de derretimento, escurecimento ou parafusos frouxos.", confirmation: "Conector aquecido indica resistencia de contato e queda de tensao." },
      { num: "02", title: "Medir tensao em vazio e com carga pesada ligada", action: "Me\xE7a com outro eletrodomestico ligado na casa.", confirmation: "Queda > 10% indica circuito compartilhado ou bitola fina." },
      { num: "03", title: "Verificar circuito exclusivo no quadro", action: "Confirme se o ar possui disjuntor proprio.", confirmation: "Ligacao em tomada comum de quarto causa reinicios e aquecimento." },
      { num: "04", title: "Medir tensao de 5V na placa durante acionamento", action: "Observe estabilidade dos 5V DC na placa interna.", confirmation: "Oscilacao nos 5V confirma problema na fonte da PCI." },
      { num: "05", title: "Checar aperto de todas as conexoes da borneira", action: "Reaperte parafusos na evaporadora e condensadora (desenergizado).", confirmation: "Fio frouxo causa microcortes com a vibracao." }
    ],
    decisionTree: [
      { condition: "SE mau contato em tomada ou disjuntor", action: "Substituir tomada/conector por ligacao direta segura com terminal", linkedCardId: "D-030" },
      { condition: "SE rede estavel e 5V da placa oscila", action: "Reparar fonte da placa evaporadora", linkedCardId: "D-021" }
    ],
    beforeReplacingWarning: "Reinicios aleatorios sao o maior causador de queima de placa Inverter por pico de retorno. Resolva o mau contato eletrico imediatamente.",
    safetyNote: "Desligue o disjuntor para reapertar bornes ou trocar tomadas.",
    preventionSummary: "Previne queima catastrofica de placa Inverter por microcortes e mau contato.",
    estimatedAvoidedCost: "R$ 900 a R$ 1.700",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-adequacao-eletrica", "srv-reparo-placa"]
  }
];

// src/data/cards/block03Eletrica.ts
var BLOCK_03_CARDS = [
  {
    id: "D-025",
    blockId: "eletrica",
    title: "Cabo de interligacao partido, oxidado ou invertido",
    subtitle: "Sem comunicacao ou sem comando entre unidade interna e externa",
    system: "Eletrica / Interligacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Chave Philips"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Emenda oxidada ou feita com fita comum em trecho externo", probabilityPct: 45, level: "MUITO COMUM", detail: "Chuva e sol ressecam emendas, criando resistencia ou rompendo o cobre." },
      { rank: 2, title: "Fios invertidos nos bornes (1/2/3 ou L/N/S)", probabilityPct: 30, level: "MUITO COMUM", detail: "Erro comum apos troca de placa, desinstalacao ou manutencao anterior." },
      { rank: 3, title: "Cabo roido por roedores ou esmagado na parede", probabilityPct: 15, level: "COMUM", detail: "Cabo PP sem eletroduto sofre danos mecanicos." },
      { rank: 4, title: "Zinabre ou parafuso frouxo na borneira", probabilityPct: 10, level: "MENOS COMUM", detail: "Aquecimento local carboniza o terminal." }
    ],
    steps: [
      { num: "01", title: "Comparar cores dos fios nas duas borneiras", action: "Fotografe a borneira da evaporadora e compare com a da condensadora.", confirmation: "Se as cores nao baterem nos mesmos numeros/letras, ha inversao." },
      { num: "02", title: "Testar continuidade ponta a ponta (desenergizado)", action: "Solte os fios nos dois lados, junte par a par em um lado e me\xE7a Ohms no outro.", confirmation: "Resistencia > 2 Ohm ou aberta indica rompimento ou emenda podre.", expectedRange: "< 1,0 Ohm" },
      { num: "03", title: "Testar fuga/curto entre condutores do cabo PP", action: "Com fios soltos nas duas pontas, me\xE7a Ohms entre todos os pares e terra.", confirmation: "Qualquer leitura diferente de OL indica isolacao derretida ou umidade." },
      { num: "04", title: "Inspecionar emendas ao longo da tubulacao", action: "Verifique se ha emendas escondidas sob fita PVC.", confirmation: "Emenda em cabo de comunicacao Inverter gera ruido e erro serial." },
      { num: "05", title: "Reapertar bornes com terminais ilhos/forquilha", action: "Refaca pontas oxidadas e aperte firmemente.", confirmation: "Garante contato eletrico estavel sem centelhamento." }
    ],
    decisionTree: [
      { condition: "SE cabo rompido, com fuga ou com emenda oxidada", action: "Substituir cabo PP continuo sem emendas (bitola conforme manual)" },
      { condition: "SE cabo integro e comunicacao continua falhando", action: "Testar circuito de comunicacao serial S/N nas placas", linkedCardId: "D-061" }
    ],
    beforeReplacingWarning: "Em Inverter, nunca deixe emendas no fio S (comunicacao) e nunca use cabo de bitola menor que 1,5 mm2.",
    safetyNote: "Desligue o disjuntor geral antes de soltar os cabos das borneiras.",
    preventionSummary: "Elimina erros intermitentes de comunicacao sem trocar placas funcionais.",
    estimatedAvoidedCost: "R$ 850 a R$ 1.500",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-interligacao"]
  },
  {
    id: "D-026",
    blockId: "eletrica",
    title: "Capacitor permanente / duplo esgotado ou estufado",
    subtitle: "Compressor ou ventilador ronca, nao ganha rotacao e desarma por termico",
    system: "Eletrica / Partida",
    equipmentTypes: ["split-conv", "cassete", "piso-teto", "janela"],
    tools: ["Capacimetro", "Multimetro", "Alicate amperimetro"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Desgaste natural por calor e horas de uso", probabilityPct: 60, level: "MUITO COMUM", detail: "O oleo/dieletrico interno perde capacitancia com o tempo." },
      { rank: 2, title: "Condensadora superaquecida ou sol direto", probabilityPct: 25, level: "COMUM", detail: "Temperatura alta acelera o esgotamento e estufa o inv\xF3lucro." },
      { rank: 3, title: "Picos de tensao da rede eletrica", probabilityPct: 15, level: "MENOS COMUM", detail: "Sobretensao rompe o filme interno do capacitor." }
    ],
    steps: [
      { num: "01", title: "Inspecionar visualmente o corpo do capacitor", action: "Verifique se ha topo estufado, vazamento de oleo ou terminal derretido.", confirmation: "Estufamento condena a peca de imediato." },
      { num: "02", title: "Descarregar o capacitor com seguranca", action: "Desligue o disjuntor, solte os fios e descarregue com resistor de carga.", confirmation: "Garante seguranca pessoal e protege o capacimetro." },
      { num: "03", title: "Medir capacitancia real em uF", action: "Conecte o capacimetro nos bornes C-HERM e C-FAN (se duplo).", confirmation: "Capacitancia fora de +/- 5% do valor da etiqueta exige troca.", expectedRange: "Etiqueta +/- 5%" },
      { num: "04", title: "Testar isolamento para carcaca metalica", action: "Me\xE7a Ohms entre terminais e corpo de aluminio.", confirmation: "Qualquer conducao indica fuga interna." },
      { num: "05", title: "Conferir tensao de isolacao (380V / 440V)", action: "Sempre substitua por capacitor de mesma capacitancia e tensao igual ou maior.", confirmation: "Usar capacitor 250V em sistema 220V causa explosao." }
    ],
    decisionTree: [
      { condition: "SE capacitancia fora de +/- 5%", action: "Substituir capacitor e medir corrente apos partida" },
      { condition: "SE capacitor bom e compressor ainda nao parte", action: "Medir bobinas C-R-S e protetor termico", linkedCardId: "D-028" }
    ],
    beforeReplacingWarning: 'Nunca substitua capacitor de 35 uF por 45 uF para "dar mais forca"; isso sobrecarrega o enrolamento auxiliar e queima o compressor.',
    safetyNote: "Capacitor carregado mantem > 300V DC; sempre descarregue antes de medir.",
    preventionSummary: "Substituicao preventiva barata que evita queima do motor do compressor ou ventilador.",
    estimatedAvoidedCost: "R$ 900 a R$ 1.800",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-capacitor"]
  },
  {
    id: "D-027",
    blockId: "eletrica",
    title: "Varistor estourado e fusivel aberto por surto eletrico",
    subtitle: "Apos chuva com raios ou queda de energia, maquina parou totalmente",
    system: "Eletrica / Protecao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Ferro de solda / Sugador"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Pico de tensao / descarga atmosferica na rede", probabilityPct: 75, level: "MUITO COMUM", detail: "O varistor (MOV) entra em curto propositalmente acima de ~275V para romper o fusivel e salvar o resto da placa." },
      { rank: 2, title: "Ligacao acidental em 380V (duas fases) ou 220V em maquina 127V", probabilityPct: 25, level: "COMUM", detail: "Erro de ligacao na instalacao estoura os varistores instantaneamente." }
    ],
    steps: [
      { num: "01", title: "Confirmar tensao correta na tomada/borneira", action: "Me\xE7a se a rede tem 127V ou 220V conforme etiqueta da maquina.", confirmation: "Impede queimar outra placa caso haja ligacao errada no quadro." },
      { num: "02", title: "Inspecionar visualmente varistores (discos azuis/amarelos)", action: "Procure rachaduras, fuligem preta ou componente partido.", confirmation: "Varistor aberto ou em curto protegeu o circuito a frente." },
      { num: "03", title: "Testar ponte retificadora e IPM apos o fusivel", action: "Me\xE7a diodos da ponte e IPM antes de colocar fusivel novo.", confirmation: "Confirma se o surto parou no varistor ou avancou." },
      { num: "04", title: "Substituir varistor e fusivel com mesma especificacao", action: "Instale varistor equivalente (ex: 14D471K para 220V) e fusivel ceramico adequado.", confirmation: "Nunca faca jumper no lugar do varistor ou do fusivel." },
      { num: "05", title: "Testar ligacao em serie com lampada de bancada", action: "Use lampada serie de teste antes de ligar direto na rede.", confirmation: "Lampada apagada ou fraca confirma ausencia de curto." }
    ],
    decisionTree: [
      { condition: "SE ponte retificadora e IPM estao intactos", action: "Trocar apenas varistor e fusivel na placa" },
      { condition: "SE ponte retificadora ou IPM tambem em curto", action: "Avaliar reparo de potencia ou troca da placa", linkedCardId: "D-071" }
    ],
    beforeReplacingWarning: "Jamais deixe a placa sem varistor ou coloque um pedaco de fio no lugar do fusivel; na proxima oscilacao a placa inteira carboniza.",
    safetyNote: "Use oculos de protecao ao energizar placa recuperada pela primeira vez.",
    preventionSummary: "Recuperacao economica da placa mantendo todas as protecoes originais de fabrica.",
    estimatedAvoidedCost: "R$ 750 a R$ 1.400",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa", "srv-adequacao-eletrica"]
  },
  {
    id: "D-028",
    blockId: "eletrica",
    title: "Compressor convencional em curto, aberto ou travado (C-R-S)",
    subtitle: "Capacitor bom e 220V chegando nos bornes, mas compressor nao gira ou desarma",
    system: "Eletrica / Compressor",
    equipmentTypes: ["split-conv", "janela", "piso-teto"],
    tools: ["Multimetro", "Alicate amperimetro"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Protetor termico (klixon) aberto por superaquecimento", probabilityPct: 35, level: "MUITO COMUM", detail: "Compressor muito quente abre o contato interno ou externo ate esfriar." },
      { rank: 2, title: "Travamento mecanico interno por falta de lubrificacao", probabilityPct: 30, level: "COMUM", detail: "Oleo contaminado ou perdido por vazamento trava o eixo." },
      { rank: 3, title: "Bobina aberta ou em curto para a carcaca", probabilityPct: 25, level: "COMUM", detail: "Rompimento do fio esmaltado interno ou queima por acidez." },
      { rank: 4, title: "Terminal do compressor derretido / oxidado (bornes C-R-S)", probabilityPct: 10, level: "MENOS COMUM", detail: "Conector frouxo gerou mau contato e derreteu o chicote no borne." }
    ],
    steps: [
      { num: "01", title: "Inspecionar plugue e bornes C, R, S do compressor", action: "Retire a tampa protetora e observe se ha terminal carbonizado.", confirmation: "Conector frouxo queima o pino mas as vezes o compressor ainda esta bom." },
      { num: "02", title: "Resfriar compressor se estiver muito quente", action: "Se a carcaca estiver > 75 C, aguarde esfriar antes de concluir bobina aberta.", confirmation: "Protetor termico interno abre em alta temperatura e fecha ao esfriar." },
      { num: "03", title: "Medir resistencia entre C-R, C-S e R-S", action: "Me\xE7a com multimetro em Ohms (escala baixa).", confirmation: "A soma C-R + C-S deve ser igual a R-S (com tolerancia de +/- 5%).", expectedRange: "C-R + C-S = R-S" },
      { num: "04", title: "Testar isolamento para a carcaca (massa)", action: "Me\xE7a cada pino contra um ponto raspado no tubo de cobre.", confirmation: "Deve indicar circuito aberto (OL / > 2 MOhm)." },
      { num: "05", title: "Medir corrente de partida com capacitor novo", action: "Teste partida com capacitor validado.", confirmation: "Se puxar LRA (ex: 30A+) e desarmar em 3s, ha travamento mecanico." }
    ],
    decisionTree: [
      { condition: "SE soma C-R + C-S = R-S e nao ha fuga a massa, mas trava", action: "Avaliar travamento mecanico e troca do compressor" },
      { condition: "SE apenas terminal frouxo sem dano ao pino herm\xE9tico", action: "Refazer terminais com conectores novos de alta temperatura" }
    ],
    beforeReplacingWarning: 'Um compressor quente sempre mede "aberto" entre C-R e C-S porque o klixon interno esta aberto. Nunca condene compressor pelando de quente.',
    safetyNote: "Nao energize compressor sem a tampa de protecao dos bornes se houver risco de pino soltar.",
    preventionSummary: "Diagnostico definitivo entre falha de terminal, protetor termico e queima real.",
    estimatedAvoidedCost: "R$ 1.100 a R$ 2.100",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-capacitor", "srv-carga-r32"]
  },
  {
    id: "D-029",
    blockId: "eletrica",
    title: "Motor ventilador externo convencional nao gira ou gira ao contrario",
    subtitle: "Ventilador da condensadora parado, lento ou rodando invertido",
    system: "Eletrica / Ventilacao",
    equipmentTypes: ["split-conv", "cassete", "piso-teto", "janela"],
    tools: ["Multimetro", "Capacimetro"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Capacitor do ventilador fraco ou aberto", probabilityPct: 50, level: "MUITO COMUM", detail: "Sem defasagem do capacitor o motor nao parte ou gira devagar." },
      { rank: 2, title: "Ligacao invertida nos fios do motor apos troca", probabilityPct: 20, level: "COMUM", detail: "Inverter comum/auxiliar faz a helice girar ao contrario sem puxar ar." },
      { rank: 3, title: "Rolamento travado ou protetor termico interno aberto", probabilityPct: 20, level: "COMUM", detail: "Motor superaquece por eixo preso." },
      { rank: 4, title: "Rele da placa ou chicote rompido", probabilityPct: 10, level: "MENOS COMUM", detail: "Sem 220V chegando no motor." }
    ],
    steps: [
      { num: "01", title: "Girar a helice manualmente (desligado)", action: "Verifique se gira leve e sem folga axial excessiva.", confirmation: "Eixo duro indica rolamento danificado." },
      { num: "02", title: "Medir capacitor do ventilador (1,5 a 6 uF)", action: "Teste fora do circuito com capacimetro.", confirmation: "Qualquer perda > 5% compromete o torque.", expectedRange: "Etiqueta +/- 5%" },
      { num: "03", title: "Medir 220V nos fios do motor quando compressor entra", action: "Me\xE7a na borneira ou chicote do motor.", confirmation: "Se chega tensao e o capacitor esta bom, o defeito e no motor." },
      { num: "04", title: "Medir bobinas pelo esquema da etiqueta do motor", action: "Identifique Comum, Trabalho e Auxiliar e me\xE7a Ohms.", confirmation: "Valor aberto indica bobina ou fusivel termico interno aberto." },
      { num: "05", title: "Conferir sentido de giro da helice", action: "O ar deve ser soprado para fora da condensadora (pela grade frontal).", confirmation: "Se soprar para tras, conferir esquema de ligacao no capacitor." }
    ],
    decisionTree: [
      { condition: "SE capacitor alterado", action: "Trocar capacitor do ventilador", linkedCardId: "D-026" },
      { condition: "SE bobina aberta ou rolamento travado", action: "Substituir motor ventilador externo" }
    ],
    beforeReplacingWarning: "Motor girando ao contrario empurra ar quente de volta para a serpentina e faz o compressor desarmar por alta pressao.",
    safetyNote: "Mantenha maos afastadas da helice ao testar energizacao.",
    preventionSummary: "Mantem condensacao eficiente e evita sobrecarga no compressor.",
    estimatedAvoidedCost: "R$ 500 a R$ 1.200",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-motor-cond", "srv-capacitor"]
  },
  {
    id: "D-030",
    blockId: "eletrica",
    title: "Subtensao, aquecimento de fios ou tomada derretendo",
    subtitle: "Queda de tensao na rede faz maquina perder forca, piscar LEDs ou cheirar a queimado",
    system: "Eletrica / Alimentacao",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Multimetro", "Alicate amperimetro", "Termometro infravermelho"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Plugue de tomada comum 10A/20A com mau contato", probabilityPct: 45, level: "MUITO COMUM", detail: "Aparelhos acima de 12.000 BTU ou uso continuo aquecem pinos de tomada comum." },
      { rank: 2, title: "Fiacao da parede fina (< 2,5 mm2) ou compartilhada", probabilityPct: 35, level: "MUITO COMUM", detail: "Queda de tensao excessiva na linha quando o compressor acelera." },
      { rank: 3, title: "Parafuso de disjuntor ou borneira frouxo", probabilityPct: 20, level: "COMUM", detail: "Ponto quente que carboniza o isolamento do fio." }
    ],
    steps: [
      { num: "01", title: "Medir tensao em repouso vs tensao em carga maxima", action: "Me\xE7a na borneira da maquina parada e depois com compressor a 100%.", confirmation: "Queda acima de 10V ou valor < 198V indica problema na linha eletrica.", expectedRange: "Queda <= 4%" },
      { num: "02", title: "Inspecionar tomada, plugue e disjuntor por calor", action: "Observe escurecimento ou me\xE7a temperatura nos bornes.", confirmation: "Conector acima de 55 C denuncia mau contato perigoso." },
      { num: "03", title: "Conferir bitola do cabo de alimentacao", action: "Verifique se atende no minimo 2,5 mm2 (ate 18k) ou 4,0 mm2 (24k+).", confirmation: "Bitola subdimensionada causa subtensao na condensadora." },
      { num: "04", title: "Avaliar existencia de aterramento real", action: "Me\xE7a tensao Fase-Terra vs Fase-Neutro.", confirmation: "Falta de terra aumenta risco de queima de placa Inverter por surto." },
      { num: "05", title: "Recomendar ou executar ligacao direta segura", action: "Substituir tomada derretida por caixa com conector ceramico/sindal ou disjuntor dedicado.", confirmation: "Elimina ponto de faiscamento." }
    ],
    decisionTree: [
      { condition: "SE queda de tensao > 10% no circuito", action: "Passar circuito exclusivo do quadro com bitola adequada" },
      { condition: "SE tomada derretida", action: "Eliminar tomada comum e ligar direto em borneira/disjuntor dedicado" }
    ],
    beforeReplacingWarning: "Placa Inverter condenada sem corrigir tomada derretida ou subtensao vai queimar de novo na mesma semana.",
    safetyNote: "Risco serio de incendio em tomadas derretidas; desligue o circuito antes de manusear.",
    preventionSummary: "Protege o patrimonio do cliente contra incendio e preserva a vida util da placa Inverter.",
    estimatedAvoidedCost: "R$ 1.000 a R$ 2.500",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-adequacao-eletrica"]
  },
  {
    id: "D-031",
    blockId: "eletrica",
    title: "Ventilador da evaporadora nao gira ou varia velocidade",
    subtitle: "Turbina interna parada, muito lenta ou dando trancos antes de erro/desarme",
    system: "Eletrica / Evaporadora",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Capacimetro"],
    diagramType: "bldc-eev-4way",
    causes: [
      { rank: 1, title: "Capacitor do motor interno fraco (1 a 2,5 uF na placa)", probabilityPct: 35, level: "MUITO COMUM", detail: "Em motores AC/PG, o capacitor retangular soldado na placa perde capacitancia." },
      { rank: 2, title: "Motor BLDC ou sensor Hall (feedback de RPM) com defeito", probabilityPct: 30, level: "MUITO COMUM", detail: "Placa nao recebe sinal PG/FG e desliga em ~60 segundos por seguranca." },
      { rank: 3, title: "Turbina travada por mancal/bucha seca ou objeto", probabilityPct: 20, level: "COMUM", detail: "Atrito impede partida suave." },
      { rank: 4, title: "Triac / opto-triac ou driver da placa interna danificado", probabilityPct: 15, level: "MENOS COMUM", detail: "Placa nao envia tensao variavel ou fica em curto mantendo velocidade maxima." }
    ],
    steps: [
      { num: "01", title: "Girar a turbina com a mao (desligado)", action: "Sinta se o giro esta livre e silencioso.", confirmation: "Peso ou rangido indica mancal/rolamento travado." },
      { num: "02", title: "Identificar se o motor e AC (3 fios + Hall) ou BLDC (5 fios)", action: "Observe os conectores que saem do motor para a placa interna.", confirmation: "Motor AC usa capacitor na placa; BLDC usa ~310V DC + 15V + VSP + FG." },
      { num: "03", title: "Medir capacitor do motor na placa (se AC)", action: "Dessolde uma perna ou me\xE7a o capacitor retangular (1,2 a 2,5 uF).", confirmation: "Capacitor caido faz turbina nao partir ou girar fraca." },
      { num: "04", title: "Medir tensoes de alimentacao no conector do motor", action: "Com placa ligada e em modo FAN, me\xE7a tensao chegando ao motor.", confirmation: "Se chega tensao normal e o eixo esta livre mas nao gira, motor esta queimado." },
      { num: "05", title: "Testar retorno Hall / FG", action: "Gire a turbina devagar com a mao e me\xE7a pulso no pino de retorno (5V oscilando).", confirmation: "Sem pulso durante giro confirma sensor Hall danificado." }
    ],
    decisionTree: [
      { condition: "SE capacitor da placa abaixo de 90%", action: "Substituir capacitor do motor ventilador na placa" },
      { condition: "SE motor BLDC em curto ou sem retorno FG", action: "Substituir motor ventilador da evaporadora" }
    ],
    beforeReplacingWarning: "Se a turbina gira no maximo mesmo com o aparelho desligado (em standby), o Triac da placa entrou em curto \u2014 nao e defeito do motor.",
    safetyNote: "Em motores BLDC internos existem 310 V CC nos pinos de potencia; cuidado ao medir energizado.",
    preventionSummary: "Reparo exato entre capacitor de R$ 15, motor ou placa interna.",
    estimatedAvoidedCost: "R$ 400 a R$ 850",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-motor-evap", "srv-reparo-placa"]
  },
  {
    id: "D-032",
    blockId: "eletrica",
    title: "Motor ventilador gira direto mesmo com aparelho desligado",
    subtitle: "Basta subir o disjuntor que a turbina dispara em velocidade maxima",
    system: "Eletrica / Placa Interna",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Ferro de solda"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Triac de acionamento do motor em curto na placa", probabilityPct: 75, level: "MUITO COMUM", detail: "Um pico de corrente colocou os terminais MT1 e MT2 do Triac em curto direto." },
      { rank: 2, title: "Optoacoplador (MOC) em curto mantendo gate acionado", probabilityPct: 15, level: "COMUM", detail: "Dispara o Triac continuamente." },
      { rank: 3, title: "Funcao de autolimpeza/secagem de serpentina ativa (Normal)", probabilityPct: 10, level: "MENOS COMUM", detail: "Alguns aparelhos continuam ventilando por 5 a 15 min apos desligar no controle." }
    ],
    steps: [
      { num: "01", title: "Verificar se nao e funcao pos-secagem (Auto Clean)", action: 'Desligue e aguarde ou observe se o display indica "CL" / "SC" / ventilador por 10 min.', confirmation: "Se for assim que sobe o disjuntor sem ligar pelo controle, nao e Auto Clean." },
      { num: "02", title: "Testar Triac do ventilador na placa (desenergizado)", action: "Me\xE7a continuidade entre os pinos principais (MT1 e MT2) do Triac.", confirmation: "Bip / 0 Ohm entre MT1 e MT2 confirma Triac em curto." },
      { num: "03", title: "Inspecionar resistor e opto-triac (MOC) acoplados", action: "Verifique se ha resistor aberto ou MOC em curto.", confirmation: "Troca conjunta evita retorno." },
      { num: "04", title: "Avaliar estado do motor antes de religar", action: "Me\xE7a bobinas e capacitor do motor.", confirmation: "Motor pesado ou em curto pode ter queimado o Triac." }
    ],
    decisionTree: [
      { condition: "SE Triac em curto na placa", action: "Substituir Triac e opto-triac na placa interna", linkedCardId: "D-031" },
      { condition: "SE apenas funcao Auto Clean apos desligar no controle", action: "Explicar ao cliente que e comportamento normal de fabrica" }
    ],
    beforeReplacingWarning: "Nao troque o motor da evaporadora quando ele dispara direto ao ligar o disjuntor; o motor apenas obedece a tensao enviada pelo Triac em curto.",
    safetyNote: "Descarregue a placa antes de soldar componentes SMD ou THT.",
    preventionSummary: "Reparo de placa de baixo custo preservando motor e placa originais.",
    estimatedAvoidedCost: "R$ 500 a R$ 950",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-033",
    blockId: "eletrica",
    title: "Protetor termico externo desarmando repetidamente",
    subtitle: "Klixon abre com estalo metalico, compressor para e volta 15 min depois",
    system: "Eletrica / Protecao Compressor",
    equipmentTypes: ["split-conv", "janela"],
    tools: ["Alicate amperimetro", "Multimetro", "Termometro"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Corrente alta por condensadora suja ou ventilador parado", probabilityPct: 40, level: "MUITO COMUM", detail: "Calor excessivo da carcaca somado a corrente alta abre o bimetal." },
      { rank: 2, title: "Capacitor permanente alterado", probabilityPct: 30, level: "MUITO COMUM", detail: "Aumenta corrente de trabalho e aquecimento das bobinas." },
      { rank: 3, title: "Protetor termico cansado (bimetallico fatigado)", probabilityPct: 20, level: "COMUM", detail: "Apos muitos desarmes, abre antes da temperatura/corrente nominal." },
      { rank: 4, title: "Falta de fluido refrigerante aquecendo compressor", probabilityPct: 10, level: "MENOS COMUM", detail: "O gas frio de succao que resfria o motor nao esta retornando." }
    ],
    steps: [
      { num: "01", title: "Medir corrente no fio do comum (C) antes do corte", action: "Prenda o alicate amperimetro e compare com RLA da etiqueta.", confirmation: "Se a corrente estiver normal e ainda abrir, o klixon pode estar fatigado." },
      { num: "02", title: "Medir temperatura do topo do compressor", action: "Use termometro de contato proximo ao protetor.", confirmation: "Carcaca > 100 C indica aquecimento real por condensacao ou falta de gas." },
      { num: "03", title: "Testar capacitor do compressor", action: "Me\xE7a em uF fora do circuito.", confirmation: "Capacitor fraco causa aquecimento rapido." },
      { num: "04", title: "Testar resistencia do protetor termico frio", action: "Com compressor frio, me\xE7a Ohms atraves do klixon.", confirmation: "Deve ser < 0,5 Ohm; resistencia alta aquece o proprio terminal." }
    ],
    decisionTree: [
      { condition: "SE corrente alta + condensadora quente", action: "Limpar condensadora e testar ventilador/capacitor", linkedCardId: "D-002" },
      { condition: "SE corrente normal e compressor frio mas klixon abre", action: "Substituir protetor termico pela especificacao original" }
    ],
    beforeReplacingWarning: "JAMAIS fa\xE7a ligacao direta eliminando o protetor termico. Sem ele, um travamento causa incendio ou explosao do borne.",
    safetyNote: "Aguarde o compressor esfriar antes de manusear o protetor termico.",
    preventionSummary: "Mantem a seguranca termica do compressor enquanto corrige a causa do aquecimento.",
    estimatedAvoidedCost: "R$ 1.100 a R$ 2.000",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-capacitor", "srv-higienizacao"]
  },
  {
    id: "D-034",
    blockId: "eletrica",
    title: "Contatora batendo, faiscando ou nao atracando",
    subtitle: "Em maquinas Piso-Teto / Convencionais maiores, contatora nao fecha ou faz zumbido forte",
    system: "Eletrica / Comando Potencia",
    equipmentTypes: ["piso-teto", "cassete", "split-conv"],
    tools: ["Multimetro", "Alicate amperimetro"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Subtensao na bobina de acionamento (A1-A2) ou mau contato no comando", probabilityPct: 35, level: "MUITO COMUM", detail: 'Tensao baixa faz a contatora "metralhar" (abrir e fechar rapido).' },
      { rank: 2, title: "Formigas, lagartixas ou poeira travando o nucleo magnetico", probabilityPct: 30, level: "MUITO COMUM", detail: "Insetos entram entre os contatos de cobre impedindo fechamento." },
      { rank: 3, title: "Bobina da contatora queimada (aberta)", probabilityPct: 20, level: "COMUM", detail: "Chega 220V em A1-A2 mas nao cria campo magnetico." },
      { rank: 4, title: "Contatos principais carbonizados / com perda de fase", probabilityPct: 15, level: "MENOS COMUM", detail: "Entra 220V/380V em cima mas nao sai embaixo (especialmente em trifasico)." }
    ],
    steps: [
      { num: "01", title: "Medir tensao nos terminais A1 e A2 da bobina", action: "Ligue no controle e me\xE7a tensao chegando na bobina da contatora.", confirmation: "Sem 220V em A1-A2 o problema esta na placa interna ou cabo de comando.", expectedRange: "198 a 242 V~" },
      { num: "02", title: "Medir resistencia da bobina A1-A2 (desenergizada)", action: "Solte um fio de A1 e me\xE7a Ohms na bobina.", confirmation: "OL indica bobina queimada.", expectedRange: "300 a 1200 Ohm" },
      { num: "03", title: "Medir entrada vs saida nos polos de potencia (L1/T1, L2/T2, L3/T3)", action: "Com contatora atracada, me\xE7a tensao entre as fases na saida.", confirmation: "Queda de tensao entre entrada e saida do mesmo polo confirma contato queimado." },
      { num: "04", title: "Inspecionar presenca de insetos e oxido", action: "Desligue energia e verifique sujeira no mecanismo.", confirmation: "Contatos carbonizados exigem troca da contatora." }
    ],
    decisionTree: [
      { condition: "SE bobina aberta ou contatos queimados", action: "Substituir contatora (mesma tensao de bobina e corrente AC-3)" },
      { condition: "SE tensao oscila em A1-A2", action: "Revisar rele da placa interna e cabo de comando", linkedCardId: "D-025" }
    ],
    beforeReplacingWarning: "Em trifasico, um unico contato carbonizado da contatora deixa o compressor rodando em 2 fases \u2014 isso queima o compressor em minutos.",
    safetyNote: "Trabalhe com quadro desligado ao testar ou substituir contatoras de 220V/380V.",
    preventionSummary: "Evita queima de compressor trifasico ou monofasico por falta de fase ou repique.",
    estimatedAvoidedCost: "R$ 1.800 a R$ 4.500",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-contatora"]
  },
  {
    id: "D-035",
    blockId: "eletrica",
    title: "Reator / Indutor PFC aberto ou superaquecendo",
    subtitle: "Sem tensao DC no barramento ou barulho de vibracao magnetica na condensadora",
    system: "Eletrica / Inverter PFC",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Termometro"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Conector do reator PFC frouxo ou oxidado", probabilityPct: 45, level: "MUITO COMUM", detail: "O reator fica ligado em serie antes da ponte/PFC; se soltar, o barramento DC zera." },
      { rank: 2, title: "Parafusos de fixacao frouxos gerando vibracao (ronco)", probabilityPct: 30, level: "COMUM", detail: "Chapas do nucleo vibram contra o chassi da condensadora." },
      { rank: 3, title: "Enrolamento do reator aberto ou em curto com a carcaca", probabilityPct: 25, level: "MENOS COMUM", detail: "Sobrecorrente ou umidade rompeu a bobina." }
    ],
    steps: [
      { num: "01", title: "Localizar o reator (transformador pesado fixado na lata)", action: "Siga os dois fios grossos que saem da placa condensadora ate o reator.", confirmation: "Conferir se os terminais estao firmes e sem queimadura." },
      { num: "02", title: "Medir continuidade entre os dois fios do reator (desplugado)", action: "Com placa desenergizada, desconecte o reator e me\xE7a Ohms.", confirmation: "Deve dar resistencia muito baixa (quase curto, < 2 Ohm). Se der OL, esta aberto.", expectedRange: "0,2 a 2,0 Ohm" },
      { num: "03", title: "Testar isolamento para a carcaca metalica do reator", action: "Me\xE7a entre cada fio e o nucleo de ferro do reator.", confirmation: "Qualquer conducao indica fuga para massa (desarma DR/disjuntor)." },
      { num: "04", title: "Verificar aperto mecanico e borrachas de apoio", action: "Reaperte parafusos de fixacao se houver ronco magnetico.", confirmation: "Elimina vibracao estrutural." }
    ],
    decisionTree: [
      { condition: "SE reator aberto (OL)", action: "Substituir reator PFC com mesma indutancia/corrente" },
      { condition: "SE reator ok e barramento DC ainda 0V", action: "Testar ponte retificadora e fusivel/PTC na placa", linkedCardId: "D-070" }
    ],
    beforeReplacingWarning: "Muitos tecnicos trocam a placa condensadora inteira achando que nao gera 310V, quando apenas o fio do reator externo estava solto ou aberto.",
    safetyNote: "Descarregue o barramento DC antes de desconectar o reator.",
    preventionSummary: "Economia imediata evitando compra de placa condensadora por falha no reator externo.",
    estimatedAvoidedCost: "R$ 950 a R$ 1.700",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa"]
  }
];

// src/data/cards/block04AguaGelo.ts
var BLOCK_04_CARDS = [
  {
    id: "D-036",
    blockId: "agua-gelo",
    title: "Evaporadora vazando agua na parede (escorrendo por baixo)",
    subtitle: "Agua pingando pelas aletas, pela tampa frontal ou escorrendo pela parede abaixo da unidade",
    system: "Hidraulica / Drenagem",
    equipmentTypes: ["split-conv", "split-inverter", "piso-teto"],
    tools: ["Nivel de bolha", "Garrafa com agua", "Lanterna"],
    diagramType: "drain-and-ice",
    causes: [
      { rank: 1, title: "Dreno entupido por lodo/biofilme (gelatina) na bandeja ou mangueira", probabilityPct: 55, level: "MUITO COMUM", detail: "Ac\xFAmulo de fungos e poeira fecha o furo de saida da bandeja ou curva da mangueira." },
      { rank: 2, title: "Mangueira de dreno com barriga (contrapendente) ou ponta submersa", probabilityPct: 20, level: "MUITO COMUM", detail: "Bolsao de ar ou agua parada na ponta cria sifao invertido e impede escoamento." },
      { rank: 3, title: "Evaporadora desnivelada para o lado oposto ao dreno", probabilityPct: 15, level: "COMUM", detail: "Agua transborda pela lateral da bandeja." },
      { rank: 4, title: "Bandeja trincada ou calha traseira desconectada", probabilityPct: 10, level: "MENOS COMUM", detail: "Trinca plastica ou falta de dreno auxiliar." }
    ],
    steps: [
      { num: "01", title: "Observar por onde a agua cai", action: "Ilumine por baixo: se cai pelas aletas/turbina, a bandeja transbordou ou ha gelo.", confirmation: "Direciona entre dreno entupido e congelamento/sudacao." },
      { num: "02", title: "Despejar agua aos poucos na bandeja e observar escoamento", action: "Use garrafa com bico e veja se a agua desce rapido pelo furo do dreno.", confirmation: "Se empo\xE7ar na bandeja, ha obstrucao na saida ou na mangueira." },
      { num: "03", title: "Conferir nivelamento da evaporadora", action: "Coloque nivel de bolha na base inferior da unidade.", confirmation: "Maquina nao pode pender contra a saida do dreno." },
      { num: "04", title: "Inspecionar trajeto e ponta final do dreno", action: "Verifique se a mangueira nao esta dobrada, dentro de balde cheio ou com subida.", confirmation: "Ponta submersa bloqueia a saida por pressao de ar." },
      { num: "05", title: "Desobstruir com pressao controlada (nitrogenio/bomba) e limpar bandeja", action: "Limpe o bico da bandeja e lave a tubulacao de dreno.", confirmation: "Teste com 500 ml de agua escoando livremente." }
    ],
    decisionTree: [
      { condition: "SE agua acumula na bandeja e nao desce", action: "Desobstruir dreno e higienizar bandeja", linkedCardId: "D-037" },
      { condition: "SE agua pinga pela aleta com bandeja vazia", action: "Verificar congelamento de serpentina ou sudacao por falta de isolamento", linkedCardId: "D-039" }
    ],
    beforeReplacingWarning: "Nunca assopre o dreno com a boca sem desconectar (risco biologico) nem aplique pressao extrema de nitrogenio em tubo colado dentro da parede para nao estourar a conexao.",
    safetyNote: "Proteja tomadas ou moveis abaixo da evaporadora durante o teste com agua.",
    preventionSummary: "Evita danos a pintura, gesso, piso laminado e aparelhos eletronicos do cliente.",
    estimatedAvoidedCost: "R$ 500 a R$ 2.000",
    relatedCalculator: "deltat",
    suggestedServices: ["srv-dreno", "srv-higienizacao"]
  },
  {
    id: "D-037",
    blockId: "agua-gelo",
    title: "Dreno entope com frequencia / retorno de mau cheiro",
    subtitle: "Tecnico desentope e em poucos dias volta a vazar ou sobe cheiro de esgoto",
    system: "Hidraulica / Infraestrutura",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Lanterna", "Garrafa de teste", "Sifao / Respiro"],
    diagramType: "drain-and-ice",
    causes: [
      { rank: 1, title: "Falta de higienizacao da serpentina e bandeja (lodo ativo)", probabilityPct: 45, level: "MUITO COMUM", detail: "Desentupir apenas a mangueira deixa a massa de fungos na bandeja pronta para descer." },
      { rank: 2, title: "Dreno ligado direto em esgoto sem sifao ou com dreno duplo sem respiro", probabilityPct: 35, level: "COMUM", detail: "Pressao negativa da turbina puxa ar/cheiro do esgoto ou cria bolha de ar." },
      { rank: 3, title: "Mangueira corrugada fina dobrada atras da maquina", probabilityPct: 20, level: "COMUM", detail: "Curva fechada retem sujeira rapidamente." }
    ],
    steps: [
      { num: "01", title: "Inspecionar bandeja principal e bandeja traseira", action: "Veja se ha biofilme acumulado ao redor do furo de drenagem.", confirmation: "Se houver gelatina na bandeja, precisa de limpeza quimica." },
      { num: "02", title: "Verificar onde o dreno termina na parede/externo", action: "Confirme se entra em ralo de esgoto sem sifao.", confirmation: "Ligacao sem sifao gera retorno de odor e pode puxar ar bloqueando o fluxo." },
      { num: "03", title: "Testar estrangulamento atras da evaporadora", action: "Solte a trava inferior e levante levemente a unidade.", confirmation: "Mangueira prensada entre parede e tubulacao de cobre fecha a passagem." },
      { num: "04", title: "Garantir caimento minimo de 1 a 2%", action: "Verifique inclinacao continua ate a descarga.", confirmation: "Trechos planos acumulam sedimento." }
    ],
    decisionTree: [
      { condition: "SE lodo na bandeja e serpentina", action: "Executar higienizacao tecnica completa + aplicacao de pastilha bactericida" },
      { condition: "SE mau cheiro vindo do ralo", action: "Instalar sifao ou valvula seca no ponto de drenagem" }
    ],
    beforeReplacingWarning: "Passar arame no dreno pode furar a mangueira corrugada dentro da parede e gerar infiltracao oculta.",
    safetyNote: "Use luvas e mascara ao limpar biofilme de bandeja.",
    preventionSummary: "Resolve definitivamente vazamentos recorrentes e odores de esgoto.",
    estimatedAvoidedCost: "R$ 400 a R$ 1.200",
    suggestedServices: ["srv-dreno", "srv-higienizacao"]
  },
  {
    id: "D-038",
    blockId: "agua-gelo",
    title: "Evaporadora cuspindo gotas de agua pelas aletas",
    subtitle: "Pequenos respingos sao lancados junto com o vento para o quarto",
    system: "Fluxo de Ar / Dreno",
    equipmentTypes: ["split-conv", "split-inverter", "piso-teto"],
    tools: ["Lanterna", "Termometro"],
    diagramType: "airflow-noise",
    causes: [
      { rank: 1, title: "Turbina e serpentina muito sujas (desvio de gotas)", probabilityPct: 50, level: "MUITO COMUM", detail: "Sujeira cria pontos onde a condensacao pinga direto sobre a turbina em vez de escorrer pelas aletas." },
      { rank: 2, title: "Ventilador em velocidade alta com serpentina parcialmente obstruida", probabilityPct: 25, level: "COMUM", detail: "Aumento de velocidade localizada arrasta gotas de condensado." },
      { rank: 3, title: "Isolamento interno descolado ou tampa mal encaixada", probabilityPct: 15, level: "COMUM", detail: "Condensacao externa na carcaca plastica escorre para o bocal." },
      { rank: 4, title: "Falta parcial de gas criando pontos sub-zero na serpentina", probabilityPct: 10, level: "MENOS COMUM", detail: "Gelo derrete em blocos e respinga." }
    ],
    steps: [
      { num: "01", title: "Iluminar serpentina e turbina em busca de biofilme", action: "Observe gotas presas em poeira na parte frontal/inferior da serpentina.", confirmation: "Poeira quebra a tensao superficial e faz a agua pingar fora da bandeja." },
      { num: "02", title: "Checar se a bandeja auxiliar traseira nao transbordou", action: "Verifique vedacao entre serpentina e caixa plastica.", confirmation: "Serpentina torta deixa agua cair direto na turbina." },
      { num: "03", title: "Verificar se ha inicio de congelamento", action: "Me\xE7a temperatura nas curvas da serpentina.", confirmation: "Subcarga gera geada que derrete e respinga." },
      { num: "04", title: "Testar comportamento em velocidade Baixa vs Alta", action: "Observe se o respingo para ao reduzir velocidade.", confirmation: "Confirma arraste aerodinamico por sujeira." }
    ],
    decisionTree: [
      { condition: "SE sujeira na serpentina e turbina", action: "Higienizacao completa restaurando escoamento laminar" },
      { condition: "SE serpentina formando gelo localizado", action: "Checar superaquecimento e vazamento de gas", linkedCardId: "D-039" }
    ],
    beforeReplacingWarning: "Nao troque a turbina ou placa antes de lavar a serpentina; 80% dos casos de respingo sao sujeira desviando a agua.",
    safetyNote: "Desligue da tomada antes de inserir lanterna ou ferramenta perto da turbina.",
    preventionSummary: "Solucao rapida com higienizacao tecnica garantindo conforto ao usuario.",
    estimatedAvoidedCost: "R$ 350 a R$ 700",
    suggestedServices: ["srv-higienizacao"]
  },
  {
    id: "D-039",
    blockId: "agua-gelo",
    title: "Serpentina da evaporadora congelando (bloco de gelo)",
    subtitle: "Aletas ficam cobertas de gelo branco, vento para de sair e depois derrete molhando tudo",
    system: "Refrigeracao / Fluxo de Ar",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Manifold", "Termometro", "Multimetro"],
    diagramType: "drain-and-ice",
    causes: [
      { rank: 1, title: "Fluxo de ar bloqueado (filtro/turbina suja ou ventilador lento)", probabilityPct: 45, level: "MUITO COMUM", detail: "Sem calor do ar passando pela serpentina, a pressao cai abaixo de 0 C." },
      { rank: 2, title: "Falta de fluido refrigerante (vazamento)", probabilityPct: 35, level: "MUITO COMUM", detail: "Baixa pressao de evaporacao congela inicialmente o cano fino e a entrada da serpentina." },
      { rank: 3, title: "Sensor NTC de tubo (degelo) alterado ou solto da serpentina", probabilityPct: 10, level: "COMUM", detail: "Placa nao detecta temperatura negativa e nao desliga o compressor para degelo." },
      { rank: 4, title: "Rele colado mantendo compressor ligado direto", probabilityPct: 10, level: "MENOS COMUM", detail: "Mesmo desligado no controle, compressor continua gelando sem ventilador." }
    ],
    steps: [
      { num: "01", title: "Desligar modo Frio e colocar apenas em VENTILAR (FAN) para degelo", action: "Nunca quebre o gelo com faca ou chave de fenda para nao furar o cobre.", confirmation: "Derreta o gelo totalmente antes de qualquer medicao." },
      { num: "02", title: "Inspecionar filtros, serpentina e rotacao da turbina", action: "Verifique se ha bloqueio de ar ou capacitor do motor interno fraco.", confirmation: "Sujeira ou turbina lenta e a causa #1 de congelamento total." },
      { num: "03", title: "Medir pressao de succao e Superaquecimento apos degelo", action: "Com maquina limpa e seca, conecte manifold.", confirmation: "Pressao baixa (< 100 PSI em R410A/R32 ou < 55 PSI em R22) com SH alto confirma falta de gas." },
      { num: "04", title: "Testar sensor de tubo (degelo) na evaporadora", action: "Confira se o bulbo esta bem encaixado no pochete de cobre e me\xE7a em kOhm.", confirmation: "Sensor fora da curva nao protege contra congelamento." },
      { num: "05", title: "Verificar se o compressor desliga ao colocar em standby", action: "Confirme que nao ha rele colado.", confirmation: "Descarta congelamento por compressor direto." }
    ],
    decisionTree: [
      { condition: "SE filtros/turbina sujos", action: "Higienizar evaporadora e retestar pressao" },
      { condition: "SE maquina limpa e pressao baixa com SH alto", action: "Pesquisar vazamento com nitrogenio e refazer carga", linkedCardId: "D-004" },
      { condition: "SE sensor de tubo fora da curva", action: "Substituir sensor NTC de serpentina", linkedCardId: "D-012" }
    ],
    beforeReplacingWarning: "NUNCA complete gas com a evaporadora suja ou com gelo! A pressao falsa vai fazer voce colocar fluido em excesso.",
    safetyNote: "Jamais use objeto pontiagudo para raspar gelo da serpentina de aluminio/cobre.",
    preventionSummary: "Evita golpe de liquido no compressor causado pelo degelo descontrolado.",
    estimatedAvoidedCost: "R$ 900 a R$ 1.800",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-higienizacao", "srv-carga-r32"]
  },
  {
    id: "D-040",
    blockId: "agua-gelo",
    title: "Cano fino (liquido) ou cano grosso (succao) congelando",
    subtitle: "Formacao de gelo branco nas valvulas externas ou na tubulacao de cobre",
    system: "Refrigeracao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Manifold", "Termometro de contato"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Cano FINO congelando: falta de fluido refrigerante ou restricao", probabilityPct: 50, level: "MUITO COMUM", detail: "Pressao cai tanto que o fluido ja evapora abaixo de 0 C logo apos a valvula fina." },
      { rank: 2, title: "Cano GROSSO congelando: fluxo de ar bloqueado na evaporadora ou excesso de fluido", probabilityPct: 40, level: "MUITO COMUM", detail: "Fluido nao ferve totalmente na evaporadora e volta liquido congelando o retorno." },
      { rank: 3, title: "Registro/valvula de servico semi-aberta", probabilityPct: 10, level: "MENOS COMUM", detail: "Cria expansao localizada na propria valvula." }
    ],
    steps: [
      { num: "01", title: "Identificar QUAL tubo esta congelando primeiro", action: "Observe se o gelo nasce no tubo fino (alta/expansao) ou apenas no tubo grosso (succao).", confirmation: "Tubo fino = subcarga/restricao; Tubo grosso = fluxo de ar/sobrecarga." },
      { num: "02", title: "Verificar se valvulas Allen estao 100% abertas", action: "Confirme abertura total nos registros de servico.", confirmation: "Descarta estrangulamento na valvula." },
      { num: "03", title: "Inspecionar fluxo de ar da evaporadora", action: "Limpe filtros e verifique velocidade da turbina.", confirmation: "Elimina falso diagnostico de excesso de gas." },
      { num: "04", title: "Medir pressao e Superaquecimento (SH)", action: "Analise SH no tubo grosso a 15 cm da condensadora.", confirmation: "SH alto + cano fino congelado = falta de gas; SH < 2 C + cano grosso congelado = retorno de liquido." }
    ],
    decisionTree: [
      { condition: "SE cano fino congelado e SH alto", action: "Procurar vazamento com nitrogenio ou restricao na linha", linkedCardId: "D-004" },
      { condition: "SE cano grosso congelado com maquina limpa e SH < 2 C", action: "Recolher excesso de fluido por balanca", linkedCardId: "D-005" }
    ],
    beforeReplacingWarning: "Olhar qual cano congela ja elimina metade dos erros de campo, mas sempre confirme com Superaquecimento antes de tirar ou colocar fluido.",
    safetyNote: "Use luvas ao manusear valvulas congeladas para evitar queimadura por frio.",
    preventionSummary: "Impede retorno de liquido e perda do compressor por falta de lubrificacao.",
    estimatedAvoidedCost: "R$ 850 a R$ 1.700",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-carga-r32", "srv-higienizacao"]
  },
  {
    id: "D-041",
    blockId: "agua-gelo",
    title: "Tubulacao suando e molhando forro de gesso / parede",
    subtitle: "Gotejamento constante ao longo do trajeto dos tubos de cobre ou atras da evaporadora",
    system: "Instalacao / Isolamento",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Lanterna", "Termometro", "Fita PVC / Isolante elastomerico"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Isolamento termico (esponjoso) rasgado, fino ou faltando nas porcas", probabilityPct: 55, level: "MUITO COMUM", detail: "Ar umido entra em contato com o cobre gelado a ~8 C e condensa agua." },
      { rank: 2, title: "Isolamento branco comum comprimido/esmagado ou encharcado", probabilityPct: 30, level: "COMUM", detail: "Polietileno expandido perde espessura e capacidade isolante em curvas ou passagens." },
      { rank: 3, title: "Dreno sem isolamento termico em trecho longo sobre forro", probabilityPct: 15, level: "MENOS COMUM", detail: "Agua gelada do dreno faz a mangueira ou tubo de PVC suar por fora." }
    ],
    steps: [
      { num: "01", title: "Inspecionar conexoes flangeadas atras da evaporadora", action: "Levante a unidade e verifique se as porcas de latao estao totalmente encapadas.", confirmation: "Porca exposta dentro da parede goteja no rodape ou gesso." },
      { num: "02", title: "Verificar espessura e integridade do isolamento no trajeto", action: "Procure trechos amassados, abertos ou com fita mal enrolada.", confirmation: "Trocar por borracha elastomerica de parede >= 9 mm." },
      { num: "03", title: "Separar isolamentos individuais para linha de liquido e succao", action: "Confirme que os dois tubos nao estao soltos no mesmo tubo grande sem vedacao.", confirmation: "Espaco vazio interno acumula condensacao." },
      { num: "04", title: "Checar se o dreno em forro de gesso esta isolado", action: "Toque o tubo de dreno sobre o forro com a maquina gelando.", confirmation: "Se estiver frio e molhado por fora, precisa de isolamento." }
    ],
    decisionTree: [
      { condition: "SE falhas no isolamento da linha frigorifica", action: "Substituir por isolamento elastomerico fechado com vedacao nas emendas" },
      { condition: "SE sudacao na mangueira/PVC do dreno", action: "Aplicar isolamento termico no trecho do dreno sobre forro" }
    ],
    beforeReplacingWarning: "Nao confunda vazamento de dreno com sudacao de tubulacao; se o dreno escoa normal e a mancha no gesso acompanha os tubos de cobre, e isolamento.",
    safetyNote: "Desligue a energia ao trabalhar dentro de forros de gesso perto de luminarias.",
    preventionSummary: "Evita mofo, estufamento de gesso e danos estruturais no imovel.",
    estimatedAvoidedCost: "R$ 600 a R$ 2.500",
    suggestedServices: ["srv-isolamento"]
  },
  {
    id: "D-042",
    blockId: "agua-gelo",
    title: "Agua pingando dentro da evaporadora mesmo com dreno livre",
    subtitle: "Bandeja escoa normal no teste, mas apos horas de uso pinga no centro ou canto",
    system: "Mecanica / Hidraulica",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Lanterna", "Garrafa de teste", "Nivel"],
    diagramType: "drain-and-ice",
    causes: [
      { rank: 1, title: "Calha traseira da carcaca entupida ou sem comunicacao com a bandeja", probabilityPct: 45, level: "MUITO COMUM", detail: "A parte de tras da serpentina drena por uma calha interna moldada no plastico." },
      { rank: 2, title: "Bandeja com microtrinca ou borracha do dreno ressecada", probabilityPct: 30, level: "COMUM", detail: "Agua vaza lentamente pela trinca quando a bandeja enche." },
      { rank: 3, title: "Ponte termica / condensacao na parte externa da bandeja plastica", probabilityPct: 25, level: "COMUM", detail: "Falta da manta isolante de fabrica sob a bandeja ou umidade extrema com janela aberta." }
    ],
    steps: [
      { num: "01", title: "Testar separadamente a calha traseira com agua", action: "Despeje agua devagar na parte posterior da serpentina.", confirmation: "Se pingar fora antes de chegar ao bico, a passagem traseira esta obstruida." },
      { num: "02", title: "Inspecionar fundo da bandeja por microtrincas", action: "Seque a bandeja e ilumine em busca de rachaduras.", confirmation: "Trinca exige reparo plastico especifico ou troca da bandeja." },
      { num: "03", title: "Verificar se ha condensacao externa sob a bandeja", action: "Passe a mao seca na parte inferior da carenagem plastica.", confirmation: "Umidade externa indica ambiente com porta aberta (alta umidade) ou falta de isopor/espuma." }
    ],
    decisionTree: [
      { condition: "SE calha traseira entupida", action: "Desmontar carenagem e lavar canais internos da evaporadora" },
      { condition: "SE condensacao externa por janela aberta", action: "Orientar cliente a manter ambiente fechado e verificar isolamento da bandeja" }
    ],
    beforeReplacingWarning: "Jogar agua so na frente da bandeja nao testa a calha traseira; sempre teste a parte de tras da serpentina tambem.",
    safetyNote: "Desconecte a alimentacao antes de desmontar a bandeja.",
    preventionSummary: "Resolve gotejamentos misteriosos que voltam apos desentupimento simples.",
    estimatedAvoidedCost: "R$ 400 a R$ 900",
    suggestedServices: ["srv-higienizacao", "srv-dreno"]
  },
  {
    id: "D-043",
    blockId: "agua-gelo",
    title: "Condensadora pingando muita agua em modo Quente (Degelo)",
    subtitle: "Cliente assustado com grande volume de agua escorrendo na unidade externa no inverno",
    system: "Refrigeracao / Ciclo Reverso",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Inspecao visual", "Termometro"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Funcionamento NORMAL de condensacao/degelo no modo Aquecimento", probabilityPct: 80, level: "MUITO COMUM", detail: "No modo Quente, a unidade externa vira evaporadora, cria umidade/gelo e derrete no degelo." },
      { rank: 2, title: "Falta do bico de dreno ou mangueira na bandeja da condensadora", probabilityPct: 20, level: "COMUM", detail: "Agua cai espalhada sobre a varanda ou passagem de pessoas." }
    ],
    steps: [
      { num: "01", title: "Confirmar se a maquina esta operando em modo HEAT (Quente)", action: "Olhe o controle remoto e a temperatura externa.", confirmation: "Em aquecimento, agua na condensadora e processo fisico normal." },
      { num: "02", title: "Verificar se ha entupimento nos furos da base externa", action: "Confira se a bandeja metalica externa nao esta acumulando gelo no fundo.", confirmation: "Furos livres evitam que a helice bata em gelo." },
      { num: "03", title: "Avaliar instalacao do cotovelo de dreno na condensadora", action: "Instalar bico plastico + mangueira direcionada se estiver pingando em local indesejado.", confirmation: "Resolve o incomodo sem abrir o sistema." }
    ],
    decisionTree: [
      { condition: "SE operacao normal em modo HEAT", action: 'Registrar "Nao e Defeito" e oferecer instalacao de kit dreno externo' }
    ],
    beforeReplacingWarning: "Nao diagnostique vazamento de gas ou defeito quando a condensadora pinga no modo Quente \u2014 isso e 100% normal.",
    safetyNote: "Em locais com passagem, direcione o dreno para ralo para evitar piso escorregadio.",
    preventionSummary: "Transforma duvida do cliente em venda de adequacao de dreno externo com transparencia.",
    estimatedAvoidedCost: "R$ 300 a R$ 600",
    suggestedServices: ["srv-diag", "srv-dreno"]
  },
  {
    id: "D-044",
    blockId: "agua-gelo",
    title: "Bomba de dreno falhando ou transbordando",
    subtitle: "Agua vaza pelo forro ou a maquina para com erro de nivel de boia",
    system: "Hidraulica / Bombeamento",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Garrafa de agua", "Chave Philips"],
    diagramType: "cassete-pisoteto",
    causes: [
      { rank: 1, title: "Boia de nivel travada por lodo/biofilme", probabilityPct: 50, level: "MUITO COMUM", detail: "Sensor magnetico/boia fica preso para baixo (nao aciona bomba) ou para cima (desarma maquina)." },
      { rank: 2, title: "Valvula anti-retorno entupida ou mangueira de recalque dobrada", probabilityPct: 25, level: "COMUM", detail: "Bomba trabalha mas nao consegue empurrar a agua." },
      { rank: 3, title: "Motor da bomba queimado ou sem alimentacao", probabilityPct: 25, level: "COMUM", detail: "Desgaste do rotor ou falta de tensao da placa/rede." }
    ],
    steps: [
      { num: "01", title: "Abrir reservatorio da bomba e checar lodo na boia", action: "Desmonte o copo da bomba ou tampa do cassete.", confirmation: "Lodo viscoso trava a movimentacao da boia." },
      { num: "02", title: "Testar acionamento manual levantando a boia", action: "Com a bomba alimentada, erga a boia devagar.", confirmation: "Bomba deve acionar no primeiro estagio; no segundo estagio (alarme) deve cortar o compressor." },
      { num: "03", title: "Medir tensao chegando na bomba e resistencia do motor", action: "Me\xE7a 220V nos fios de alimentacao quando a boia sobe.", confirmation: "Se chega 220V e nao vibra/gira, bomba esta queimada." },
      { num: "04", title: "Limpar valvula anti-retorno e testar altura manometrica", action: "Despeje agua e verifique vazao na ponta de descarga.", confirmation: "Respeitar altura maxima da bomba (geralmente 0,7 m a 10 m conforme modelo)." }
    ],
    decisionTree: [
      { condition: "SE boia e reservatorio sujos mas motor funciona", action: "Desmontar, higienizar bomba e instalar pastilha anti-algas" },
      { condition: "SE motor da bomba queimado", action: "Substituir bomba de dreno por modelo equivalente" }
    ],
    beforeReplacingWarning: 'Nunca ligue o fio de alarme (NC) da bomba em curto permanente para "parar o erro" \u2014 isso elimina a protecao e alaga o teto do cliente.',
    safetyNote: "Desligue a alimentacao eletrica da bomba antes de abrir o reservatorio.",
    preventionSummary: "Evita alagamento de forros de gesso e salas comerciais.",
    estimatedAvoidedCost: "R$ 1.200 a R$ 4.000",
    suggestedServices: ["srv-bomba-dreno", "srv-higienizacao"]
  },
  {
    id: "D-045",
    blockId: "agua-gelo",
    title: "Bandeja cheia de gelo na base da condensadora (modo Quente)",
    subtitle: "Ventilador externo passa a bater em bloco de gelo na parte inferior",
    system: "Refrigeracao / Degelo",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split"],
    tools: ["Multimetro", "Manifold"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Furos de escoamento da bandeja externa entupidos por folhas", probabilityPct: 50, level: "MUITO COMUM", detail: "Agua do degelo empossa e congela com ar frio externo." },
      { rank: 2, title: "Sensor de serpentina externa alterado nao iniciando ciclo de degelo", probabilityPct: 30, level: "COMUM", detail: "Placa nao sabe que a serpentina externa congelou." },
      { rank: 3, title: "Falta de gas acentuando congelamento no modo Quente", probabilityPct: 20, level: "COMUM", detail: "Pressao de evaporacao externa muito baixa." }
    ],
    steps: [
      { num: "01", title: "Derreter gelo com agua morna e desobstruir furos da base", action: "Limpe folhas e barro dos furos inferiores da condensadora.", confirmation: "Garante escoamento rapido durante degelo." },
      { num: "02", title: "Testar sensor NTC da serpentina externa", action: "Me\xE7a resistencia em kOhm comparando com temperatura local.", confirmation: "Sensor alterado impede entrada do degelo automatico." },
      { num: "03", title: "Verificar pressao e rendimento no modo Quente", action: "Avalie carga de fluido por superaquecimento.", confirmation: "Subcarga acelera bloqueio de gelo externo." }
    ],
    decisionTree: [
      { condition: "SE furos entupidos", action: "Desobstruir base e validar degelo" },
      { condition: "SE sensor externo fora da curva", action: "Substituir sensor NTC da condensadora", linkedCardId: "D-012" }
    ],
    beforeReplacingWarning: "Nao force a helice presa no gelo ligando a maquina \u2014 isso quebra as pas da helice ou queima o motor ventilador.",
    safetyNote: "Desligue o disjuntor antes de descongelar proximo ao ventilador.",
    preventionSummary: "Evita quebra da helice e queima do motor BLDC/AC externo.",
    estimatedAvoidedCost: "R$ 550 a R$ 1.100",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-dreno", "srv-sensor"]
  }
];

// src/data/cards/block05Ruidos.ts
var BLOCK_05_CARDS = [
  {
    id: "D-046",
    blockId: "ruidos",
    title: "Barulho de vento oscilando ou batida ritmada na evaporadora",
    subtitle: 'Som tipo "vum-vum-vum" ou vibracao crescente ao aumentar velocidade da ventilacao',
    system: "Mecanica / Evaporadora",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Lanterna", "Chave Philips", "Chave Allen (turbina)"],
    diagramType: "airflow-noise",
    causes: [
      { rank: 1, title: "Turbina (rotor) desbalanceada por acumulo irregular de sujeira", probabilityPct: 50, level: "MUITO COMUM", detail: "Blocos de lodo em apenas um lado das pas fazem o eixo vibrar em alta rotacao." },
      { rank: 2, title: "Pa da turbina quebrada ou eixo solto no parafuso Allen", probabilityPct: 25, level: "COMUM", detail: "Quebra durante limpeza ou frouxidao do prisioneiro no eixo do motor." },
      { rank: 3, title: "Bucha/mancal esquerdo da turbina seco ou desgastado", probabilityPct: 25, level: "COMUM", detail: "Gera chiado agudo ou batida seca." }
    ],
    steps: [
      { num: "01", title: "Alterar velocidade do ventilador (Baixa -> Alta)", action: "Observe se o ruido acompanha exatamente a rotacao da turbina.", confirmation: "Se muda com o RPM da turbina, a origem e mecanica no conjunto rotor." },
      { num: "02", title: "Iluminar todas as pas da turbina procurando lodo ou quebra", action: "Gire devagar com o dedo (maquina desligada).", confirmation: "Falta de uma aleta ou massa de sujeira desbalanceia o rotor." },
      { num: "03", title: "Verificar aperto do parafuso da turbina no eixo do motor", action: "Confira folga axial entre turbina e motor.", confirmation: "Parafuso frouxo faz a turbina deslizar e raspar na carenagem." },
      { num: "04", title: "Inspecionar mancal de borracha/silicone do lado esquerdo", action: "Empurre levemente a ponta esquerda da turbina.", confirmation: "Folga excessiva ou borracha rasgada exige troca da bucha/mancal." }
    ],
    decisionTree: [
      { condition: "SE turbina suja e integra", action: "Retirar turbina, lavar e balancear visualmente" },
      { condition: "SE pa quebrada na turbina", action: "Substituir turbina completa (nao colar pa quebrada)" },
      { condition: "SE chiado no lado esquerdo da turbina", action: "Lubrificar ou substituir bucha/mancal", linkedCardId: "D-047" }
    ],
    beforeReplacingWarning: "Nunca tente colar uma pa quebrada da turbina com cola rapida; a vibracao em alta rotacao volta e destroi os rolamentos do motor.",
    safetyNote: "Desligue da tomada antes de tocar na turbina.",
    preventionSummary: "Evita quebra do motor ventilador e carenagem por vibracao continua.",
    estimatedAvoidedCost: "R$ 450 a R$ 900",
    suggestedServices: ["srv-higienizacao", "srv-mancal"]
  },
  {
    id: "D-047",
    blockId: "ruidos",
    title: "Chiado ou rangido agudo na unidade interna",
    subtitle: "Assobio metalico continuo ou intermitente mesmo em ventilacao baixa",
    system: "Mecanica / Mancal",
    equipmentTypes: ["split-conv", "split-inverter", "piso-teto"],
    tools: ["Chave Philips", "Graxa de silicone / Oleo adequado"],
    diagramType: "airflow-noise",
    causes: [
      { rank: 1, title: "Mancal/bucha da ponta oposta da turbina ressecado", probabilityPct: 55, level: "MUITO COMUM", detail: "Poeira absorve a lubrificacao de fabrica da bucha." },
      { rank: 2, title: "Rolamento do motor ventilador interno desgastado", probabilityPct: 35, level: "COMUM", detail: "Rolamento blindado com folga ou oxido interno." },
      { rank: 3, title: "Serpentina raspando levemente na turbina ou carenagem", probabilityPct: 10, level: "MENOS COMUM", detail: "Apos instalacao ou limpeza, suporte deslocado." }
    ],
    steps: [
      { num: "01", title: "Isolar se o chiado vem do lado esquerdo (mancal) ou direito (motor)", action: "Escute proximo as duas extremidades com a tampa aberta.", confirmation: "Direciona exatamente o componente." },
      { num: "02", title: "Remover e inspecionar a bucha do mancal esquerdo", action: "Verifique se o pino de aco da turbina esta riscado ou com folga na bucha.", confirmation: "Desgaste ovalado pede troca do mancal." },
      { num: "03", title: "Girar o eixo do motor ventilador sem a turbina", action: "Sinta se ha atrito granular nos rolamentos internos.", confirmation: "Aspereza indica rolamento do motor danificado." }
    ],
    decisionTree: [
      { condition: "SE bucha seca sem folga", action: "Limpar pino e aplicar graxa de silicone propria no mancal" },
      { condition: "SE rolamento do motor com folga/ruido", action: "Substituir rolamentos ou motor ventilador interno", linkedCardId: "D-031" }
    ],
    beforeReplacingWarning: "Nao aplique desengripante comum (WD-40) no mancal ou rolamento; ele dissolve a graxa restante e o barulho volta pior em dias.",
    safetyNote: "Desenergize antes de remover carenagem e serpentina.",
    preventionSummary: "Elimina ruido noturno preservando o motor original.",
    estimatedAvoidedCost: "R$ 350 a R$ 700",
    suggestedServices: ["srv-mancal", "srv-motor-evap"]
  },
  {
    id: "D-048",
    blockId: "ruidos",
    title: "Condensadora vibrando muito / ressonancia na parede",
    subtitle: "Zumbido grave transmitido pela parede ou chassi metalico trepidando",
    system: "Mecanica / Fixacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Chaves combinadas", "Nivel", "Coxins de borracha"],
    diagramType: "airflow-noise",
    causes: [
      { rank: 1, title: "Ausencia ou ressecamento dos coxins de borracha nos pes", probabilityPct: 45, level: "MUITO COMUM", detail: "Contato direto ferro-ferro entre condensadora e suporte L transmite toda vibracao para a parede." },
      { rank: 2, title: "Helice desbalanceada, trincada ou encostando na grade", probabilityPct: 25, level: "COMUM", detail: "Pas tortas geram vibracao aerodinamica severa." },
      { rank: 3, title: "Tubos de cobre internos batendo um no outro ou na tampa", probabilityPct: 20, level: "COMUM", detail: "Vibracao de alta frequencia por falta de isolacao/abracadeira interna." },
      { rank: 4, title: "Suporte frouxo na parede ou compressor com calco solto", probabilityPct: 10, level: "MENOS COMUM", detail: "Buchas frouxas ou porcas do pe do compressor soltas." }
    ],
    steps: [
      { num: "01", title: "Pressionar levemente as tampas e grade da condensadora", action: "Com a maquina ligada, pressione laterais e tampa superior com a mao.", confirmation: "Se o som mudar ou sumir, e ressonancia de chapa/parafuso frouxo." },
      { num: "02", title: "Checar os 4 pes de apoio e coxins amortecedores", action: "Verifique se ha borracha entre o pe da maquina e a mao francesa.", confirmation: "Borracha esmagada ou ausente transmite ressonancia estrutural." },
      { num: "03", title: "Inspecionar helice e pes do compressor (desenergizado)", action: "Abra a tampa superior e confira trincas na helice e aperto das porcas do compressor.", confirmation: "Nao aperte demais os pes do compressor; eles devem trabalhar sobre os coxins sem travar." },
      { num: "04", title: "Checar tubulacao de cobre encostando na carcaca", action: "Procure tubos proximos as chapas ou entre si e separe com manta elastomerica.", confirmation: "Elimina tilintar metalico." }
    ],
    decisionTree: [
      { condition: "SE falta coxim ou suporte frouxo", action: "Instalar coxins de borracha macia e reapertar chumbadores" },
      { condition: "SE helice trincada ou empenada", action: "Substituir helice da condensadora" }
    ],
    beforeReplacingWarning: "Em condensadora Inverter, o compressor atinge rotacoes maiores (90+ Hz); tubos sem separacao e suporte sem coxim geram ressonancia forte em frequencias especificas.",
    safetyNote: "Em trabalhos em altura na condensadora, use cinto de seguranca e talabarte.",
    preventionSummary: "Evita fadiga e trinca na solda dos tubos de cobre por vibracao continua.",
    estimatedAvoidedCost: "R$ 600 a R$ 1.500",
    suggestedServices: ["srv-diag", "srv-motor-cond"]
  },
  {
    id: "D-049",
    blockId: "ruidos",
    title: "Estalos plasticos na evaporadora (dilatacao termica)",
    subtitle: "Cliques ou estalos secos quando o aparelho liga, desliga ou entra em degelo",
    system: "Mecanica / Carcaca",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Chave Philips", "Nivel"],
    diagramType: "airflow-noise",
    causes: [
      { rank: 1, title: "Dilatacao e contracao termica normal da carenagem plastica", probabilityPct: 70, level: "MUITO COMUM", detail: "Mudanca rapida de temperatura (28 C para 10 C) contrai o ABS da tampa." },
      { rank: 2, title: "Travas da placa de parede mal encaixadas ou parede torta", probabilityPct: 30, level: "COMUM", detail: "Carenagem tensionada sob pressao estala mais forte." }
    ],
    steps: [
      { num: "01", title: "Verificar se os estalos ocorrem na mudanca de temperatura", action: "Observe se acontece nos primeiros 10 min ou ao desligar.", confirmation: "Estalos esparsos na partida/parada sao dilatacao termica normal." },
      { num: "02", title: "Checar encaixe dos ganchos superiores e travas inferiores", action: "Confira se a evaporadora esta bem assentada na chapa metalica.", confirmation: "Chapa torta em parede irregular tensiona o plastico." },
      { num: "03", title: "Aliviar parafusos apertados em excesso na carcaca", action: "Reajuste o alinhamento da tampa frontal e filtros.", confirmation: "Reduz o atrito entre pecas plasticas." }
    ],
    decisionTree: [
      { condition: "SE chapa nivelada e encaixes corretos", action: "Explicar ao cliente tratar-se de dilatacao termica normal (Nao e Defeito)" },
      { condition: "SE carcaca torcida na parede", action: "Calcar a chapa metalica traseira para eliminar tensao mecanica" }
    ],
    beforeReplacingWarning: "Nao troque placa ou turbina por estalos plasticos esparsos na partida/parada; isso e fisica basica de dilatacao.",
    safetyNote: "Confira se a evaporadora esta firmemente travada na chapa de suporte.",
    preventionSummary: "Esclarece o cliente com base tecnica e ajusta fixacao sem custos indevidos.",
    estimatedAvoidedCost: "R$ 300 a R$ 600",
    suggestedServices: ["srv-diag"]
  },
  {
    id: "D-050",
    blockId: "ruidos",
    title: "Barulho de agua correndo / borbulhando na evaporadora",
    subtitle: "Som de liquido passando ou gorgolejo na serpentina ou no dreno",
    system: "Refrigeracao / Hidraulica",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Manifold", "Garrafa de agua"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Fluxo normal de fluido refrigerante na expansao (especialmente EEV)", probabilityPct: 50, level: "MUITO COMUM", detail: "Quando a EEV abre/fecha rapido ou na partida/degelo, ouve-se o fluido passando." },
      { rank: 2, title: "Falta parcial de fluido refrigerante (vapor + liquido na linha)", probabilityPct: 30, level: "COMUM", detail: "Bolhas de gas na linha de liquido causam chiado/gorgolejo continuo." },
      { rank: 3, title: "Retorno de pressao pelo dreno ligado sem sifao em rede pluvial/esgoto", probabilityPct: 20, level: "COMUM", detail: "Vento ou agua na tubulacao externa faz borbulhar a bandeja." }
    ],
    steps: [
      { num: "01", title: "Diferenciar se o som ocorre com compressor desligado ou ligado", action: "Desligue apenas o compressor (modo FAN) e escute.", confirmation: "Se continuar em FAN, o som vem do dreno/vento externo." },
      { num: "02", title: "Avaliar se o som e continuo ou apenas nos 2 primeiros minutos", action: "Monitore por 10 minutos apos estabilizar.", confirmation: "Chiado continuo durante todo o ciclo sugere subcarga ou restricao." },
      { num: "03", title: "Medir pressao e Superaquecimento (SH)", action: "Conecte manifold e termometro na succao.", confirmation: "SH alto confirma falta de fluido causando flash-gas." }
    ],
    decisionTree: [
      { condition: "SE SH alto e subcarga confirmada", action: "Procurar vazamento, fazer vacuo e recarga por balanca", linkedCardId: "D-004" },
      { condition: "SE som apenas do dreno em dias de vento", action: "Instalar sifao na linha de dreno" }
    ],
    beforeReplacingWarning: "Chiado leve por 30-60s ao partir ou entrar em degelo e normal em Inverter com valvula EEV; verifique SH antes de mexer no gas.",
    safetyNote: "Use manifold adequado ao fluido antes de conectar na linha.",
    preventionSummary: "Distingue comportamento normal de vazamento inicial de refrigerante.",
    estimatedAvoidedCost: "R$ 400 a R$ 900",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-diag", "srv-carga-r32"]
  },
  {
    id: "D-051",
    blockId: "ruidos",
    title: "Barulho metalico forte ou batida no compressor",
    subtitle: "Pancada seca na partida/parada ou matraqueamento continuo na unidade externa",
    system: "Mecanica / Refrigeracao",
    equipmentTypes: ["split-conv", "split-inverter", "janela", "piso-teto"],
    tools: ["Manifold", "Termometro de contato", "Alicate amperimetro"],
    diagramType: "conventional-compressor",
    causes: [
      { rank: 1, title: "Retorno de fluido liquido ao compressor (calco hidraulico)", probabilityPct: 45, level: "MUITO COMUM", detail: "Excesso de gas, linha muito curta (< 2m) ou evaporadora congelada envia liquido para comprimir." },
      { rank: 2, title: "Mola interna de suspensao quebrada ou desgaste de rolamento/biela", probabilityPct: 35, level: "COMUM", detail: "Dano mecanico interno no compressor." },
      { rank: 3, title: "Inversao de rotacao em compressor Scroll trifasico", probabilityPct: 20, level: "MENOS COMUM", detail: "Fases R-S-T invertidas fazem Scroll girar ao contrario com barulho alto e sem bombear." }
    ],
    steps: [
      { num: "01", title: "Medir Superaquecimento (SH) imediatamente", action: "Conecte manifold e termometro na succao.", confirmation: "SH < 3 C com tubo grosso gelado confirma golpe de liquido.", expectedRange: "SH >= 4 C" },
      { num: "02", title: "Verificar comprimento minimo da tubulacao", action: "Me\xE7a distancia de cobre entre evaporadora e condensadora.", confirmation: "Tubulacao < 2 metros (costas com costas sem curva) gera retorno de liquido." },
      { num: "03", title: "Se trifasico (Scroll), checar sequencia de fases", action: "Use fasimetro ou inverta duas fases se nao houver pressao.", confirmation: "Rotacao reversa faz ruido agudo imediato." },
      { num: "04", title: "Descartar vibracao externa de tubos/coxins", action: "Confirme que o som vem de dentro da carcaca do compressor.", confirmation: "Com SH normal e coxins ok, batida interna condena o compressor." }
    ],
    decisionTree: [
      { condition: "SE SH < 2 C (retorno de liquido)", action: "Limpar evaporadora e corrigir carga de fluido/tubulacao minima", linkedCardId: "D-005" },
      { condition: "SE trifasico girando ao contrario", action: "Inverter duas fases na entrada e instalar rele falta/inversao de fase", linkedCardId: "D-094" }
    ],
    beforeReplacingWarning: "Compressor batendo por golpe de liquido ainda pode ser salvo se voce corrigir o excesso de gas ou evaporadora suja a tempo.",
    safetyNote: "Desligue imediatamente compressor trifasico suspeito de rotacao reversa.",
    preventionSummary: "Salva o compressor antes da quebra definitiva de palhetas ou espirais.",
    estimatedAvoidedCost: "R$ 1.500 a R$ 3.500",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-carga-r32", "srv-desinstalacao-reinst"]
  },
  {
    id: "D-052",
    blockId: "ruidos",
    title: "Zumbido eletrico (60 Hz) na evaporadora mesmo desligada",
    subtitle: "Pequeno zumbido continuo dentro da caixa eletrica mesmo em standby",
    system: "Eletronica / Fonte",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Multimetro", "Inspecao visual"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Transformador linear ou fonte chaveada com nucleo vibrando", probabilityPct: 60, level: "MUITO COMUM", detail: "Verniz do transformador/chopper ressecado vibra com a frequencia da rede." },
      { rank: 2, title: "Capacitor de filtro da fonte com ESR alto", probabilityPct: 25, level: "COMUM", detail: "Ripple elevado faz o transformador chopper chiar." },
      { rank: 3, title: "Bobina de contatora/rele auxiliar energizada em standby", probabilityPct: 15, level: "MENOS COMUM", detail: "Comum em sistemas com comando continuo." }
    ],
    steps: [
      { num: "01", title: "Confirmar se o som some ao desligar o disjuntor", action: "Baixe o disjuntor e escute.", confirmation: "Se sumir na hora, e componente magnetico energizado." },
      { num: "02", title: "Inspecionar placa interna buscando transformador/capacitores", action: "Verifique capacitores estufados ou transformador solto.", confirmation: "Troca de capacitor ou aplicacao de verniz/silicone elimina ruido." }
    ],
    decisionTree: [
      { condition: "SE capacitores da fonte alterados", action: "Substituir capacitores eletroliticos da fonte na placa" },
      { condition: "SE apenas zumbido leve de transformador saudavel", action: "Fixar nucleo ou orientar desligar disjuntor em ausencias longas" }
    ],
    beforeReplacingWarning: "Nao condene a placa inteira por um chiado leve de transformador sem testar os capacitores de filtro primeiro.",
    safetyNote: "Nao toque na placa energizada ao localizar a fonte do ruido.",
    preventionSummary: "Solucao silenciosa e barata para conforto acustico em dormitorios.",
    estimatedAvoidedCost: "R$ 400 a R$ 800",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-053",
    blockId: "ruidos",
    title: "Aleta (swing) estalando ou vibrando ao abrir/fechar",
    subtitle: "Defletor de ar da evaporadora da trancos, pula dentes ou fica torto",
    system: "Mecanica / Aleta",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Chave Philips", "Lanterna"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Eixo da aleta quebrado ou desencaixado dos apoios centrais", probabilityPct: 50, level: "MUITO COMUM", detail: "Limpeza feita forcando a aleta com a mao quebra o pino de encaixe." },
      { rank: 2, title: "Engrenagem interna do motor de passo (swing) gasta", probabilityPct: 35, level: "COMUM", detail: 'Motor gira e pula dentes internos fazendo "tec-tec-tec".' },
      { rank: 3, title: "Sujeira travando o curso da aleta na carenagem", probabilityPct: 15, level: "MENOS COMUM", detail: "Atrito impede alinhamento." }
    ],
    steps: [
      { num: "01", title: "Desligar maquina e observar alinhamento da aleta", action: "Verifique se os apoios centrais e as duas pontas estao encaixados.", confirmation: "Encaixe solto faz a aleta torcer e estalar." },
      { num: "02", title: "Retirar a aleta e ligar para observar o eixo do motor swing", action: "Veja se o pino do motor gira suave ou da trancos.", confirmation: "Trancos sem peso da aleta confirmam engrenagem interna gasta no motor de passo." },
      { num: "03", title: "Medir bobinas do motor de passo (5V/12V)", action: "Me\xE7a continuidade entre comum e as 4 bobinas.", confirmation: "Bobina aberta faz o motor vibrar sem girar." }
    ],
    decisionTree: [
      { condition: "SE aleta desencaixada", action: "Reencaixar apoios corretamente e testar curso" },
      { condition: "SE motor de passo pulando dentes", action: "Substituir motor de passo da aleta" }
    ],
    beforeReplacingWarning: "Nunca force a aleta com a mao para fechar ou abrir; isso quebra as micro-engrenagens plasticas do motor de passo.",
    safetyNote: "Desconecte a energia antes de soltar a aleta.",
    preventionSummary: "Reparo simples mantendo o direcionamento de ar e evitando curto na linha de 12V.",
    estimatedAvoidedCost: "R$ 250 a R$ 550",
    suggestedServices: ["srv-diag"]
  }
];

// src/data/cards/block06Comando.ts
var BLOCK_06_CARDS = [
  {
    id: "D-054",
    blockId: "comando",
    title: "Controle remoto nao aciona o ar-condicionado",
    subtitle: "Aperta os botoes e a evaporadora nao bipa nem responde",
    system: "Controle / Receptor IR",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto", "janela"],
    tools: ["Camera do celular", "Multimetro", "Pilhas novas"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Pilhas fracas, oxidadas ou controle remoto travado/danificado", probabilityPct: 50, level: "MUITO COMUM", detail: "Display do controle ate acende, mas nao tem forca para emitir pulso infravermelho." },
      { rank: 2, title: "Receptor infravermelho (IR) da placa display oxidado ou queimado", probabilityPct: 30, level: "COMUM", detail: "Umidade ou produto de limpeza escorrido no display danifica o sensor IR." },
      { rank: 3, title: "Funcao LOCK (cadeado) ativa no controle ou cabo do display solto", probabilityPct: 20, level: "COMUM", detail: "Bloqueio infantil no controle ou mau contato no chicote do painel." }
    ],
    steps: [
      { num: "01", title: "Testar botao fisico (Emergencia/Auto) na evaporadora", action: "Aperte o botao sob a tampa frontal.", confirmation: "Se ligar pelo botao fisico, a placa principal esta viva." },
      { num: "02", title: "Testar emissor IR do controle com camera do celular", action: "Aponte o LED do controle para a camera traseira do celular e aperte um botao.", confirmation: "Deve piscar luz roxa/branca na tela; se nao piscar, troque pilhas ou controle." },
      { num: "03", title: "Checar simbolo de cadeado (LOCK) no visor do controle", action: "Se houver cadeado, segure + e - juntos (ou consulte manual) para destravar.", confirmation: "Destrava botoes imediatamente." },
      { num: "04", title: "Medir tensao no receptor IR da placa display (GND, 5V, Sinal)", action: "Com placa ligada, me\xE7a 5V no VCC do sensor IR e queda de tensao no pino OUT ao apertar botao.", confirmation: "5V presente sem variacao no OUT confirma receptor IR queimado." }
    ],
    decisionTree: [
      { condition: "SE controle nao pisca na camera do celular com pilhas novas", action: "Substituir controle remoto" },
      { condition: "SE controle pisca e receptor IR nao varia pino OUT", action: "Substituir sensor receptor IR ou plaquinha do display" }
    ],
    beforeReplacingWarning: "Muitos tecnicos condenam a placa principal por causa de um receptor IR de R$ 5 oxidado por produto de limpeza ou pilha fraca.",
    safetyNote: "Evite borrifar limpa-vidros direto sobre o visor da evaporadora.",
    preventionSummary: "Diagnostico em 2 minutos usando apenas a camera do celular.",
    estimatedAvoidedCost: "R$ 450 a R$ 850",
    suggestedServices: ["srv-reparo-placa", "srv-diag"]
  },
  {
    id: "D-055",
    blockId: "comando",
    title: "Display com caracteres falhados, piscando ou temperatura em Fahrenheit",
    subtitle: 'Visor mostra "88", letras estranhas ou 70 F em vez de 21 C',
    system: "Controle / Display",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Escala alterada acidentalmente para Fahrenheit (C/F)", probabilityPct: 50, level: "MUITO COMUM", detail: "Combinacao de teclas no controle muda de Celsius para Fahrenheit." },
      { rank: 2, title: "Display LED ativado/desativado pelo botao LED/LIGHT", probabilityPct: 20, level: "COMUM", detail: "Usuario apagou o visor no controle e acha que queimou." },
      { rank: 3, title: "Umidade ou solda fria na placa do visor", probabilityPct: 30, level: "COMUM", detail: "Segmentos do LED apagam ou piscam aleatoriamente." }
    ],
    steps: [
      { num: "01", title: "Checar se o numero exibido esta entre 60 e 86 (Fahrenheit)", action: "Aperte botao C/F ou segure + e - por 3 segundos conforme marca.", confirmation: "Converte de volta para Celsius instantaneamente." },
      { num: "02", title: "Apertar botao LED / DISPLAY / LIGHT no controle", action: "Verifique se o visor apenas estava ocultado.", confirmation: "Reacende o visor sem abrir a maquina." },
      { num: "03", title: "Inspecionar placa do display por oxidacao ou mau contato", action: "Se segmentos estiverem realmente apagados, abrir caixa e checar cabo flat.", confirmation: "Limpeza ou ressolda resolve falhas de segmento." }
    ],
    decisionTree: [
      { condition: "SE apenas Fahrenheit ou botao LED desligado", action: 'Registrar "Nao e Defeito" e ajustar controle do cliente' },
      { condition: "SE oxidacao na plaquinha do display", action: "Limpar com alcool isopropilico ou substituir modulo display" }
    ],
    beforeReplacingWarning: 'Sempre confira se o visor marcando "72" nao e 72 F (= 22 C) antes de abrir a evaporadora.',
    safetyNote: "Use alcool isopropilico (nunca agua) para limpar placas.",
    preventionSummary: "Resolve chamado em segundos sem desmontagem.",
    estimatedAvoidedCost: "R$ 300 a R$ 600",
    suggestedServices: ["srv-diag"]
  },
  {
    id: "D-056",
    blockId: "comando",
    title: "Modulo Wi-Fi nao conecta ou cai da rede do cliente",
    subtitle: "Ar funciona normal no controle, mas aplicativo nao pareia",
    system: "Conectividade / Controle",
    equipmentTypes: ["split-inverter", "cassete"],
    tools: ["Smartphone", "Multimetro"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Roteador em rede 5 GHz (modulos AC aceitam apenas 2,4 GHz)", probabilityPct: 60, level: "MUITO COMUM", detail: "Redes unificadas (Band Steering) impedem o pareamento do modulo IoT." },
      { rank: 2, title: "Caracteres especiais ou acentos na senha/nome do Wi-Fi", probabilityPct: 15, level: "COMUM", detail: "Firmware do modulo nao aceita simbolos." },
      { rank: 3, title: "Conector USB/Wi-Fi frouxo ou modulo queimado na evaporadora", probabilityPct: 25, level: "COMUM", detail: "Falta dos 5V no conector do dongle Wi-Fi." }
    ],
    steps: [
      { num: "01", title: "Confirmar se a rede Wi-Fi tem 2,4 GHz separado", action: "Verifique no roteador ou teste roteamento 2,4 GHz pelo celular.", confirmation: "Se conectar no hotspot 2,4 GHz do celular, a maquina esta 100% boa." },
      { num: "02", title: "Colocar maquina em modo AP/Pareamento (AP)", action: "Siga sequencia do fabricante (ex: apertar LED 7x ou Wi-Fi 5s).", confirmation: 'Display deve mostrar "AP" ou "CF".' },
      { num: "03", title: "Checar conector do modulo Wi-Fi sob a tampa frontal", action: "Verifique se o dongle esta encaixado e recebe 5V.", confirmation: "Sem 5V no conector, falha na placa interna." }
    ],
    decisionTree: [
      { condition: "SE conecta no 2,4 GHz do celular", action: 'Registrar "Nao e Defeito" \u2014 orientar cliente sobre roteador 2,4 GHz' },
      { condition: "SE nao entra em modo AP e tem 5V no conector", action: "Substituir dongle/placa Wi-Fi" }
    ],
    beforeReplacingWarning: "90% das falhas de Wi-Fi em ar-condicionado sao roteador em 5 GHz ou distancia do sinal \u2014 teste com roteador 2,4 GHz do celular antes de trocar peca.",
    safetyNote: "Desligue da energia antes de plugar/desplugar dongle Wi-Fi.",
    preventionSummary: "Evita troca inutil de modulo Wi-Fi e placa principal.",
    estimatedAvoidedCost: "R$ 350 a R$ 700",
    suggestedServices: ["srv-diag"]
  },
  {
    id: "D-057",
    blockId: "comando",
    title: "Sensor de tubo (serpentina) com leitura errada sem gerar codigo",
    subtitle: "Ventilador interno nao parte no modo Quente ou corta compressor no Frio",
    system: "Controle / Sensores",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Termometro de contato"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Sensor NTC de tubo alterado (desviado da curva)", probabilityPct: 60, level: "MUITO COMUM", detail: "Leitura errada ativa protecao anti-vento frio (Quente) ou anti-congelamento (Frio)." },
      { rank: 2, title: "Sensor fora do pochete de cobre ou sem pasta termica", probabilityPct: 25, level: "COMUM", detail: "Sensor solto le temperatura do ar e nao da serpentina." },
      { rank: 3, title: "Resistencia de pull-up alterada no circuito da placa", probabilityPct: 15, level: "MENOS COMUM", detail: "Divisor de tensao na PCI com defeito." }
    ],
    steps: [
      { num: "01", title: "Verificar encaixe fisico no tubo de cobre da serpentina", action: "Confirme se o bulbo metalico esta preso dentro do pochete de cobre.", confirmation: "Sensor solto altera a logica de degelo e partida." },
      { num: "02", title: "Medir temperatura do tubo e resistencia do sensor desligado", action: "Use termometro de contato e multimetro em kOhm.", confirmation: "Desvio > 10% condena o sensor." },
      { num: "03", title: "Medir tensao DC no conector com sensor plugado", action: "Com placa ligada, me\xE7a tensao de divisao nos pinos do sensor.", confirmation: "Deve variar entre ~0,5V e 4,5V conforme temperatura; 0V ou 5V fixo indica curto/aberto.", expectedRange: "1,0 a 4,0 V CC a 25 C" }
    ],
    decisionTree: [
      { condition: "SE sensor fora da curva", action: "Trocar sensor NTC respeitando kOhm original (5k/10k/20k)" },
      { condition: "SE sensor bom e pino da placa travado em 0V/5V", action: "Inspecionar resistor divisor e capacitor SMD na placa" }
    ],
    beforeReplacingWarning: "Nunca instale sensor 10k no lugar de um 5k ou 20k \u2014 a maquina vai ligar, nao vai dar codigo de erro, mas vai cortar errado o tempo todo.",
    safetyNote: "Desenergize antes de remover o conector da placa.",
    preventionSummary: "Garante precisao termica de controle usando a curva exata do fabricante.",
    estimatedAvoidedCost: "R$ 400 a R$ 800",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-sensor"]
  },
  {
    id: "D-058",
    blockId: "comando",
    title: "Temperatura ambiente nunca coincide com o visor",
    subtitle: "Quarto esta quente (27 C) mas o painel ou controle indica 20 C",
    system: "Controle / Sensores",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Termometro digital", "Multimetro"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Funcao I-FEEL / Follow Me ativa (leitura pelo sensor do controle remoto)", probabilityPct: 35, level: "MUITO COMUM", detail: "O aparelho usa a temperatura do controle remoto deixado em outro local." },
      { rank: 2, title: "Sensor ambiente encostado na serpentina ou em retorno de ar frio", probabilityPct: 35, level: "COMUM", detail: "Ar gelado recicla pelo teto (cortineiro/sanca) e engana o sensor." },
      { rank: 3, title: "Sensor NTC ambiente alterado", probabilityPct: 30, level: "COMUM", detail: "Curva resistiva deslocada." }
    ],
    steps: [
      { num: "01", title: "Checar se I-FEEL / Follow Me esta ativo no controle", action: "Desative a funcao no controle remoto e observe.", confirmation: "Desativa leitura remota." },
      { num: "02", title: "Verificar se a evaporadora esta dentro de sanca/cortineiro apertado", action: "Observe se o ar gelado bate na aba da sanca e volta direto para cima da maquina.", confirmation: "Curto-circuito de ar faz a maquina ler 18 C com o quarto a 27 C." },
      { num: "03", title: "Testar sensor ambiente na calculadora NTC", action: "Me\xE7a temperatura real no topo e resistencia em kOhm.", confirmation: "Valida integridade do termistor." }
    ],
    decisionTree: [
      { condition: "SE sensor alterado", action: "Trocar sensor ambiente", linkedCardId: "D-012" },
      { condition: "SE curto-circuito de ar em sanca/armario", action: "Orientar abertura de sanca ou reposicionamento da evaporadora" }
    ],
    beforeReplacingWarning: "Evaporadora instalada muito perto do teto ou dentro de sanca sofre retorno imediato de ar gelado e desliga o compressor sem defeito algum na placa.",
    safetyNote: "Use escada segura para conferir o topo da evaporadora.",
    preventionSummary: "Corrige erros de leitura termica sem trocar placas boas.",
    estimatedAvoidedCost: "R$ 450 a R$ 900",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-sensor", "srv-diag"]
  },
  {
    id: "D-059",
    blockId: "comando",
    title: "Placa liga no modo errado ou perde memoria ao faltar luz",
    subtitle: "Reinicia em modo Aquecimento, muda parametros ou nao salva Auto-Restart",
    system: "Eletronica / Logica",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Multimetro"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Controle remoto configurado em AUTO ou HEAT ao enviar ultimo comando", probabilityPct: 45, level: "MUITO COMUM", detail: "A cada comando, o controle reenvia todos os parametros da tela dele." },
      { rank: 2, title: "Memoria EEPROM da placa interna corrompida", probabilityPct: 35, level: "COMUM", detail: "Nao grava ultimo estado ou configuracao de capacidade." },
      { rank: 3, title: "Jumper de configuracao / Auto-Restart mal posicionado ou oxidado", probabilityPct: 20, level: "MENOS COMUM", detail: "Em placas universais ou certos modelos." }
    ],
    steps: [
      { num: "01", title: "Testar com outro controle ou apos resetar controle (tirar pilhas)", action: "Configure em COOL 22 C e teste queda de disjuntor por 1 min.", confirmation: "Verifica se e comando do controle ou memoria da placa." },
      { num: "02", title: "Medir estabilidade dos 5V na placa", action: "Confirme 5,0 V estaveis no regulador e pino VCC da EEPROM.", confirmation: "Queda de 5V corrompe gravacao na EEPROM." },
      { num: "03", title: "Verificar jumpers e trilhas da EEPROM na placa", action: "Inspecione oxidacao nos pinos do CI de memoria (24C02/24C04).", confirmation: "Oxidacao impede leitura/gravacao." }
    ],
    decisionTree: [
      { condition: "SE apenas modo AUTO selecionado no controle", action: "Orientar cliente a usar modo COOL" },
      { condition: "SE falha de gravacao EEPROM ou 5V instavel", action: "Reparar fonte/EEPROM ou substituir placa evaporadora" }
    ],
    beforeReplacingWarning: "Lembre-se que controles remotos de ar-condicionado enviam o pacote completo de estado a cada clique \u2014 um controle defeituoso pode estar mandando modo HEAT escondido.",
    safetyNote: "Desenergize ao inspecionar a placa.",
    preventionSummary: "Isola falhas de controle remoto de falhas de memoria na placa.",
    estimatedAvoidedCost: "R$ 350 a R$ 750",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-060",
    blockId: "comando",
    title: "Oscilacao continua do compressor sem atingir estabilidade",
    subtitle: "Em Inverter, rotacao sobe e desce o tempo todo sem manter conforto",
    system: "Controle / Inverter",
    equipmentTypes: ["split-inverter", "cassete", "piso-teto"],
    tools: ["Alicate amperimetro", "Termometro", "Multimetro"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Maquina muito superdimensionada para ambiente pequeno", probabilityPct: 40, level: "MUITO COMUM", detail: "Mesmo na frequencia minima, o quarto gela rapido e o compressor desliga/liga." },
      { rank: 2, title: "Curto-circuito de ar (insuflamento batendo em parede/cortina)", probabilityPct: 30, level: "COMUM", detail: "Ar frio volta imediatamente para o sensor de retorno." },
      { rank: 3, title: "Sensor ambiente ou de tubo com leitura instavel / mal contato", probabilityPct: 30, level: "COMUM", detail: "Valores saltando fazem a logica PID acelerar e frear." }
    ],
    steps: [
      { num: "01", title: "Verificar obstaculos na frente da evaporadora (cortina, guarda-roupa)", action: "Confirme se o jato de ar nao bate a menos de 1,5 m e retorna.", confirmation: "Desvio do fluxo engana o controle PID." },
      { num: "02", title: "Conferir relacao BTUs x Area do comodo", action: "Calcule carga termica.", confirmation: "Ex: 18.000 BTU em quarto de 9 m2 sempre vai ciclar." },
      { num: "03", title: "Monitorar sensores NTC por alguns minutos", action: "Cheque firmeza dos conectores na placa e estabilidade da resistencia.", confirmation: "Elimina mal contato no chicote do sensor." }
    ],
    decisionTree: [
      { condition: "SE obstrucao de fluxo / cortina", action: "Direcionar aletas e desobstruir passagem do ar" },
      { condition: "SE sensor instavel ou oxidado", action: "Substituir sensor NTC", linkedCardId: "D-012" }
    ],
    beforeReplacingWarning: "Inverter ciclando em quarto muito pequeno e fisica de carga termica, nao defeito eletronico.",
    safetyNote: "Use alicate amperimetro sem tocar partes vivas.",
    preventionSummary: "Evita condenacao injusta de placa Inverter em ambientes pequenos.",
    estimatedAvoidedCost: "R$ 700 a R$ 1.400",
    relatedCalculator: "deltat",
    suggestedServices: ["srv-diag", "srv-sensor"]
  }
];

// src/data/cards/block07Codigos.ts
var BLOCK_07_CARDS = [
  {
    id: "D-061",
    blockId: "codigos",
    title: "Erro de Comunicacao entre unidades (E1 / E6 / CH05 / E101 / U4)",
    subtitle: "Display exibe codigo de comunicacao apos alguns segundos ou minutos",
    system: "Eletronica / Comunicacao Serial",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro (escala DC)", "Alicate amperimetro"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Cabo de interligacao invertido, partido ou com emenda oxidada", probabilityPct: 40, level: "MUITO COMUM", detail: "Principal causa em campo; inversao entre N e S ou emenda molhada." },
      { rank: 2, title: "Placa condensadora apagada (fusivel, PTC ou fonte morta)", probabilityPct: 30, level: "MUITO COMUM", detail: "Se a unidade externa nao liga a fonte de 5V/12V, ela nao responde a evaporadora." },
      { rank: 3, title: "Circuito de comunicacao (optoacopladores / diodo Zener / resistores) danificado", probabilityPct: 20, level: "COMUM", detail: "Falta de aterramento ou surto queima o optoacoplador de transmissao/recepcao." },
      { rank: 4, title: "Interferencia eletromagnetica por cabo paralelo a rede de potencia sem blindagem", probabilityPct: 10, level: "MENOS COMUM", detail: "Cabos longos com ruido eletrico." }
    ],
    steps: [
      { num: "01", title: "Resetar disjuntor por 5 minutos e checar sequencia dos bornes", action: "Confirme correspondencia exata 1-2-3 / L-N-S nas duas maquinas.", confirmation: "Descarta erro transitorio e fio invertido." },
      { num: "02", title: "Medir alimentacao AC chegando na condensadora", action: "Me\xE7a entre L e N na borneira externa.", confirmation: "Sem 220V fora, a evaporadora acusa erro de comunicacao.", expectedRange: "198 a 242 V~" },
      { num: "03", title: "Medir sinal DC pulsante entre S (sinal) e N (neutro)", action: "Use multimetro em V DC: ponta preta no N, vermelha no S.", confirmation: "Deve oscilar dinamicamente (ex: 5V a 24V ou 12V a 45V conforme marca). Tensao fixa 0V ou fixa constante indica falha.", expectedRange: "Tensao DC oscilante" },
      { num: "04", title: "Testar isolando o fio S para saber qual placa parou de pulsar", action: "Com cuidado, solte o fio S na condensadora e me\xE7a na evaporadora vs N.", confirmation: "Se a evaporadora pulsa e a condensadora fica muda, o defeito e na condensadora (ou vice-versa)." },
      { num: "05", title: "Inspecionar optoacopladores e resistores da linha S", action: "Teste continuidade e queda de diodo nos optos da placa muda.", confirmation: "Isola reparo de baixo custo na placa." }
    ],
    decisionTree: [
      { condition: "SE cabo partido ou fios invertidos", action: "Substituir ou corrigir cabo PP entre unidades", linkedCardId: "D-025" },
      { condition: "SE condensadora sem LED / barramento 0V", action: "Testar fusivel, PTC e fonte da placa externa", linkedCardId: "D-072" },
      { condition: "SE alimentacao ok e uma das placas nao envia pulso S/N", action: "Reparar circuito serial (optoacoplador/Zener) ou trocar placa defeituosa" }
    ],
    beforeReplacingWarning: "Erro de comunicacao NUNCA autoriza condenar as duas placas de uma vez. O teste do pulso S/N entre N e S revela qual lado nao responde.",
    safetyNote: "Em muitas marcas o sinal S compartilha referencia com o Neutro da rede (nao isolado); use pontas isoladas.",
    preventionSummary: "Separa erro de cabo, erro de fonte externa e erro de placa interna em 5 minutos.",
    estimatedAvoidedCost: "R$ 950 a R$ 2.100",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-interligacao", "srv-reparo-placa"]
  },
  {
    id: "D-062",
    blockId: "codigos",
    title: "Erro de Sensor Ambiente ou Tubo (E1/E2/E3/CH01/CH02/F1/F2)",
    subtitle: "Display exibe falha imediata ou logo apos partida indicando sensor aberto/curto",
    system: "Eletronica / Sensores",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Termometro"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Conector do sensor desconectado ou oxidado na placa", probabilityPct: 35, level: "MUITO COMUM", detail: "Comum apos limpeza ou vibracao." },
      { rank: 2, title: "Fio do sensor partido ou roido (barata/rato/ro\xE7agem)", probabilityPct: 35, level: "MUITO COMUM", detail: "Cabo fino rompe perto do bulbo ou da placa." },
      { rank: 3, title: "Termistor NTC em curto ou circuito aberto", probabilityPct: 20, level: "COMUM", detail: "Entrada de umidade no bulbo metalico." },
      { rank: 4, title: "Defeito no divisor de tensao da placa (resistor/capacitor SMD)", probabilityPct: 10, level: "MENOS COMUM", detail: "Mesmo com sensor novo o erro persiste." }
    ],
    steps: [
      { num: "01", title: "Identificar na tabela da marca qual sensor o codigo aponta", action: "Verifique se e Ambiente Interno, Tubo Evaporadora, Externo ou Descarga.", confirmation: "Evita medir o sensor errado." },
      { num: "02", title: "Desligar energia e inspecionar plugue e fia\xE7\xE3o do sensor", action: "Puxe levemente os fios no conector e procure mordidas ou zinabre.", confirmation: "Fio solto no crimp e causa frequente." },
      { num: "03", title: "Medir resistencia do sensor fora da placa", action: "Use escala kOhm e compare na Calculadora NTC.", confirmation: "OL ou 0 Ohm confirma sensor queimado." },
      { num: "04", title: "Medir tensao no pino do sensor na placa (sem o sensor)", action: "Ligue a placa e me\xE7a o conector vazio.", confirmation: "Deve apresentar ~5V (ou 3,3V) no pino de pull-up.", expectedRange: "3,3 a 5,0 V CC" }
    ],
    decisionTree: [
      { condition: "SE sensor aberto, em curto ou fora da curva", action: "Substituir sensor pelo kOhm exato do modelo" },
      { condition: "SE sensor novo bom e erro permanece", action: "Reparar divisor de tensao / capacitor SMD na entrada do ADC da placa" }
    ],
    beforeReplacingWarning: "Sensores de descarga de compressor geralmente sao de 50 kOhm (ou 200 kOhm), nao de 10 kOhm! Sempre confira antes de substituir.",
    safetyNote: "Desligue a placa antes de plugar ou desplugar sensores.",
    preventionSummary: "Substituicao precisa com valor ohmico correto na primeira visita.",
    estimatedAvoidedCost: "R$ 450 a R$ 900",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-sensor"]
  },
  {
    id: "D-063",
    blockId: "codigos",
    title: "Erro de Sobrecorrente / IPM (P0 / P4 / CH21 / E461 / L4)",
    subtitle: "Compressor tenta partir ou roda sob carga e desarma com erro de potencia",
    system: "Inverter / Potencia",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Alicate amperimetro", "Manifold"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "IPM em curto ou com fuga em uma das fases", probabilityPct: 35, level: "MUITO COMUM", detail: "IGBT danificado por surto, calor ou travamento." },
      { rank: 2, title: "Superaquecimento do dissipador (condensadora suja / ventilador parado)", probabilityPct: 30, level: "MUITO COMUM", detail: "Erro L4/P4 por falta de troca de calor externa." },
      { rank: 3, title: "Compressor travado ou bobina em curto", probabilityPct: 20, level: "COMUM", detail: "Corrente excede limite instantaneo de protecao." },
      { rank: 4, title: "Subtensao severa na rede ou excesso de fluido refrigerante", probabilityPct: 15, level: "MENOS COMUM", detail: "Eleva corrente de trabalho acima do corte." }
    ],
    steps: [
      { num: "01", title: "Executar Teste a Frio do IPM (escala diodo)", action: "Descarregue placa e me\xE7a P->UVW e N->UVW.", confirmation: "Desequilibrio ou curto confirma IPM danificado.", expectedRange: "0,35 a 0,65 V" },
      { num: "02", title: "Medir bobinas U-V-W e isolacao do compressor", action: "Desconecte chicote do compressor e me\xE7a Ohms.", confirmation: "Descarta compressor em curto ou com fuga." },
      { num: "03", title: "Checar limpeza da condensadora, ventilador e pasta termica do IPM", action: "Se IPM e compressor estiverem bons a frio, verifique refrigeracao do modulo.", confirmation: "Ventilador externo parado gera erro de IPM em 2 minutos." },
      { num: "04", title: "Verificar pressao de alta e tensao AC sob carga", action: "Confirme rede >= 198V e ausencia de sobrecarga de gas.", confirmation: "Elimina causas externas que acionam protecao de corrente." }
    ],
    decisionTree: [
      { condition: "SE IPM queimado na escala diodo", action: "Substituir IPM/placa apos validar que compressor e ventilador estao bons", linkedCardId: "D-071" },
      { condition: "SE IPM bom e ventilador externo parado", action: "Reparar ventilador externo e limpar condensadora", linkedCardId: "D-008" }
    ],
    beforeReplacingWarning: "Erro de IPM nem sempre significa IPM queimado! Ventilador externo parado ou pasta termica seca geram exatamente o mesmo codigo.",
    safetyNote: "Aguarde barramento DC cair abaixo de 20V antes de testar o IPM.",
    preventionSummary: "Impede queima repetida de placas novas por falha de ventilacao ou compressor.",
    estimatedAvoidedCost: "R$ 1.100 a R$ 2.300",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa", "srv-higienizacao"]
  },
  {
    id: "D-064",
    blockId: "codigos",
    title: "Erro de Protecao de Tensao AC (P1 / E5 / CH25 / U2) \u2014 Alerta Nao e Defeito",
    subtitle: "Maquina desarma e exibe codigo de tensao baixa/alta sem estar queimada",
    system: "Eletrica / Protecao Rede",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro True RMS", "Alicate amperimetro"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Tensao da rede eletrica fora da faixa nominal (< 185V ou > 255V)", probabilityPct: 65, level: "MUITO COMUM", detail: "Protecao inteligente da placa desarma para nao queimar o equipamento." },
      { rank: 2, title: "Queda de tensao na fia\xE7\xE3o fina/emenda ao acelerar compressor", probabilityPct: 20, level: "COMUM", detail: "Em vazio marca 220V, mas ao partir cai para 180V." },
      { rank: 3, title: "Circuito sensor de tensao (resistores SMD) alterado na placa", probabilityPct: 15, level: "MENOS COMUM", detail: "Quando a tensao na borneira esta estavel e o erro persiste." }
    ],
    steps: [
      { num: "01", title: "Medir tensao AC na borneira da condensadora em vazio", action: "Anote o valor exato entre L e N.", confirmation: "Fora de 198\u2013242V confirma problema externo (NAO E DEFEITO da maquina)." },
      { num: "02", title: "Monitorar tensao no instante da partida do compressor", action: "Deixe o multimetro em MIN/MAX na borneira.", confirmation: "Queda brusca revela fia\xE7\xE3o subdimensionada ou mau contato." },
      { num: "03", title: "Testar aperto dos bornes e disjuntor", action: "Reaperte parafusos de potencia.", confirmation: "Elimina queda por resistencia de contato." },
      { num: "04", title: "Se rede estavel em 220V e erro continua, checar resistores de leitura AC na placa", action: "Inspecionar cadeia de resistores de alto valor (ex: 330k/470k) na entrada.", confirmation: "Resistor aberto na placa gera leitura falsa de 0V." }
    ],
    decisionTree: [
      { condition: "SE rede eletrica < 190V ou > 250V", action: 'Emitir laudo "Nao e Defeito da Maquina" + orcar adequacao eletrica / protetor de surto', linkedCardId: "D-030" },
      { condition: "SE rede estavel 220V e erro persiste", action: "Reparar circuito sensor de tensao na placa" }
    ],
    beforeReplacingWarning: "NAO E DEFEITO DA MAQUINA na maioria dos casos! Nao troque a placa sem provar com o multimetro que a tensao na borneira permanece estavel durante a partida.",
    safetyNote: "Use multimetro categoria CAT III ao medir rede eletrica.",
    preventionSummary: "Valoriza a visita tecnica com laudo profissional e protege o cliente contra queima real.",
    estimatedAvoidedCost: "R$ 800 a R$ 1.500",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-diag", "srv-adequacao-eletrica"]
  },
  {
    id: "D-065",
    blockId: "codigos",
    title: "Erro de Motor Ventilador Interno (CH09 / E6 / 32 / H6)",
    subtitle: "Evaporadora tenta rodar turbina, para apos ~60s e acusa codigo de erro",
    system: "Eletronica / Evaporadora",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Capacimetro"],
    diagramType: "bldc-eev-4way",
    causes: [
      { rank: 1, title: "Conector do feedback Hall / PG solto ou oxidado", probabilityPct: 35, level: "MUITO COMUM", detail: "Motor ate gira, mas placa nao recebe retorno de RPM." },
      { rank: 2, title: "Capacitor do ventilador interno fraco (motores AC)", probabilityPct: 30, level: "MUITO COMUM", detail: "Motor nao atinge RPM minimo esperado e gera erro." },
      { rank: 3, title: "Motor BLDC ou sensor Hall interno queimado", probabilityPct: 25, level: "COMUM", detail: "Falha interna no estator ou placa do motor." },
      { rank: 4, title: "Turbina travada mecanicamente", probabilityPct: 10, level: "MENOS COMUM", detail: "Mancal preso ou objeto bloqueando rotor." }
    ],
    steps: [
      { num: "01", title: "Observar se a turbina gira ao ligar antes do erro", action: "Ligue em FAN e observe os primeiros 30 segundos.", confirmation: "Se gira forte e depois para com erro, foco e no retorno Hall/PG." },
      { num: "02", title: "Verificar se turbina gira livre com a mao", action: "Desligue e teste giro mecanico.", confirmation: "Descarta travamento de mancal." },
      { num: "03", title: "Medir capacitor na placa (se motor AC)", action: "Teste o capacitor retangular (1,2 a 2,5 uF).", confirmation: "Capacitor baixo derruba a rotacao." },
      { num: "04", title: "Testar tensao e sinal FG/Hall nos conectores", action: "Me\xE7a 5V/15V/310V conforme tipo do motor.", confirmation: "Separa defeito de placa do defeito de motor." }
    ],
    decisionTree: [
      { condition: "SE capacitor da placa alterado", action: "Trocar capacitor do motor na placa", linkedCardId: "D-031" },
      { condition: "SE alimentacao ok e sem sinal FG", action: "Substituir motor ventilador da evaporadora" }
    ],
    beforeReplacingWarning: "Em motores AC com 2 conectores (forca + Hall 3 fios), um simples conector de 3 fios mal encaixado gera erro de motor mesmo com ele girando.",
    safetyNote: "Desligue energia antes de desconectar chicotes do motor.",
    preventionSummary: "Evita troca de placa ou motor quando e apenas capacitor ou conector Hall.",
    estimatedAvoidedCost: "R$ 450 a R$ 900",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-motor-evap", "srv-reparo-placa"]
  },
  {
    id: "D-066",
    blockId: "codigos",
    title: "Erro de Vazamento / Baixo Refrigerante (CH38 / EC / E0 / F0)",
    subtitle: "Sistema monitora diferenca de temperatura e acusa falta de gas por software",
    system: "Refrigeracao / Sensores",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Manifold", "Termometro de contato", "Multimetro"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Falta real de fluido refrigerante (vazamento)", probabilityPct: 65, level: "MUITO COMUM", detail: "Serpentina nao resfria como esperado apos compressor acelerar." },
      { rank: 2, title: "Valvula de servico fechada ou EEV travada fechada", probabilityPct: 15, level: "COMUM", detail: "Fluido nao circula ate a evaporadora." },
      { rank: 3, title: "Sensor de tubo da evaporadora fora do pochete ou alterado", probabilityPct: 20, level: "COMUM", detail: "Placa compara T_ambiente com T_tubo; se T_tubo nao cair, acusa erro EC/CH38." }
    ],
    steps: [
      { num: "01", title: "Checar se o aparelho esta gelando ou soprando ar natural", action: "Sinta a temperatura do ar e dos dois tubos externos.", confirmation: "Se estiver gelando bem e der erro EC/CH38, suspeite do sensor de tubo!" },
      { num: "02", title: "Conferir posicao e resistencia do sensor de tubo interno", action: "Veja se o bulbo nao caiu do pochete e me\xE7a em kOhm.", confirmation: "Sensor solto gera falso positivo de falta de gas." },
      { num: "03", title: "Medir pressao de baixa e Superaquecimento", action: "Conecte manifold e termometro.", confirmation: "Pressao baixa + SH alto confirma vazamento real." },
      { num: "04", title: "Pressurizar com nitrogenio se confirmada subcarga", action: "Localizar e sanar vazamento antes de recarregar.", confirmation: "Elimina retorno." }
    ],
    decisionTree: [
      { condition: "SE sensor de tubo fora do lugar ou alterado", action: "Reposicionar ou trocar sensor NTC de tubo", linkedCardId: "D-012" },
      { condition: "SE pressao baixa e SH alto", action: "Testar estanqueidade, fazer vacuo e recarga por balanca", linkedCardId: "D-004" }
    ],
    beforeReplacingWarning: "Erro EC (Midea) ou CH38 (LG) pode ser apenas o sensor de tubo solto da serpentina. Sempre me\xE7a pressao e SH antes de abrir o circuito.",
    safetyNote: "Use nitrogenio seco para pesquisa de vazamento.",
    preventionSummary: "Evita recolhimento e recarga de gas desnecessarios quando e apenas sensor.",
    estimatedAvoidedCost: "R$ 550 a R$ 1.100",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-carga-r32", "srv-sensor"]
  },
  {
    id: "D-067",
    blockId: "codigos",
    title: "Erro de Zero-Cross (Cruzamento por Zero) \u2014 Midea / Consul / Elgin",
    subtitle: "Display exibe E5/F0/P0 ou velocidade da turbina interna dispara/falha",
    system: "Eletronica / Placa Interna",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Multimetro", "Ferro de solda"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Falha no circuito detector de Zero-Cross na placa evaporadora", probabilityPct: 70, level: "MUITO COMUM", detail: "Optoacoplador, resistor ou transistor do circuito que le os 60 Hz da rede." },
      { rank: 2, title: "Gerador de energia / inversor solar sem onda senoidal pura", probabilityPct: 20, level: "COMUM", detail: "Onda quadrada/modificada confunde a leitura de cruzamento por zero." },
      { rank: 3, title: "Oscilacao severa de frequencia na rede eletrica", probabilityPct: 10, level: "MENOS COMUM", detail: "Ruido eletrico intenso na instalacao." }
    ],
    steps: [
      { num: "01", title: "Perguntar se o local usa gerador, nobreak ou energia solar off-grid", action: "Confirme fonte de alimentacao da casa.", confirmation: "Inversor de onda modificada causa erro de Zero-Cross sem defeito na placa." },
      { num: "02", title: "Inspecionar resistores de alta potencia e optoacoplador na entrada AC da PCI", action: "Desligue e me\xE7a resistores e diodos ligados antes da ponte da fonte.", confirmation: "Resistor aberto ou opto com fuga impede pulso de 120 Hz no microcontrolador." },
      { num: "03", title: "Medir pulso/tensao no pino ZC do microcontrolador", action: "Em bancada, verificar se ha ~2,5V medios (onda quadrada 120 Hz).", confirmation: "0V ou 5V fixo confirma falha no circuito Zero-Cross." }
    ],
    decisionTree: [
      { condition: "SE alimentado por gerador/nobreak onda modificada", action: "Orientar uso de rede concessionaria ou inversor senoidal puro" },
      { condition: "SE rede normal e circuito ZC sem pulso", action: "Reparar optoacoplador/resistores na placa evaporadora" }
    ],
    beforeReplacingWarning: "Erro de Zero-Cross e tipico da placa evaporadora (nao da condensadora) ou de gerador/inversor de onda nao senoidal.",
    safetyNote: "Circuito Zero-Cross e conectado diretamente a rede AC; tenha cautela ao medir energizado.",
    preventionSummary: "Reparo rapido de componentes de centavos na placa interna.",
    estimatedAvoidedCost: "R$ 450 a R$ 900",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-068",
    blockId: "codigos",
    title: "Erro de EEPROM / Configuracao de Capacidade (E4 / EE / F4)",
    subtitle: "Display acusa falha de memoria logo ao energizar ou apos troca de placa",
    system: "Eletronica / Firmware",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Multimetro", "Gravador EEPROM (bancada)"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Dados da EEPROM corrompidos por surto eletrico", probabilityPct: 55, level: "MUITO COMUM", detail: "Memoria 24Cxx perdeu bytes de identificacao do modelo." },
      { rank: 2, title: "Placa substituta instalada sem o jumper/resistor de capacidade correto", probabilityPct: 30, level: "COMUM", detail: "Placas novas muitas vezes atendem 9k/12k/18k e exigem configuracao." },
      { rank: 3, title: "Solda fria ou trilha rompida nos pinos SDA/SCL da EEPROM", probabilityPct: 15, level: "MENOS COMUM", detail: "Oxidacao impede comunicacao I2C." }
    ],
    steps: [
      { num: "01", title: "Conferir se a placa foi recem-trocada", action: "Veja se ha chave DIP, jumpers ou conectores de selecao de BTU.", confirmation: "Configuracao incorreta gera erro imediato." },
      { num: "02", title: "Medir alimentacao 5V (ou 3,3V) no pino 8 da EEPROM", action: "Confirme tensao limpa no CI 24Cxx.", confirmation: "Sem 5V o CI nao responde." },
      { num: "03", title: "Inspecionar soldas e trilhas da EEPROM", action: "Procure oxidacao por umidade perto do CI.", confirmation: "Limpeza e ressolda resolvem falhas de contato." }
    ],
    decisionTree: [
      { condition: "SE placa nova sem configuracao de BTU", action: "Ajustar jumpers/codigo de modelo conforme manual de servico" },
      { condition: "SE EEPROM corrompida", action: "Regravar EEPROM com arquivo original ou substituir placa" }
    ],
    beforeReplacingWarning: "Ao comprar placa original de reposicao, sempre confira se precisa transferir o chip/jumper de capacidade da placa antiga.",
    safetyNote: "Use pulseira antiestatica ou descarregue as maos ao manusear chips SMD.",
    preventionSummary: "Evita devolucao de placa nova por falta de configuracao de modelo.",
    estimatedAvoidedCost: "R$ 500 a R$ 1.000",
    suggestedServices: ["srv-reparo-placa", "srv-troca-placa"]
  },
  {
    id: "D-069",
    blockId: "codigos",
    title: 'Display indica "dF", "H1" ou LED piscando pausadamente \u2014 Alerta Nao e Defeito',
    subtitle: "Maquina para ventilacao interna no modo Quente e mostra dF/H1 por alguns minutos",
    system: "Controle / Ciclo Normal",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Termometro", "Inspecao visual"],
    diagramType: "split-cooling-cycle",
    causes: [
      { rank: 1, title: "Ciclo automatico normal de Degelo (Defrost) no modo Aquecimento", probabilityPct: 85, level: "MUITO COMUM", detail: "Inverte temporariamente o ciclo para derreter geada na condensadora externa sem soprar ar frio dentro do quarto." },
      { rank: 2, title: "Auto-limpeza / Secagem (CL / SC) apos desligar", probabilityPct: 15, level: "COMUM", detail: "Ventila por ~10 min para secar a serpentina e evitar mofo." }
    ],
    steps: [
      { num: "01", title: "Confirmar codigo exibido (dF, H1, CL, SC ou icone de degelo)", action: "Verifique se a maquina estava em modo Quente (HEAT) ou acabou de ser desligada.", confirmation: "Codigos dF/H1 no calor significam Defrost normal." },
      { num: "02", title: "Aguardar de 5 a 12 minutos sem desligar no disjuntor", action: "Observe a unidade externa soltar vapor/agua e voltar a aquecer sozinha.", confirmation: "Retorno automatico confirma operacao perfeita." },
      { num: "03", title: "Somente investigar se ficar travada em dF por mais de 20 minutos", action: "Se nao sair do degelo, testar sensor de serpentina externa.", confirmation: "Sensor alterado pode prender a maquina em degelo." }
    ],
    decisionTree: [
      { condition: "SE retorna ao normal em 5 a 12 min", action: 'Registrar "Nao e Defeito" e orientar o cliente' },
      { condition: "SE trava em degelo > 20 min", action: "Testar sensor NTC externo e valvula de 4 vias", linkedCardId: "D-045" }
    ],
    beforeReplacingWarning: "dF e H1 NAO sao codigos de defeito! E o ciclo de degelo automatico no modo Quente.",
    safetyNote: "Nao desligue o disjuntor durante o degelo para nao deixar pressao desequilibrada.",
    preventionSummary: "Evita condenacao absurda de placas em perfeito funcionamento durante o inverno.",
    estimatedAvoidedCost: "R$ 500 a R$ 1.200",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-diag"]
  }
];

// src/data/cards/block08Inverter.ts
var BLOCK_08_CARDS = [
  {
    id: "D-070",
    blockId: "inverter",
    title: "Sequencia Anti-Queima Inverter: barramento DC (P-N) zerado",
    subtitle: "220V chega na entrada da condensadora, mas capacitores grandes do barramento ficam em 0V",
    system: "Inverter / Retificacao DC",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Lampada serie de bancada"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Fusivel principal aberto por surto ou IPM/ponte em curto", probabilityPct: 40, level: "MUITO COMUM", detail: "Protecao de entrada interrompida." },
      { rank: 2, title: "PTC / resistor de pre-carga aberto ou rele de bypass nao fecha", probabilityPct: 30, level: "MUITO COMUM", detail: "Resistor/PTC que limita corrente inicial queimou." },
      { rank: 3, title: "Ponte retificadora em curto ou aberta", probabilityPct: 20, level: "COMUM", detail: "Diodos internos da ponte danificados." },
      { rank: 4, title: "Reator PFC externo desconectado ou aberto", probabilityPct: 10, level: "MENOS COMUM", detail: "Circuito em serie interrompido antes da ponte." }
    ],
    steps: [
      { num: "01", title: "Testar IPM a frio ANTES de energizar ou trocar fusivel", action: "Me\xE7a diodos P->UVW e N->UVW na placa descarregada.", confirmation: "Se IPM estiver em curto, troque/repare antes de restaurar o barramento.", expectedRange: "0,35 a 0,65 V" },
      { num: "02", title: "Medir fusivel principal e reator PFC", action: "Me\xE7a continuidade no fusivel e nos dois fios do reator.", confirmation: "Ambos devem dar < 2 Ohm.", expectedRange: "< 2 Ohm" },
      { num: "03", title: "Testar PTC / resistor de pre-carga", action: "Me\xE7a resistencia do PTC (geralmente verde/preto perto do rele grande).", confirmation: "PTC aberto ou rachado impede carga do barramento.", expectedRange: "15 a 100 Ohm a frio" },
      { num: "04", title: "Testar ponte retificadora na escala de diodo", action: "Me\xE7a os 4 diodos internos da ponte (~ para + e -).", confirmation: "Curto (0V) ou aberto (OL) condena a ponte." },
      { num: "05", title: "Medir tensao DC nos terminais P e N com placa energizada", action: "Apos validar que nao ha curto, me\xE7a V CC nos capacitores grandes.", confirmation: "Rede 220V deve gerar ~310 V CC (~380V se PFC ativo ligado).", expectedRange: "280 a 330 V CC" }
    ],
    decisionTree: [
      { condition: "SE PTC aberto e ponte/IPM bons", action: "Substituir PTC de pre-carga e verificar se rele de bypass atraca" },
      { condition: "SE ponte retificadora e/ou IPM em curto", action: "Substituir ponte/IPM e testar com lampada serie", linkedCardId: "D-071" }
    ],
    beforeReplacingWarning: "Placa condensadora com barramento 0V muitas vezes tem apenas o PTC de pre-carga aberto (componente de R$ 10). Sempre me\xE7a antes de condenar a placa.",
    safetyNote: "Capacitores de barramento armazenam energia letal; sempre descarregue com lampada incandescente ou resistor e confirme < 10V no multimetro.",
    preventionSummary: "Recuperacao segura da etapa DC sem risco de explosao na religacao.",
    estimatedAvoidedCost: "R$ 950 a R$ 1.800",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-071",
    blockId: "inverter",
    title: "Modulo IPM em curto ou desequilibrado nas fases U-V-W",
    subtitle: "Desarma disjuntor ou acusa erro P0/CH21/L4/E461 na partida",
    system: "Inverter / Potencia IPM",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Estacao de solda / Ar quente", "Pasta termica"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Superaquecimento por pasta termica seca ou ventilador externo parado", probabilityPct: 40, level: "MUITO COMUM", detail: "Dissipador nao extrai calor e rompe os IGBTs internos do IPM." },
      { rank: 2, title: "Surto eletrico ou subtensao severa durante alta rotacao", probabilityPct: 30, level: "MUITO COMUM", detail: "Pico de corrente acima do limite do modulo." },
      { rank: 3, title: "Compressor travado ou com fuga a massa puxando placa", probabilityPct: 20, level: "COMUM", detail: "Sobrecarga mecanica ou eletrica do compressor." },
      { rank: 4, title: "Capacitores de bootstrap (15V) secos ao redor do IPM", probabilityPct: 10, level: "MENOS COMUM", detail: "Gate dos IGBTs superiores nao satura direito e queima a fase." }
    ],
    steps: [
      { num: "01", title: "Medir os 6 diodos internos do IPM (escala diodo)", action: "Ponta vermelha no N -> preta em U, V, W; depois preta no P -> vermelha em U, V, W (e checar inverso OL).", confirmation: "Todos os 6 testes devem ficar entre 0,35 e 0,65 V; reverso deve dar OL.", expectedRange: "0,35 a 0,65 V" },
      { num: "02", title: "Testar resistor shunt (baixo valor ohmico perto do N)", action: "Me\xE7a o resistor de leitura de corrente (0,01 a 0,1 Ohm).", confirmation: "Quando o IPM queima, frequentemente abre o resistor shunt tambem." },
      { num: "03", title: "Medir bobinas U-V-W e isolacao do compressor ANTES de ligar", action: "Garanta que o compressor nao foi a causa da queima do IPM.", confirmation: "Compressor em curto queima o IPM novo no primeiro pulso." },
      { num: "04", title: "Checar alimentacao de 15V e capacitores de bootstrap", action: "Me\xE7a linha de 15V DC que alimenta o driver interno do IPM.", confirmation: "Sem 15V estaveis o IPM novo queima." },
      { num: "05", title: "Aplicar pasta termica de qualidade ao fixar dissipador", action: "Limpe o dissipador e aplique camada fina e uniforme.", confirmation: "Garante transferencia termica adequada." }
    ],
    decisionTree: [
      { condition: "SE apenas IPM e shunt danificados e compressor bom", action: "Substituir IPM, shunt e capacitores de bootstrap" },
      { condition: "SE compressor tambem em curto/travado", action: "Orcar conjunto compressor + placa/reparo completo", linkedCardId: "D-074" }
    ],
    beforeReplacingWarning: "JAMAIS troque o IPM ou a placa condensadora sem testar: (1) compressor UVW/massa, (2) motor BLDC externo e (3) bobina da EEV.",
    safetyNote: "Placa descarregada e aterramento antiestatico antes de soldar IPM.",
    preventionSummary: "Garante que a placa reparada ou nova nao queime na primeira partida.",
    estimatedAvoidedCost: "R$ 1.200 a R$ 2.500",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa", "srv-troca-placa"]
  },
  {
    id: "D-072",
    blockId: "inverter",
    title: "Fonte chaveada da placa condensadora morta (15V / 12V / 5V ausentes)",
    subtitle: "Barramento DC tem ~310V, mas LEDs da placa externa nao acendem e nao ha comunicacao",
    system: "Inverter / Fonte Auxiliar",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Ferro de solda"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "CI oscilador da fonte (TOP / TNY / LNK / VIPer) queimado", probabilityPct: 50, level: "MUITO COMUM", detail: "Recebe 310V DC e nao chaveia o transformador chopper." },
      { rank: 2, title: "Curto na linha de 15V ou 12V (motor BLDC, EEV ou IPM)", probabilityPct: 30, level: "COMUM", detail: "Periferico em curto desarma a fonte por protecao." },
      { rank: 3, title: "Resistor de partida / capacitor do VCC do CI seco", probabilityPct: 20, level: "COMUM", detail: "Fonte tenta pulsar e cai repetidamente." }
    ],
    steps: [
      { num: "01", title: "Confirmar ~310V DC no barramento principal (P-N)", action: "Me\xE7a com cuidado nos capacitores grandes.", confirmation: "Sem 310V, volte para a etapa de retificacao (D-070).", expectedRange: "280 a 330 V CC" },
      { num: "02", title: "Desconectar EEV, ventilador BLDC e sensores da placa externa", action: "Desligue, desconecte cargas e religue brevemente.", confirmation: "Se os LEDs acenderem, um periferico estava matando a fonte!" },
      { num: "03", title: "Medir tensoes secundarias (15V, 12V, 5V) na saida do chopper", action: "Me\xE7a nos capacitores apos os diodos rapidos do secundario.", confirmation: "0V ou tensao pulsando confirma falha no primario ou curto no secundario." },
      { num: "04", title: "Testar diodos secundarios e CI chaveador", action: "Me\xE7a em diodo para descartar curto na saida antes de trocar o CI.", confirmation: "Isola exatamente o componente defeituoso." }
    ],
    decisionTree: [
      { condition: "SE placa acende ao desconectar BLDC ou EEV", action: "Substituir motor BLDC ou bobina EEV em curto", linkedCardId: "D-076" },
      { condition: "SE sem cargas ainda nao gera 15V/5V", action: "Reparar fonte chaveada (CI oscilador + capacitores + diodos)" }
    ],
    beforeReplacingWarning: "Placa externa que nao acende LED tendo 310V no barramento frequentemente tem um motor BLDC ou bobina EEV em curto derrubando os 15V/12V.",
    safetyNote: "O primario da fonte trabalha ligado diretamente nos 310V DC do barramento.",
    preventionSummary: "Evita troca de placa externa completa e protege placa nova contra curto externo.",
    estimatedAvoidedCost: "R$ 900 a R$ 1.700",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-073",
    blockId: "inverter",
    title: "Ponte retificadora ou circuito PFC ativo danificado",
    subtitle: "Fusivel rompe ou barramento nao sobe de 310V para ~380V sob carga",
    system: "Inverter / PFC",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Ferro de solda"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "IGBT ou diodo rapido do circuito PFC em curto", probabilityPct: 50, level: "MUITO COMUM", detail: "Muito comum em placas de 18k+ BTU com PFC ativo." },
      { rank: 2, title: "Ponte retificadora em curto por surto ou condensacao", probabilityPct: 35, level: "COMUM", detail: "Um dos 4 diodos entrou em curto." },
      { rank: 3, title: "Driver do IGBT PFC ou resistor de gate aberto", probabilityPct: 15, level: "MENOS COMUM", detail: "PFC nao chaveia e compressor perde potencia em alta." }
    ],
    steps: [
      { num: "01", title: "Testar ponte retificadora fora/no circuito (escala diodo)", action: "Me\xE7a entrada ~ para + e - nos dois sentidos.", confirmation: "Curto 0V condena a ponte." },
      { num: "02", title: "Testar IGBT e diodo boost do PFC (presos no dissipador)", action: "Me\xE7a Gate-Collector-Emitter do IGBT do PFC.", confirmation: "Curto entre C e E estoura o fusivel na hora." },
      { num: "03", title: "Verificar tensao DC em alta rotacao (PFC ativo)", action: "Com compressor acelerando, me\xE7a barramento P-N.", confirmation: "Em placas com PFC ativo, sobe de ~310V para 360\u2013390V CC." }
    ],
    decisionTree: [
      { condition: "SE ponte ou IGBT PFC em curto", action: "Substituir componentes PFC + resistor de gate e testar com lampada serie" },
      { condition: "SE erro PFC por tensao baixa na rede", action: "Verificar instalacao eletrica do cliente", linkedCardId: "D-030" }
    ],
    beforeReplacingWarning: "Sempre confira o IGBT do PFC junto com o IPM no dissipador \u2014 eles compartilham o mesmo barramento e ambos queimam o fusivel de entrada.",
    safetyNote: "Use pasta termica e isoladores de mica/silicone originais ao montar no dissipador.",
    preventionSummary: "Reparo de bancada preciso em placas de alta potencia.",
    estimatedAvoidedCost: "R$ 1.100 a R$ 2.200",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-074",
    blockId: "inverter",
    title: "Compressor Inverter (UVW): teste de bobinas, massa e desmagnetizacao",
    subtitle: "Compressor nao parte, da erro de perda de sincronismo ou sobrecorrente",
    system: "Inverter / Compressor BLDC",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Megometro (opcional)", "Testador Inverter"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Travamento mecanico por falta de oleo ou golpe de liquido", probabilityPct: 40, level: "MUITO COMUM", detail: "Vazamento prolongado deixa o compressor seco." },
      { rank: 2, title: "Bobina em curto entre espiras ou fuga para carcaca", probabilityPct: 35, level: "COMUM", detail: "Superaquecimento degrada o verniz." },
      { rank: 3, title: "Desmagnetizacao do rotor por alta temperatura (> 130 C)", probabilityPct: 15, level: "MENOS COMUM", detail: "Compressor gira fraco/sem torque e desarma por perda de sincronismo." },
      { rank: 4, title: "Conector UVW oxidado ou invertido apos manutencao", probabilityPct: 10, level: "MENOS COMUM", detail: "Inverter duas fases faz o compressor girar ao contrario e travar." }
    ],
    steps: [
      { num: "01", title: "Desconectar chicote UVW e conferir ordem das cores", action: "Verifique marcacoes U, V, W nos terminais e na placa.", confirmation: "Ordem errada impede partida sincronizada." },
      { num: "02", title: "Medir resistencia entre U-V, V-W e W-U", action: "Use escala mais baixa de Ohms, descontando resistencia das pontas.", confirmation: "Os 3 valores devem ser rigorosamente iguais (tipico 0,8 a 3,5 Ohm).", expectedRange: "3 fases identicas" },
      { num: "03", title: "Medir isolacao de U, V, W para o tubo de cobre raspado", action: "Use multimetro em MOhm ou megometro 500V.", confirmation: "Qualquer leitura abaixo de 2 MOhm indica fuga a massa." },
      { num: "04", title: "Testar partida com placa validada ou testador externo", action: "Descarta defeito de drive antes de condenar compressor.", confirmation: "Se a placa pulsa as 3 fases iguais e o compressor trava, confirma defeito mecanico/desmagnetizacao." }
    ],
    decisionTree: [
      { condition: "SE fases desequilibradas ou fuga a massa", action: "Substituir compressor Inverter e lavar sistema com R-141b/nitrogenio" },
      { condition: "SE fases ok mas placa nao pulsa 3 fases iguais", action: "Reparar ou substituir placa condensadora", linkedCardId: "D-071" }
    ],
    beforeReplacingWarning: "Compressor Inverter NAO pode ser ligado direto na tomada 220V para testar! Isso queima as bobinas e desmagnetiza o rotor na hora.",
    safetyNote: "Aguarde o compressor esfriar e descarregue a placa antes de soltar o chicote UVW.",
    preventionSummary: "Evita queima de compressor por teste errado em AC direto e isola falha real.",
    estimatedAvoidedCost: "R$ 1.800 a R$ 3.500",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-carga-r32", "srv-troca-placa"]
  },
  {
    id: "D-075",
    blockId: "inverter",
    title: "Rele de pre-carga nao atraca (PTC estourando ou erro DC)",
    subtitle: "Maquina liga em standby, mas ao tentar partir o compressor a tensao DC cai ou PTC aquece",
    system: "Inverter / Pre-carga",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Ferro de solda"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Contatos do rele de bypass queimados / nao fecham", probabilityPct: 50, level: "MUITO COMUM", detail: "Toda corrente do compressor passa pelo PTC ate ele derreter/abrir." },
      { rank: 2, title: "Falta de 12V na bobina do rele ou transistor driver queimado", probabilityPct: 30, level: "COMUM", detail: "Microcontrolador manda acionar apos carregar o barramento, mas o rele nao fecha." },
      { rank: 3, title: "PTC alterado com resistencia alta demais", probabilityPct: 20, level: "MENOS COMUM", detail: "Barramento demora a carregar e placa da erro antes de atracar o rele." }
    ],
    steps: [
      { num: "01", title: "Ouvir o clique do rele grande 2 a 3 segundos apos ligar", action: "Preste atencao na placa externa ao energizar.", confirmation: "Sem clique indica falha no acionamento do rele." },
      { num: "02", title: "Medir 12V na bobina do rele em funcionamento", action: "Me\xE7a nos pinos da bobina apos o barramento atingir 310V.", confirmation: "12V presente sem fechar contato confirma rele ruim; 0V aponta driver/ULN." },
      { num: "03", title: "Testar resistencia do PTC frio", action: "Me\xE7a fora do circuito.", confirmation: "Deve estar entre 15 e 100 Ohm a 25 C." }
    ],
    decisionTree: [
      { condition: "SE 12V na bobina e contatos nao fecham", action: "Trocar rele de potencia e PTC de pre-carga na placa" },
      { condition: "SE sem 12V na bobina", action: "Checar fonte de 12V e transistor/CI driver", linkedCardId: "D-072" }
    ],
    beforeReplacingWarning: "Se voce trocar apenas o PTC estourado sem trocar o rele de bypass defeituoso, o PTC novo vai estourar na primeira partida do compressor.",
    safetyNote: "Descarregue o barramento DC antes de medir ou soldar o rele.",
    preventionSummary: "Reparo definitivo evitando retorno por queima repetida do PTC.",
    estimatedAvoidedCost: "R$ 850 a R$ 1.500",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-076",
    blockId: "inverter",
    title: "Motor ventilador BLDC (5 fios) externo ou interno com defeito",
    subtitle: "Ventilador Inverter nao gira, gira aos trancos ou gera erro de motor/fonte",
    system: "Inverter / BLDC",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro"],
    diagramType: "bldc-eev-4way",
    causes: [
      { rank: 1, title: "Driver interno do motor BLDC em curto (queimado por umidade/surto)", probabilityPct: 50, level: "MUITO COMUM", detail: "Motores BLDC tem placa eletronica encapsulada dentro do motor." },
      { rank: 2, title: "Falta dos 15V ou 310V saindo da placa para o motor", probabilityPct: 25, level: "COMUM", detail: "Resistor fusivel na linha de 310V ou regulador de 15V aberto na PCI." },
      { rank: 3, title: "Sinal de controle VSP (0-5V) ou retorno FG ausente", probabilityPct: 25, level: "COMUM", detail: "Cabo partido ou sensor Hall interno danificado." }
    ],
    steps: [
      { num: "01", title: "TESTE A FRIO: medir curto entre pinos HV (310V), VCC (15V) e GND no motor", action: "Com motor DESPLUGADO da placa, me\xE7a em Ohms/Diodo no chicote do motor.", confirmation: "Curto entre HV-GND ou VCC-GND condena o motor e protege a placa!" },
      { num: "02", title: "Medir tensoes no conector da placa (sem o motor)", action: "Com placa ligada e comando ativo, me\xE7a GND-HV (~310V DC) e GND-VCC (~15V DC).", confirmation: "Falta de 310V ou 15V aponta defeito na placa.", expectedRange: "HV ~310V | VCC ~15V" },
      { num: "03", title: "Medir pino VSP (controle de velocidade) ao acionar", action: "Me\xE7a tensao DC entre GND e VSP.", confirmation: "Deve subir de 0V para 1,5V a 5,0V quando a placa pede rotacao.", expectedRange: "1,5 a 5,0 V CC" },
      { num: "04", title: "Testar retorno FG girando o eixo manualmente", action: "Com 15V conectado (ou teste bancada), gire o eixo devagar e me\xE7a pulso em FG.", confirmation: "Sem variacao em FG indica sensor Hall interno queimado." }
    ],
    decisionTree: [
      { condition: "SE curto no chicote do motor (HV/VCC para GND)", action: "Substituir motor BLDC e verificar resistor/fonte na placa antes de ligar" },
      { condition: "SE motor sem curto e placa nao envia 15V ou VSP", action: "Reparar linha de 15V / driver na placa", linkedCardId: "D-072" }
    ],
    beforeReplacingWarning: "REGRA DE OURO INVERTER: Sempre teste curto entre pinos HV-GND e VCC-GND do motor BLDC ANTES de plugar em uma placa nova. Motor BLDC em curto queima placa nova instantaneamente.",
    safetyNote: "Nunca desconecte ou conecte motor BLDC com a placa energizada \u2014 o pico de arco queima o driver na hora.",
    preventionSummary: "Salva placas novas de queima instantanea por motor BLDC em curto.",
    estimatedAvoidedCost: "R$ 950 a R$ 1.800",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-motor-cond", "srv-motor-evap"]
  },
  {
    id: "D-077",
    blockId: "inverter",
    title: "Capacitores eletroliticos do barramento DC secos ou estufados",
    subtitle: "Inverter cai em erro de baixa tensao DC ou desarma quando compressor acelera acima de 50%",
    system: "Inverter / Barramento DC",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Capacimetro / Medidor ESR", "Multimetro"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Envelhecimento termico dos capacitores grandes (400V / 450V)", probabilityPct: 75, level: "MUITO COMUM", detail: "Calor constante dentro da condensadora seca o eletrolito." },
      { rank: 2, title: "Ripple elevado por ponte retificadora com um diodo aberto", probabilityPct: 25, level: "COMUM", detail: "Retificacao de meia onda sobrecarrega os capacitores." }
    ],
    steps: [
      { num: "01", title: "Inspecionar topo e base dos capacitores grandes na placa", action: "Procure estufamento ou vazamento na borracha inferior.", confirmation: "Estufamento exige troca imediata." },
      { num: "02", title: "Descarregar e medir capacitancia (uF) fora da placa", action: "Compare valor medido com etiqueta (ex: 680 uF / 450V).", confirmation: "Perda > 15% gera afundamento do barramento sob carga." },
      { num: "03", title: "Monitorar tensao DC (P-N) enquanto compressor acelera", action: "Observe se os 310V caem forte com ripple.", confirmation: "Queda rapida sob carga confirma capacitores secos." }
    ],
    decisionTree: [
      { condition: "SE capacitores abaixo de 85% da capacitancia nominal", action: "Substituir conjunto de capacitores por modelos 105 C de baixa ESR" }
    ],
    beforeReplacingWarning: "Sempre troque por capacitores de 105 C e mesma ou maior tensao (450V); capacitores comuns de 85 C estufam rapido na condensadora.",
    safetyNote: "Descarregue os capacitores com resistor antes de dessoldar.",
    preventionSummary: "Restaura estabilidade em alta rotacao evitando troca de placa completa.",
    estimatedAvoidedCost: "R$ 800 a R$ 1.500",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa"]
  },
  {
    id: "D-078",
    blockId: "inverter",
    title: "Valvula de Expansao Eletronica (EEV) travada ou bobina aberta",
    subtitle: "Congelamento anormal, superaquecimento descontrolado ou erro de fluxo (E163/E422)",
    system: "Inverter / Expansao",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto", "vrf"],
    tools: ["Multimetro", "Manifold", "Termometro de contato"],
    diagramType: "bldc-eev-4way",
    causes: [
      { rank: 1, title: "Bobina (cabecote) da EEV com enrolamento aberto ou em curto", probabilityPct: 45, level: "MUITO COMUM", detail: "Umidade entra na bobina encaixada no corpo da valvula." },
      { rank: 2, title: "Corpo mecanico da EEV travado por sujeira/umidade/carepa de solda", probabilityPct: 30, level: "COMUM", detail: "Brasagem sem nitrogenio solta carepa que trava a agulha." },
      { rank: 3, title: "Driver ULN2003/transistores na placa externa queimados", probabilityPct: 25, level: "COMUM", detail: "Placa nao envia pulsos sequenciais de 12V." }
    ],
    steps: [
      { num: "01", title: "Ouvir e sentir o clique de inicializacao (homing) ao energizar", action: "Ao ligar o disjuntor, encoste o dedo na bobina da EEV.", confirmation: "Deve vibrar com estalos ritmados por ~5s fazendo o ponto zero." },
      { num: "02", title: "Desplugar bobina da placa e medir resistencia das 4 fases", action: "Me\xE7a do pino comum (geralmente vermelho/branco) para cada um dos outros 4 fios.", confirmation: "Todas as 4 bobinas devem medir iguais (tipico 40 a 50 Ohm).", expectedRange: "40 a 50 Ohm iguais" },
      { num: "03", title: "Testar isolamento dos fios da bobina contra a carcaca metalica", action: "Me\xE7a Ohms para o corpo da valvula.", confirmation: "Qualquer fuga indica umidade interna na bobina." },
      { num: "04", title: "Medir pulso de 12V na placa ao energizar", action: "Me\xE7a tensao nos pinos do conector na placa durante o homing.", confirmation: "Ausencia de pulso em uma fase aponta defeito no CI driver (ULN2003)." }
    ],
    decisionTree: [
      { condition: "SE uma das 4 bobinas aberta ou desequilibrada", action: "Trocar apenas a bobina da EEV sem abrir o gas" },
      { condition: "SE bobina boa e corpo mecanico travado fechado/aberto", action: "Substituir conjunto completo da EEV com nitrogenio e vacuo" }
    ],
    beforeReplacingWarning: "Sempre desencaixe a bobina do corpo da EEV e teste as 4 fases antes de cortar a tubulacao; trocar so a bobina nao exige abrir o gas.",
    safetyNote: "Nunca energize a placa sem a bobina ou desconecte a bobina com a maquina ligada.",
    preventionSummary: "Diagnostico limpo separando falha eletrica da bobina de travamento mecanico.",
    estimatedAvoidedCost: "R$ 750 a R$ 1.600",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-eev", "srv-carga-r32"]
  },
  {
    id: "D-079",
    blockId: "inverter",
    title: "Compressor Inverter nao acelera por sensor de descarga alterado",
    subtitle: "Descarga do compressor acusa temperatura altissima falsa e limita ou desarma (P2/E4)",
    system: "Inverter / Sensores",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Termometro de contato"],
    diagramType: "control-sensors",
    causes: [
      { rank: 1, title: "Sensor NTC de descarga (50k/200k) alterado pelo calor extremo", probabilityPct: 55, level: "MUITO COMUM", detail: "Sensor trabalha acima de 90 C e sofre fadiga termica." },
      { rank: 2, title: "Superaquecimento real da descarga por falta de gas ou condensadora suja", probabilityPct: 35, level: "COMUM", detail: "Descarga realmente ultrapassa 110 C." },
      { rank: 3, title: "Fio do sensor encostado no tubo quente derretendo isolacao", probabilityPct: 10, level: "MENOS COMUM", detail: "Curto no cabo do sensor." }
    ],
    steps: [
      { num: "01", title: "Medir temperatura real do tubo de descarga com termometro", action: "Me\xE7a a 5 cm da saida superior do compressor.", confirmation: "Se estiver frio/morno (ex: 55 C) e acusar P2/E4, o sensor esta mentindo.", expectedRange: "60 a 95 C em operacao" },
      { num: "02", title: "Medir resistencia do sensor de descarga (50k padrao)", action: "Desplugue da placa e compare na Calculadora NTC (50k).", confirmation: "Desvio > 15% confirma termistor fatigado." },
      { num: "03", title: "Se descarga estiver realmente > 105 C, investigar falta de gas", action: "Conferir Superaquecimento e limpeza da condensadora.", confirmation: "Subcarga eleva muito a temperatura de descarga." }
    ],
    decisionTree: [
      { condition: "SE descarga real < 85 C e sensor fora da curva", action: "Substituir sensor NTC de descarga (50k/original)" },
      { condition: "SE descarga real > 105 C", action: "Corrigir falta de fluido ou limpeza externa", linkedCardId: "D-004" }
    ],
    beforeReplacingWarning: "Nao substitua o sensor de descarga de 50 kOhm por um comum de 10 kOhm; a placa vai ler temperatura de descarga acima de 120 C e desligar na hora.",
    safetyNote: "Tubo de descarga do compressor pode causar queimaduras severas.",
    preventionSummary: "Protege o compressor contra oleo carbonizado e evita erro de substituicao por sensor errado.",
    estimatedAvoidedCost: "R$ 550 a R$ 1.200",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-sensor"]
  },
  {
    id: "D-080",
    blockId: "inverter",
    title: "Modulo de comunicacao / optoacopladores queimados por falta de terra",
    subtitle: "Erro de comunicacao persistente mesmo com cabo PP novo e tensoes AC/DC normais",
    system: "Inverter / Comunicacao",
    equipmentTypes: ["split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Multimetro", "Ferro de solda"],
    diagramType: "inverter-pcb-test",
    causes: [
      { rank: 1, title: "Optoacoplador (PC817 / TLPxxx) de transmissao ou recepcao aberto", probabilityPct: 55, level: "MUITO COMUM", detail: "Diferenca de potencial sem aterramento queima o LED interno do opto." },
      { rank: 2, title: "Diodo Zener ou resistor limitador da linha S aberto", probabilityPct: 30, level: "COMUM", detail: "Protecao da porta serial rompeu por surto." },
      { rank: 3, title: "Pino RX/TX do microcontrolador em curto para GND", probabilityPct: 15, level: "MENOS COMUM", detail: "Quando o surto atravessa o opto e atinge a MCU." }
    ],
    steps: [
      { num: "01", title: "Isolar qual placa nao responde usando o teste do fio S", action: "Solte o fio S entre as unidades e me\xE7a pulso DC (S-N) na evaporadora.", confirmation: "Identifica se a muda e a interna ou a externa." },
      { num: "02", title: "Localizar os 2 optoacopladores da linha de comunicacao (TX e RX)", action: "Siga a trilha do borne S na placa ate os optos (4 pinos).", confirmation: "Teste diodo nos pinos 1-2 (LED) e fuga nos pinos 3-4 (fototransistor)." },
      { num: "03", title: "Testar diodos Zener e resistores de potencia da malha S", action: "Me\xE7a continuidade e curto nos componentes ligados ao borne S.", confirmation: "Zener em curto mata toda a comunicacao." },
      { num: "04", title: "Recomendar aterramento para evitar reincidencia", action: "Verifique fio terra nas duas unidades.", confirmation: "Aterramento elimina diferenca de potencial flutuante." }
    ],
    decisionTree: [
      { condition: "SE optoacoplador, Zener ou resistor danificado", action: "Substituir componentes da malha serial na bancada" },
      { condition: "SE pino da MCU em curto com GND", action: "Substituir placa eletronica afetada" }
    ],
    beforeReplacingWarning: "Reparar optoacopladores e diodos da linha S custa uma fracao de uma placa nova, mas sempre verifique o aterramento para nao queimar de novo.",
    safetyNote: "Placa deve estar totalmente descarregada antes de soldar optoacopladores.",
    preventionSummary: "Recupera placas Inverter condenadas por erro de comunicacao com baixo custo.",
    estimatedAvoidedCost: "R$ 850 a R$ 1.600",
    relatedCalculator: "inverter",
    suggestedServices: ["srv-reparo-placa", "srv-adequacao-eletrica"]
  }
];

// src/data/cards/block09Instalacao.ts
var BLOCK_09_CARDS = [
  {
    id: "D-081",
    blockId: "instalacao",
    title: "Tubulacao abaixo do comprimento minimo (< 2m ou < 3m)",
    subtitle: "Instalacao costas-com-costas causando ruido de gas, vibracao e retorno de liquido",
    system: "Instalacao / Tubulacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split"],
    tools: ["Trena", "Manifold", "Termometro"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: 'Instalacao "costas com costas" sem enrolar a sobra minima atras da condensadora', probabilityPct: 80, level: "MUITO COMUM", detail: "Tubos curtos nao amortecem pulsacao do compressor e favorecem retorno de liquido." },
      { rank: 2, title: "Uso de tubo de diametro menor/maior que o manual", probabilityPct: 20, level: "COMUM", detail: "Altera velocidade do fluido e retorno de oleo." }
    ],
    steps: [
      { num: "01", title: "Medir comprimento total estimado dos tubos de cobre", action: "Verifique a distancia real entre evaporadora e condensadora.", confirmation: "Maioria dos fabricantes exige minimo de 2 a 3 metros." },
      { num: "02", title: "Medir Superaquecimento e ouvir ruido na evaporadora", action: "Avalie se ha barulho de fluxo intenso e SH baixo.", confirmation: "Linha curta derruba o SH e transmite ruido do compressor." },
      { num: "03", title: "Propor adequacao com espiral horizontal atras da condensadora", action: "Refazer linha respeitando comprimento minimo do manual (sem sifoes fechados que prendam oleo).", confirmation: "Elimina vibracao e protege o compressor." }
    ],
    decisionTree: [
      { condition: "SE linha < 2 metros com ruido e SH baixo", action: "Readequar tubulacao para minimo de 3 metros + vacuo e carga" }
    ],
    beforeReplacingWarning: "Nao tente resolver ruido de tubulacao curta trocando compressor ou evaporadora \u2014 o defeito e geometrico na instalacao.",
    safetyNote: "Recolha o fluido antes de abrir a linha para readequacao.",
    preventionSummary: "Preserva garantia de fabrica e vida util do compressor.",
    estimatedAvoidedCost: "R$ 1.100 a R$ 2.200",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-desinstalacao-reinst", "srv-carga-r32"]
  },
  {
    id: "D-082",
    blockId: "instalacao",
    title: "Microvazamento em flange mal feita ou sem torquimetro",
    subtitle: "Gas acaba a cada 2 a 6 meses; manchas de oleo nas porcas de latao",
    system: "Instalacao / Conexoes",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Flangeador excentrico", "Escareador", "Torquimetro", "Nitrogenio"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Flange feita sem escarear (rebarba) ou muito pequena/grande", probabilityPct: 50, level: "MUITO COMUM", detail: "Assento irregular nao veda sob alta pressao do R-410A/R-32." },
      { rank: 2, title: "Aperto excessivo trincando a porca ou o colarinho de cobre", probabilityPct: 30, level: "MUITO COMUM", detail: 'Aperto "no braco" esmaga a parede do cobre.' },
      { rank: 3, title: "Uso de fita veda-rosca ou cola inadequada na rosca da flange", probabilityPct: 20, level: "COMUM", detail: "A vedacao ocorre no cone metal-metal, nunca na rosca." }
    ],
    steps: [
      { num: "01", title: "Inspecionar porcas com oleo e aplicar espuma detectora", action: "Verifique todas as 4 conexoes (evaporadora + condensadora).", confirmation: "Bolhas ou oleo na porca confirmam ponto de fuga." },
      { num: "02", title: "Soltar porca e inspecionar cone da flange", action: "Procure trincas, riscos longitudinais ou borda assimetrica.", confirmation: "Flange defeituosa deve ser cortada e refeita." },
      { num: "03", title: "Refazer com cortador, escareador e flangeador excentrico", action: "Use gota de oleo POE/mineral compativel apenas na face do cone e aperte com torquimetro.", confirmation: "Vedacao perfeita de fabrica." },
      { num: "04", title: "Pressurizar com nitrogenio (350 PSI) antes do vacuo", action: "Confirmar estanqueidade por 30 min.", confirmation: "Zero queda garante durabilidade." }
    ],
    decisionTree: [
      { condition: "SE flange trincada ou deformada", action: "Cortar, escarear, refazer flange com torquimetro, vacuo e carga por balanca" }
    ],
    beforeReplacingWarning: "Jamais coloque fita veda-rosca (PTFE) na rosca da porca flangeada \u2014 ela nao veda gas e impede o assentamento correto do cone.",
    safetyNote: "Use chave fixa para segurar a valvula contra-torque ao apertar a porca.",
    preventionSummary: "Acaba com recargas anuais repetidas e preserva o oleo do compressor.",
    estimatedAvoidedCost: "R$ 600 a R$ 1.400",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-flange", "srv-carga-r32"]
  },
  {
    id: "D-083",
    blockId: "instalacao",
    title: "Sistema contaminado por falta de vacuo (purga com gas)",
    subtitle: "Pressao de alta elevada, rendimento fraco, capilar entupindo ou oleo acido",
    system: "Instalacao / Desidratacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Bomba de vacuo duplo estagio", "Vacuometro digital", "Balanca"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: 'Instalador fez "expurgo" soltando gas em vez de usar bomba de vacuo', probabilityPct: 60, level: "MUITO COMUM", detail: "Ar (nitrogenio/oxigenio) e umidade ficam presos no circuito." },
      { rank: 2, title: 'Vacuo feito "no relogio" por 10 min sem vacuometro', probabilityPct: 40, level: "MUITO COMUM", detail: "Nao atingiu <= 500 microns, deixando agua livre reagir com oleo POE." }
    ],
    steps: [
      { num: "01", title: "Checar sintomas de gases nao-condensaveis", action: "Observe ponteiro do manometro de alta oscilando e pressao acima do esperado para a temp ambiente.", confirmation: "Ar preso eleva a pressao de descarga e consumo eletrico." },
      { num: "02", title: "Recolher fluido contaminado (nao reutilizar em casos criticos)", action: "Esvazie o circuito para recolhedora.", confirmation: "Prepara para desidratacao real." },
      { num: "03", title: "Fazer vacuo profundo com vacuometro digital <= 500 microns", action: "Conecte vacuometro longe da bomba e aguarde estabilizar abaixo de 500 microns.", confirmation: "Teste de estanqueidade do vacuo (isolation test) por 10 min sem subir acima de 800 microns.", expectedRange: "<= 500 microns" },
      { num: "04", title: "Carregar fluido novo por balanca de precisao", action: "Aplique exatamente a massa da etiqueta + adicional de linha.", confirmation: "Restaura capacidade nominal de fabrica." }
    ],
    decisionTree: [
      { condition: "SE suspeita de ar/umidade no sistema", action: "Recolher fluido, executar vacuo <= 500 microns validado no vacuometro e recarregar fluido novo" }
    ],
    beforeReplacingWarning: "Em R-410A e R-32 com oleo sintetico POE, umidade vira acido corrosivo e entope EEV/capilar; o prejuizo aparece meses depois.",
    safetyNote: "Troque o oleo da bomba de vacuo regularmente para atingir 500 microns.",
    preventionSummary: "Salva o compressor e a valvula de expansao da contaminacao acida.",
    estimatedAvoidedCost: "R$ 1.400 a R$ 2.800",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-carga-r32"]
  },
  {
    id: "D-084",
    blockId: "instalacao",
    title: "Tubo de cobre dobrado / vincado na passagem ou curva",
    subtitle: "Queda abrupta de rendimento logo apos instalacao ou ponto gelado no meio da linha",
    system: "Instalacao / Tubulacao",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Manifold", "Termometro", "Curvador de tubos", "Ma\xE7arico"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Curva fechada feita na mao sem mola ou curvador na saida da evaporadora", probabilityPct: 70, level: "MUITO COMUM", detail: "Tubo de 3/8, 1/2 ou 5/8 amassa ao dobrar para dentro da caixa de passagem." },
      { rank: 2, title: "Tubo esmagado atras da condensadora contra a parede", probabilityPct: 30, level: "COMUM", detail: "Falta de espaco traseiro dobra o cobre." }
    ],
    steps: [
      { num: "01", title: "Inspecionar atras da evaporadora e atras da condensadora", action: "Abra o acabamento e apalpe o cobre sob o isolamento onde ha curvas fechadas.", confirmation: "Tubo achatado se sente ao tato ou cria condensacao/gelo antes e depois do vinco." },
      { num: "02", title: "Medir pressao de succao e Superaquecimento", action: "Se o vinco for na linha de liquido, SH dispara e pressao cai; se na succao, pressao sobe/desarma.", confirmation: "Confirma restricao mecanica." },
      { num: "03", title: "Substituir trecho amassado com brasagem e nitrogenio", action: "Recolha fluido, corte trecho vincado, solde com nitrogenio passante e refaca vacuo.", confirmation: "Restaura secao plena do tubo." }
    ],
    decisionTree: [
      { condition: "SE tubo vincado localizado", action: "Cortar trecho amassado, soldar novo trecho com curvador e nitrogenio, fazer vacuo e recarga" }
    ],
    beforeReplacingWarning: 'Tentar "desamassar" tubo de cobre com alicate costuma trincar o tubo e criar microvazamento dentro da parede; sempre corte e substitua o trecho.',
    safetyNote: "Use nitrogenio passante durante a solda para nao gerar carepa que trava a EEV.",
    preventionSummary: "Elimina restricao de fluxo e protege o compressor contra superaquecimento.",
    estimatedAvoidedCost: "R$ 850 a R$ 1.700",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-desinstalacao-reinst", "srv-carga-r32"]
  },
  {
    id: "D-085",
    blockId: "instalacao",
    title: "Diferenca de altura excessiva sem sifao de retorno de oleo",
    subtitle: "Condensadora muito acima da evaporadora perde rendimento e trava compressor por falta de oleo",
    system: "Instalacao / Desnivel",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Trena", "Manifold"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Desnivel vertical acima do limite do manual ou sem sifao a cada 3 metros", probabilityPct: 75, level: "MUITO COMUM", detail: "Oleo desce ou acumula na evaporadora embaixo e nao consegue subir de volta para o compressor." },
      { rank: 2, title: "Falta de carga adicional de refrigerante para linha longa", probabilityPct: 25, level: "COMUM", detail: "Tubulacao de 15+ metros sem complemento de fluido." }
    ],
    steps: [
      { num: "01", title: "Medir desnivel vertical e comprimento total da linha", action: "Compare com o limite maximo do manual do fabricante (ex: max 10m desnivel / 20m total).", confirmation: "Fora do limite do fabricante compromete retorno de oleo." },
      { num: "02", title: "Verificar se ha sifao na linha de succao quando condensadora esta acima", action: "Inspecione a subida vertical do tubo grosso.", confirmation: "Condensadora acima da evaporadora exige sifao na base e a cada 3m de subida." },
      { num: "03", title: "Calcular se foi feita carga adicional por metro excedente", action: "Multiplique metros acima do padrao (ex: 5m) por 15\u201320 g/m conforme manual.", confirmation: "Linha longa sem complemento trabalha em subcarga." }
    ],
    decisionTree: [
      { condition: "SE condensadora acima sem sifao", action: "Instalar sifoes na linha de succao + carga adicional conforme manual" },
      { condition: "SE desnivel excede limite absoluto do modelo", action: "Propor reposicionamento da condensadora" }
    ],
    beforeReplacingWarning: "Nao instale sifao invertido ou sifao quando a condensadora esta ABAIXO da evaporadora (nesse caso apenas cuide para o tubo nao cair direto sem curva de retencao).",
    safetyNote: "Trabalhe com ancoragem segura em fachadas ou telhados.",
    preventionSummary: "Garante lubrificacao continua do compressor em instalacoes verticais.",
    estimatedAvoidedCost: "R$ 1.500 a R$ 3.000",
    suggestedServices: ["srv-desinstalacao-reinst", "srv-carga-r32"]
  },
  {
    id: "D-086",
    blockId: "instalacao",
    title: "Bitola de tubo ou cabo de interligacao fora da especificacao",
    subtitle: "Instalador reaproveitou tubulacao antiga de outra capacidade ou cabo fino",
    system: "Instalacao / Infraestrutura",
    equipmentTypes: ["split-conv", "split-inverter", "cassete", "piso-teto"],
    tools: ["Paquimetro / Trena", "Multimetro"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Infraestrutura embutida de 9k usada em maquina de 18k/24k (ou vice-versa)", probabilityPct: 50, level: "MUITO COMUM", detail: "Redutor de diametro estrangula succao ou reduz velocidade do oleo." },
      { rank: 2, title: "Tubo de aluminio ou cobre de parede fina reutilizado de R-22 em R-410A/R-32", probabilityPct: 30, level: "COMUM", detail: "R-410A/R-32 operam a 1,6x mais pressao e exigem parede de 0,8 mm (limpeza previa obrigatoria)." },
      { rank: 3, title: "Cabo PP 1,0 mm2 usado em maquina de 18k/24k", probabilityPct: 20, level: "COMUM", detail: "Aquece e gera erro de subtensao." }
    ],
    steps: [
      { num: "01", title: "Conferir diametro dos tubos na infraestrutura vs registros da maquina", action: "Compare bitolas (1/4, 3/8, 1/2, 5/8) na etiqueta do equipamento.", confirmation: "Uso de adaptadores redutores reduz rendimento." },
      { num: "02", title: "Verificar se tubulacao antiga de R-22 foi lavada com R-141b", action: "Oleo mineral antigo contamina o oleo POE de maquinas R-410A/R-32.", confirmation: "Contaminacao gera borra e queima compressor." },
      { num: "03", title: "Conferir bitola eletrica dos cabos", action: "Verifique especificacao minima do manual (1,5 / 2,5 / 4,0 mm2).", confirmation: "Cabo fino causa queda de tensao." }
    ],
    decisionTree: [
      { condition: "SE bitola frigorifica incompativel ou tubo aluminio/parede fina", action: "Emitir laudo tecnico de infraestrutura inadequada e orcar substituicao" },
      { condition: "SE cabo eletrico subdimensionado", action: "Substituir cabo de alimentacao/interligacao", linkedCardId: "D-025" }
    ],
    beforeReplacingWarning: "Nunca ligue maquina R-32 ou R-410A em tubulacao usada de R-22 sem antes fazer limpeza quimica completa com agente de limpeza e nitrogenio.",
    safetyNote: "R-141b e agentes de limpeza devem ser totalmente expelidos com nitrogenio antes do vacuo.",
    preventionSummary: "Evita contaminacao cruzada de oleo e perda de garantia do equipamento novo.",
    estimatedAvoidedCost: "R$ 1.500 a R$ 3.200",
    suggestedServices: ["srv-desinstalacao-reinst", "srv-interligacao"]
  },
  {
    id: "D-087",
    blockId: "instalacao",
    title: "Evaporadora instalada sem espaco superior ou em cortineiro fechado",
    subtitle: "Ar gelado recicla no teto, maquina gela pouco e desarma compressor cedo",
    system: "Instalacao / Posicionamento",
    equipmentTypes: ["split-conv", "split-inverter"],
    tools: ["Trena", "Termometro"],
    diagramType: "airflow-noise",
    causes: [
      { rank: 1, title: "Distancia ate o teto menor que 15 cm bloqueando retorno superior", probabilityPct: 55, level: "MUITO COMUM", detail: "Evaporadora puxa ar por cima; colada no teto ela fica sufocada." },
      { rank: 2, title: "Instalada dentro de nicho/sanca ou acima de armario", probabilityPct: 45, level: "MUITO COMUM", detail: "O jato frio bate na madeira/gesso e volta direto para o sensor de retorno." }
    ],
    steps: [
      { num: "01", title: "Medir folga livre acima, a esquerda e a direita da evaporadora", action: "Me\xE7a com trena distancia para teto e paredes laterais.", confirmation: "Manual exige minimo de 15 cm livres no topo.", expectedRange: ">= 15 cm topo" },
      { num: "02", title: "Medir temperatura no retorno vs temperatura no centro do quarto", action: "Compare os dois pontos apos 15 min ligada.", confirmation: "Diferenca > 3 C confirma curto-circuito de ar frio no teto." }
    ],
    decisionTree: [
      { condition: "SE folga < 10 cm ou presa dentro de sanca", action: "Rebaixar evaporadora na parede ou abrir passagem no cortineiro" }
    ],
    beforeReplacingWarning: "Nao culpe a maquina ou o sensor NTC antes de medir a distancia ate o teto e observar se o vento bate em algum obstaculo proximo.",
    safetyNote: "Confira localizacao de canos e fios na parede antes de refurar suporte.",
    preventionSummary: "Restaura circulacao de ar e conforto termico real no ambiente.",
    estimatedAvoidedCost: "R$ 500 a R$ 1.100",
    relatedCalculator: "deltat",
    suggestedServices: ["srv-desinstalacao-reinst"]
  },
  {
    id: "D-088",
    blockId: "instalacao",
    title: "Vazamento na valvula de servico (Schrader ou tampa sem anel)",
    subtitle: "Flanges secas, porem pressao cai lentamente apos ultima manutencao",
    system: "Instalacao / Valvulas",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Saca-valvula Schrader", "Espuma / Detector", "Nitrogenio"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Nucleo da valvula Schrader torto ou com borracha ressecada", probabilityPct: 55, level: "MUITO COMUM", detail: "Acoplador do manifold empenou o pino ou deixou sujeira na sede." },
      { rank: 2, title: "Tampa de latao da valvula sem o-ring ou mal apertada", probabilityPct: 30, level: "COMUM", detail: "A tampa metalica e a vedacao secundaria obrigatoria." },
      { rank: 3, title: "Vazamento pelo eixo da haste Allen da valvula de servico", probabilityPct: 15, level: "MENOS COMUM", detail: "O-ring interno da haste ressecado; a tampa de cima nao foi apertada." }
    ],
    steps: [
      { num: "01", title: "Aplicar espuma no bico da Schrader e na tampa da haste Allen", action: "Retire as tampas e teste com espuma de sabao neutro.", confirmation: "Bolhas saindo pelo pino confirmam Schrader vazando." },
      { num: "02", title: "Substituir nucleo Schrader com saca-valvula sob pressao (ou apos recolher)", action: "Trocar por nucleo proprio para alta pressao (R-410A/R-32).", confirmation: "Elimina microfuga no bico de servico." },
      { num: "03", title: "Conferir anel de vedacao das tampas metalicas e reapertar", action: "Garanta todas as tampas rosqueadas firmemente com chave.", confirmation: "Segunda barreira de vedacao garantida." }
    ],
    decisionTree: [
      { condition: "SE Schrader vazando", action: "Substituir nucleo Schrader, testar estanqueidade e completar/refazer carga" },
      { condition: "SE vazamento pela haste Allen", action: "Apertar tampa metalica com anel ou substituir valvula de servico" }
    ],
    beforeReplacingWarning: "Sempre teste o pino Schrader com uma gota de espuma depois de desconectar a mangueira do manifold \u2014 muitos retornos acontecem por um pino preso.",
    safetyNote: "Use oculos de protecao ao usar saca-valvula sob pressao.",
    preventionSummary: "Resolve microvazamentos ocultos sem precisar cortar a tubulacao.",
    estimatedAvoidedCost: "R$ 500 a R$ 1.100",
    suggestedServices: ["srv-carga-r32", "srv-flange"]
  },
  {
    id: "D-089",
    blockId: "instalacao",
    title: "Condensadora enclausurada / recirculacao de ar quente",
    subtitle: "Unidade externa instalada em sacada fechada, poco de ventilacao ou com grade bloqueando descarga",
    system: "Instalacao / Ventilacao Externa",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split", "cassete", "piso-teto"],
    tools: ["Termometro", "Trena", "Manifold"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Parede, vidro ou veneziana fechada a menos de 60 cm da frente da condensadora", probabilityPct: 60, level: "MUITO COMUM", detail: "O ar quente expulso pela helice bate e retorna direto para a traseira da maquina." },
      { rank: 2, title: "Varias condensadoras soprando uma na outra em espaco confinado", probabilityPct: 25, level: "COMUM", detail: "Uma maquina aspira a exaustao da outra." },
      { rank: 3, title: "Capa protetora ou objetos encostados atras da serpentina", probabilityPct: 15, level: "MENOS COMUM", detail: "Bloqueio fisico da admissao." }
    ],
    steps: [
      { num: "01", title: "Medir distancia livre frontal, traseira e laterais da condensadora", action: "Confira padrao minimo (>= 15-20 cm atras, >= 60-100 cm na frente).", confirmation: "Falta de recuo impede rejeicao de calor." },
      { num: "02", title: "Medir temperatura do ar na traseira da condensadora em operacao", action: "Coloque termometro atras da serpentina apos 15 min ligada.", confirmation: "Se o ar de entrada estiver > 5 C acima da sombra externa, ha recirculacao." },
      { num: "03", title: "Avaliar instalacao de defletor de ar ou reposicionamento", action: "Se sacada fechada, abrir vidro durante uso ou direcionar exaustao para fora.", confirmation: "Reduz pressao de alta imediatamente." }
    ],
    decisionTree: [
      { condition: "SE recirculacao severa de ar quente", action: "Instalar duto/defletor de descarga ou reposicionar condensadora" }
    ],
    beforeReplacingWarning: "Condensadora dentro de varanda envidracada fechada nunca vai gelar direito e vai queimar placa/compressor por excesso de temperatura.",
    safetyNote: "Nao bloqueie rotas de fuga ou janelas de ventilacao.",
    preventionSummary: "Reduz consumo de energia e evita desarmes por alta pressao no verao.",
    estimatedAvoidedCost: "R$ 1.200 a R$ 2.500",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-desinstalacao-reinst"]
  },
  {
    id: "D-090",
    blockId: "instalacao",
    title: "Infiltracao de agua da chuva pelo furo da parede (passagem de tubos)",
    subtitle: "Parede interna molha apenas quando chove com vento na direcao da condensadora",
    system: "Instalacao / Acabamento",
    equipmentTypes: ["split-conv", "split-inverter", "multi-split"],
    tools: ["Espuma PU / Massa de calafetar / Silicone neutro"],
    diagramType: "installation-piping",
    causes: [
      { rank: 1, title: "Furo da serra-copo aberto sem vedacao externa e sem caimento para fora", probabilityPct: 75, level: "MUITO COMUM", detail: "Agua escorre pelos tubos de cobre para dentro da parede ate sair atras da evaporadora." },
      { rank: 2, title: "Falta de curva de gotejamento (pingadeira) antes de entrar na parede", probabilityPct: 25, level: "COMUM", detail: "Tubo entra inclinado para baixo em direcao ao interior." }
    ],
    steps: [
      { num: "01", title: "Confirmar se a mancha aparece apenas em dias de chuva (com ar desligado)", action: "Diferenciar agua de chuva de vazamento de dreno.", confirmation: "Se molha com ar desligado na chuva, e infiltracao externa." },
      { num: "02", title: "Inspecionar lado externo do furo de passagem", action: "Verifique se ha espuma expansiva exposta, rachaduras ou fita PVC solta.", confirmation: "Falta de vedacao externa permite entrada de agua." },
      { num: "03", title: "Vedar com silicone neutro / massa elastomerica e criar curva de pingadeira", action: "Faca curva para baixo antes da entrada na parede e vede toda a borda.", confirmation: "Impede agua de acompanhar os tubos." }
    ],
    decisionTree: [
      { condition: "SE infiltracao pelo furo da parede", action: "Vedar furo externamente e refazer acabamento com fita PVC anti-UV" }
    ],
    beforeReplacingWarning: "Espuma expansiva (PU) comum exposta ao sol esfarela em meses e absorve agua; sempre cubra com silicone neutro ou massa acrilica externa.",
    safetyNote: "Trabalhe com seguranca ao alcancar o lado externo da parede.",
    preventionSummary: "Evita mofo e danos na pintura sem mexer no circuito do ar-condicionado.",
    estimatedAvoidedCost: "R$ 450 a R$ 1.500",
    suggestedServices: ["srv-isolamento"]
  }
];

// src/data/cards/block10ComercialVrf.ts
var BLOCK_10_CARDS = [
  {
    id: "D-091",
    blockId: "comercial-vrf",
    title: "Cassete pingando pelo teto ou parando com erro de boia",
    subtitle: "Unidade Cassete 4 vias acusa falha de nivel de agua ou goteja pela moldura no forro",
    system: "Cassete / Drenagem Ativa",
    equipmentTypes: ["cassete"],
    tools: ["Multimetro", "Nivel", "Garrafa de agua"],
    diagramType: "cassete-pisoteto",
    causes: [
      { rank: 1, title: "Chave boia (sensor de nivel) travada por lodo na bandeja de isopor", probabilityPct: 50, level: "MUITO COMUM", detail: "Alga e poeira prendem o anel magnetico da boia no topo." },
      { rank: 2, title: "Bomba de dreno interna queimada, entupida ou mangueira de recalque solta", probabilityPct: 30, level: "MUITO COMUM", detail: "Bomba nao vence altura manometrica ou valvula de retencao trava." },
      { rank: 3, title: "Cassete desnivelado nos tirantes ou falta de isolamento na mangueira de subida", probabilityPct: 20, level: "COMUM", detail: "Agua condensa na subida ou acumula do lado oposto a bomba." }
    ],
    steps: [
      { num: "01", title: "Remover grelha central e cantoneiras de fixacao da moldura", action: "Acesse a caixa eletrica e o dreno inferior da bandeja.", confirmation: "Permite inspecao da boia e bomba sem tirar a maquina do teto." },
      { num: "02", title: "Testar continuidade da chave boia (Normalmente Fechada)", action: "Desconecte da placa e me\xE7a Ohms movendo o flutuador para cima e para baixo.", confirmation: "Deve dar 0 Ohm abaixada e OL levantada.", expectedRange: "NF em nivel baixo" },
      { num: "03", title: "Medir tensao na bomba de dreno e limpar rotor", action: "Acione o sistema e confirme 220V (ou DC) chegando na bomba.", confirmation: "Se chega tensao e nao gira, bomba travada ou queimada." },
      { num: "04", title: "Conferir altura da curva de recalque e nivelamento dos 4 tirantes", action: "Subida maxima padrao de fabrica costuma ser 70 a 85 cm antes de cair por gravidade.", confirmation: "Respeitar altura evita retorno de coluna d agua." }
    ],
    decisionTree: [
      { condition: "SE boia suja mas funcional", action: "Higienizar bandeja, boia e bomba do cassete" },
      { condition: "SE bomba queimada ou boia aberta", action: "Substituir bomba de dreno ou chave boia original" }
    ],
    beforeReplacingWarning: "Jamais fa\xE7a jumper no conector da boia do Cassete! Sem a boia, o proximo entupimento vai derrubar agua em cima do forro de gesso da loja ou escritorio.",
    safetyNote: "Use balde abaixo do tampao inferior da bandeja antes de drena-la.",
    preventionSummary: "Evita queda de forro de gesso e danos a equipamentos comerciais.",
    estimatedAvoidedCost: "R$ 1.500 a R$ 5.000",
    suggestedServices: ["srv-bomba-dreno", "srv-higienizacao"]
  },
  {
    id: "D-092",
    blockId: "comercial-vrf",
    title: "Cassete com fluxo de ar fraco ou 1 via sem gelar direito",
    subtitle: "Turbina centrifuga perde vazao ou uma das 4 saidas sopra pouco ar",
    system: "Cassete / Fluxo de Ar",
    equipmentTypes: ["cassete"],
    tools: ["Lanterna", "Termometro", "Multimetro"],
    diagramType: "cassete-pisoteto",
    causes: [
      { rank: 1, title: "Tela de retorno central ou serpentina circular muito suja", probabilityPct: 55, level: "MUITO COMUM", detail: "Em lojas e escritorios, a poeira fecha a tela e as pas da turbina centrifuga." },
      { rank: 2, title: "Motor de uma das aletas travado fechado ou desconfigurado", probabilityPct: 25, level: "COMUM", detail: "Aleta fechada bloqueia uma das 4 vias." },
      { rank: 3, title: "Motor da turbina fraco (capacitor/BLDC) ou altura de pe-direito excessiva", probabilityPct: 20, level: "COMUM", detail: "Cassete acima de 4m sem ajuste de velocidade de teto alto." }
    ],
    steps: [
      { num: "01", title: "Remover grelha e inspecionar serpentina circular e rotor centrifugo", action: "Verifique acumulo de poeira na face interna da serpentina.", confirmation: "Sujeira reduz drasticamente a vazao." },
      { num: "02", title: "Conferir abertura e motores das 4 aletas na moldura", action: "Veja se todas as 4 aletas abrem igualmente.", confirmation: "Motor travado fechado estrangula a via." },
      { num: "03", title: "Checar configuracao de pe-direito alto (High Ceiling) na placa/controle", action: "Para instalacoes > 3,2 m, habilitar modo teto alto se disponivel.", confirmation: "Aumenta RPM nominal do ventilador." }
    ],
    decisionTree: [
      { condition: "SE serpentina/turbina obstruida", action: "Higienizar Cassete com lona coletora propria" },
      { condition: "SE aleta travada", action: "Substituir motor de passo da moldura" }
    ],
    beforeReplacingWarning: "Cassete tem 4 lados na serpentina; limpar so por fora nao resolve \u2014 a sujeira fica presa no lado interno onde o rotor sopra.",
    safetyNote: "Trabalhe com andaime ou escada plataforma estavel ao desmontar moldura do Cassete.",
    preventionSummary: "Restaura distribuicao uniforme em 360 graus no ambiente comercial.",
    estimatedAvoidedCost: "R$ 700 a R$ 1.500",
    relatedCalculator: "deltat",
    suggestedServices: ["srv-higienizacao"]
  },
  {
    id: "D-093",
    blockId: "comercial-vrf",
    title: "Piso-Teto com ruido de arraste ou bandeja transbordando",
    subtitle: "Duas ou tres turbinas vibrando, raspando ou pingando na frente da unidade",
    system: "Piso-Teto / Mecanica",
    equipmentTypes: ["piso-teto"],
    tools: ["Nivel", "Chave Philips / Allen", "Lanterna"],
    diagramType: "cassete-pisoteto",
    causes: [
      { rank: 1, title: "Mancais centrais dos eixos das turbinas gastos ou desalinhados", probabilityPct: 45, level: "MUITO COMUM", detail: "Piso-Teto possui eixo longo com varias turbinas e mancais intermediarios." },
      { rank: 2, title: "Unidade instalada sem inclinacao leve para o lado do dreno", probabilityPct: 35, level: "MUITO COMUM", detail: "Bandeja longa exige caimento de 1% para a saida escolhida (esquerda ou direita)." },
      { rank: 3, title: "Dreno do lado nao utilizado sem tampao ou mal vedado", probabilityPct: 20, level: "COMUM", detail: "Tampao de borracha ressecado pinga no canto oposto." }
    ],
    steps: [
      { num: "01", title: "Checar nivelamento longitudinal e inclinacao para o dreno", action: "Use nivel de bolha na carenagem inferior.", confirmation: "Se pender para o lado sem dreno, agua transborda na ponta." },
      { num: "02", title: "Inspecionar todos os mancais e acoplamentos das turbinas", action: "Gire o eixo com a mao e veja se ha folga nos apoios centrais.", confirmation: "Mancal gasto faz o rotor bater na voluta." },
      { num: "03", title: "Verificar tampao de borracha da saida auxiliar de dreno", action: "Confira se nao ha gotejamento pelo tampao oposto.", confirmation: "Trocar ou vedar tampao ressecado." }
    ],
    decisionTree: [
      { condition: "SE mancais gastos ou turbinas desbalanceadas", action: "Substituir mancais e higienizar conjunto de turbinas" },
      { condition: "SE desnivelado contra o dreno", action: "Ajustar porcas das hastes roscadas dando caimento para o dreno" }
    ],
    beforeReplacingWarning: "Em Piso-Teto instalado no chao (vertical), o dreno e outro furo (inferior); confira no manual qual saida usar para cada posicao.",
    safetyNote: "Use dois tecnicos para manusear tampas ou abaixar Piso-Teto de 36k a 60k BTU.",
    preventionSummary: "Evita danos ao motor de eixo duplo e vazamentos em saloes comerciais.",
    estimatedAvoidedCost: "R$ 800 a R$ 1.800",
    suggestedServices: ["srv-mancal", "srv-dreno"]
  },
  {
    id: "D-094",
    blockId: "comercial-vrf",
    title: "Piso-Teto / Cassete Trifasico: erro de sequencia ou falta de fase",
    subtitle: "Condensadora trifasica 220V/380V nao arma, apita erro de fase ou compressor Scroll gira ao contrario",
    system: "Comercial / Trifasico",
    equipmentTypes: ["piso-teto", "cassete", "vrf"],
    tools: ["Multimetro", "Fasimeto (Sequencimetro)", "Alicate amperimetro"],
    diagramType: "electrical-power-chain",
    causes: [
      { rank: 1, title: "Sequencia de fases R-S-T invertida na entrada", probabilityPct: 50, level: "MUITO COMUM", detail: "Rele de sequencia de fase da placa bloqueia a partida (ou Scroll faz barulho agudo e nao bombeia)." },
      { rank: 2, title: "Falta de uma das 3 fases no quadro / disjuntor / contatora", probabilityPct: 35, level: "MUITO COMUM", detail: "Uma fase caiu no poste, fusivel ou contato queimado da contatora." },
      { rank: 3, title: "Desequilibrio de tensao entre fases > 3%", probabilityPct: 15, level: "COMUM", detail: "Sobrecarrega enrolamentos do compressor." }
    ],
    steps: [
      { num: "01", title: "Medir tensao entre todas as combinacoes: R-S, S-T, R-T", action: "Me\xE7a na entrada da condensadora (220V ou 380V trifasico).", confirmation: "Todas devem ser equilibradas (+/- 2%). Ausencia de uma fase bloqueia ou queima o compressor.", expectedRange: "Equilibradas +/- 2%" },
      { num: "02", title: "Checar sequencia R-S-T com fasimetro (ou LED da placa)", action: "Conecte fasimetro nos bornes R, S, T.", confirmation: "Sequencia invertida exige trocar apenas 2 fases entre si." },
      { num: "03", title: "Se Scroll partir e fizer ruido agudo sem cair pressao, desligar imediatamente", action: "Rotacao reversa aquece e destroi o Scroll rapidamente.", confirmation: "Inverter duas fases corrige a rotacao." },
      { num: "04", title: "Conferir saida da contatora trifasica nos 3 polos", action: "Me\xE7a T1-T2-T3 com contatora fechada.", confirmation: "Descarta contato queimado em apenas uma fase." }
    ],
    decisionTree: [
      { condition: "SE sequencia invertida (R-S-T)", action: "Desligar disjuntor e inverter duas fases na borneira de entrada" },
      { condition: "SE falta de fase apos contatora", action: "Substituir contatora trifasica", linkedCardId: "D-034" }
    ],
    beforeReplacingWarning: "JAMAIS fa\xE7a bypass no rele monitor de sequencia/falta de fase de fabrica. Ele existe para impedir que o compressor Scroll gire ao contrario ou rode em 2 fases.",
    safetyNote: "Trabalhe com EPI e disjuntor travado ao inverter fases de sistemas 380V.",
    preventionSummary: "Protege compressores trifasicos de alto custo contra queima imediata.",
    estimatedAvoidedCost: "R$ 3.500 a R$ 8.000",
    relatedCalculator: "trava30s",
    suggestedServices: ["srv-adequacao-eletrica", "srv-contatora"]
  },
  {
    id: "D-095",
    blockId: "comercial-vrf",
    title: "Multi Split: conflito de modo (Frio vs Quente) \u2014 Alerta Nao e Defeito",
    subtitle: "Uma evaporadora pisca LED ou entra em standby quando outra e ligada em modo diferente",
    system: "Multi Split / Logica",
    equipmentTypes: ["multi-split", "vrf"],
    tools: ["Inspecao dos controles remotos"],
    diagramType: "multisplit-vrf",
    causes: [
      { rank: 1, title: "Uma evaporadora em HEAT (Quente) e outra em COOL (Frio) na mesma condensadora", probabilityPct: 85, level: "MUITO COMUM", detail: "Sistemas Multi Split (2 a 5 evaporadoras) possuem apenas uma valvula de 4 vias na condensadora; nao aquecem e resfriam ao mesmo tempo." },
      { rank: 2, title: "Modo AUTO selecionado em uma das unidades", probabilityPct: 15, level: "COMUM", detail: "Unidade em AUTO decide aquecer enquanto outra pede frio." }
    ],
    steps: [
      { num: "01", title: "Conferir o modo selecionado em TODAS as evaporadoras da casa", action: "Verifique os controles de todos os comodos.", confirmation: "Se uma estiver em HEAT/AUTO e outra em COOL, ha conflito de modo." },
      { num: "02", title: "Colocar todas no mesmo modo (todas em COOL ou todas em HEAT)", action: "Ajuste os controles e aguarde 3 minutos.", confirmation: "Todas passam a gelar normalmente." }
    ],
    decisionTree: [
      { condition: "SE conflito de modos entre ambientes", action: 'Registrar "Nao e Defeito" e orientar usuarios a manterem todas no mesmo modo' }
    ],
    beforeReplacingWarning: "Conflito de modo em Multi Split e caracteristica fisica do sistema (1 circuito frigorifico externo) \u2014 nao troque placas nem sensores.",
    safetyNote: "Nenhuma intervencao eletrica necessaria.",
    preventionSummary: "Resolve o chamado em minutos sem desmontar equipamentos.",
    estimatedAvoidedCost: "R$ 600 a R$ 1.200",
    suggestedServices: ["srv-diag"]
  },
  {
    id: "D-096",
    blockId: "comercial-vrf",
    title: "Multi Split: cabos ou tubos trocados entre portas (A/B/C)",
    subtitle: "Liga evaporadora da sala e gela a do quarto (ou uma congela enquanto outra nao gela)",
    system: "Multi Split / Cruzamento",
    equipmentTypes: ["multi-split"],
    tools: ["Termometro", "Multimetro", "Etiquetas"],
    diagramType: "multisplit-vrf",
    causes: [
      { rank: 1, title: "Cruzamento de interligacao eletrica vs tubulacao frigorifica na condensadora", probabilityPct: 80, level: "MUITO COMUM", detail: "Tubo ligado na porta A e cabo eletrico ligado na porta B." },
      { rank: 2, title: "Uma das EEVs da condensadora nao abre ou esta invertida", probabilityPct: 20, level: "COMUM", detail: "Placa manda pulso na EEV A achando que e a evaporadora A." }
    ],
    steps: [
      { num: "01", title: "Ligar APENAS a Evaporadora A e desligar as demais", action: "Aguarde 5 minutos e toque nos pares de tubos A, B, C na condensadora.", confirmation: "O par de tubos que gelar deve corresponder a mesma letra do cabo eletrico energizado." },
      { num: "02", title: "Se gelar o tubo B com o cabo ligado no borne A, ha cruzamento", action: "Desligue o disjuntor e corrija a correspondencia dos cabos de interligacao nas borneiras A/B/C.", confirmation: "Nao precisa abrir o gas \u2014 basta corrigir os cabos nos bornes corretos." },
      { num: "03", title: "Repetir teste individual para cada evaporadora (B, C, D)", action: "Valide uma por uma.", confirmation: "Garante que todas abrem a EEV correta." }
    ],
    decisionTree: [
      { condition: "SE cruzamento eletrico entre portas A/B/C", action: "Reordenar cabos na borneira da condensadora correspondendo aos tubos" },
      { condition: "SE correspondencia correta e uma porta nao abre", action: "Testar bobina da EEV daquela porta especifica", linkedCardId: "D-078" }
    ],
    beforeReplacingWarning: "Quando tubo e cabo estao trocados no Multi Split, uma evaporadora fica recebendo gas liquido com a turbina desligada e congela inteira enquanto a outra ligada nao gela.",
    safetyNote: "Desligue o disjuntor geral antes de trocar fios entre bornes A/B/C.",
    preventionSummary: "Corrige erro grave de instalacao apenas reorganizando os bornes eletricos.",
    estimatedAvoidedCost: "R$ 900 a R$ 2.000",
    suggestedServices: ["srv-interligacao", "srv-diag"]
  },
  {
    id: "D-097",
    blockId: "comercial-vrf",
    title: "Multi Split: uma evaporadora nao gela (EEV ou carga para multiplos pontos)",
    subtitle: "Duas evaporadoras gelam bem e apenas uma fica em ventilacao natural ou congela",
    system: "Multi Split / Expansao",
    equipmentTypes: ["multi-split"],
    tools: ["Multimetro", "Manifold", "Termometro"],
    diagramType: "multisplit-vrf",
    causes: [
      { rank: 1, title: "Bobina da EEV daquela linha especifica aberta ou driver queimado", probabilityPct: 45, level: "MUITO COMUM", detail: "Cada circuito no Multi Split possui sua propria EEV na condensadora." },
      { rank: 2, title: "Sensor NTC de tubo daquela evaporadora alterado", probabilityPct: 30, level: "COMUM", detail: "Faz a placa fechar a EEV daquele ponto." },
      { rank: 3, title: "Falta de carga adicional para soma total das linhas", probabilityPct: 25, level: "COMUM", detail: "Quando todas ligam juntas, a linha mais longa fica sem fluido." }
    ],
    steps: [
      { num: "01", title: "Testar ligando APENAS a evaporadora que falha", action: "Desligue as outras e observe se ela gela sozinha.", confirmation: "Se gela sozinha mas falha com todas ligadas, indica falta de fluido (carga adicional)." },
      { num: "02", title: "Medir sensores NTC da evaporadora afetada", action: "Compare ambiente e tubo na Calculadora NTC.", confirmation: "Descarta fechamento por leitura falsa." },
      { num: "03", title: "Medir bobina da EEV correspondente na condensadora", action: "Desplugue e me\xE7a as 4 fases contra o comum.", confirmation: "Bobina aberta impede abertura da valvula." }
    ],
    decisionTree: [
      { condition: "SE falha apenas quando todas ligam juntas", action: "Verificar vazamento e recalcular carga total por balanca (soma de metros)" },
      { condition: "SE bobina da EEV da porta aberta", action: "Substituir bobina da EEV da porta afetada", linkedCardId: "D-078" }
    ],
    beforeReplacingWarning: "Em Multi Split, a carga de fabrica cobre apenas um comprimento padrao (ex: 20m ou 30m somados); linhas maiores exigem carga adicional por balanca.",
    safetyNote: "Identifique e etiquete cada chicote de EEV antes de desconectar.",
    preventionSummary: "Isola falha pontual de uma zona sem prejudicar o restante do sistema.",
    estimatedAvoidedCost: "R$ 800 a R$ 1.600",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-eev", "srv-carga-r32"]
  },
  {
    id: "D-098",
    blockId: "comercial-vrf",
    title: "Ar-Condicionado de Janela (ACJ): nao gela ou desarma termostato",
    subtitle: "Aparelho compacto liga ventilador, mas nao esfria ou corta o compressor rapido",
    system: "Janela (ACJ) / Eletromecanica",
    equipmentTypes: ["janela"],
    tools: ["Multimetro", "Capacimetro", "Manifold (com valvula perfuradora/Schrader)"],
    diagramType: "acj-window",
    causes: [
      { rank: 1, title: "Capacitor duplo (HERM + FAN) fraco ou estufado", probabilityPct: 40, level: "MUITO COMUM", detail: "Impede partida do compressor." },
      { rank: 2, title: "Condensadora traseira muito suja (tudo junto no mesmo chassi)", probabilityPct: 30, level: "MUITO COMUM", detail: "Poeira fecha a serpentina traseira e o compressor desarma no protetor termico." },
      { rank: 3, title: "Termostato mecanico (bulbo) ou seletor rotativo queimado", probabilityPct: 20, level: "COMUM", detail: "Contato do termostato nao fecha mais para o compressor." },
      { rank: 4, title: "Falta de fluido por furo na serpentina/bandeja oxidada", probabilityPct: 10, level: "MENOS COMUM", detail: "Corrosao na base molhada fura o tubo." }
    ],
    steps: [
      { num: "01", title: "Retirar chassi da caixa e inspecionar limpeza das duas serpentinas", action: "Observe sujeira na serpentina traseira e no ventilador duplo.", confirmation: "ACJ sujo perde troca termica rapidamente." },
      { num: "02", title: "Testar continuidade no termostato mecanico / placa", action: "Com seletor no frio maximo, me\xE7a passagem entre entrada e saida do termostato.", confirmation: "Sem continuidade no frio maximo confirma termostato aberto." },
      { num: "03", title: "Medir capacitor duplo (C-HERM e C-FAN)", action: "Descarregue e me\xE7a em uF.", confirmation: "Desvio > 5% exige troca." },
      { num: "04", title: "Medir bobinas C-R-S e corrente do compressor", action: "Confirme equilibrio ohmico e amperagem.", confirmation: "Corrosao de base pode causar fuga ou furo." }
    ],
    decisionTree: [
      { condition: "SE capacitor duplo alterado", action: "Trocar capacitor duplo e lavar serpentinas" },
      { condition: "SE termostato aberto no frio maximo", action: "Substituir termostato mecanico ou adaptar placa universal ACJ" }
    ],
    beforeReplacingWarning: 'ACJ trabalha com agua condensada jogada pela helice na serpentina traseira (sistema splash); nao fure a bandeja traseira para "secar" a agua, pois ela ajuda a resfriar o condensador.',
    safetyNote: "Retire o ACJ da tomada antes de puxar o chassi da caixa.",
    preventionSummary: "Manutencao simples e duravel em equipamentos compactos.",
    estimatedAvoidedCost: "R$ 400 a R$ 850",
    relatedCalculator: "capacitor",
    suggestedServices: ["srv-capacitor", "srv-higienizacao"]
  },
  {
    id: "D-099",
    blockId: "comercial-vrf",
    title: "Ar-Condicionado de Janela (ACJ): ruido excessivo ou vazando agua para dentro",
    subtitle: "Vibracao na janela, agua pingando dentro do quarto ou barulho de agua batendo",
    system: "Janela (ACJ) / Instalacao",
    equipmentTypes: ["janela"],
    tools: ["Nivel", "Lanterna"],
    diagramType: "acj-window",
    causes: [
      { rank: 1, title: "Chassi nivelado para dentro do quarto (sem caimento para tras)", probabilityPct: 50, level: "MUITO COMUM", detail: "ACJ deve ter leve inclinacao (1 a 2 cm) para o lado externo." },
      { rank: 2, title: "Dreno traseiro entupido ou divisoria de isopor interna quebrada", probabilityPct: 30, level: "COMUM", detail: "Sem a divisoria de isopor, ar quente e frio se misturam e agua passa para frente." },
      { rank: 3, title: "Helice raspando no anel ou coxins do compressor ressecados", probabilityPct: 20, level: "COMUM", detail: "Vibracao transferida para a caixa metalica/madeira." }
    ],
    steps: [
      { num: "01", title: "Medir caimento da caixa com nivel de bolha", action: "Confirme leve inclinacao para o lado externo.", confirmation: "Inclinacao para dentro derrama agua no quarto." },
      { num: "02", title: "Inspecionar canal de passagem da bandeja e isopor divisor", action: "Verifique se o canal frontal -> traseiro nao esta entupido por lodo.", confirmation: "Desobstruir canal e restaurar vedacao do isopor." },
      { num: "03", title: "Checar giro das duas helices (turbina e condensador)", action: "Gire com a mao procurando atrito no difusor.", confirmation: "Ajustar posicao ou substituir coxins." }
    ],
    decisionTree: [
      { condition: "SE inclinado para dentro ou canal entupido", action: "Calcar caixa com caimento externo e limpar bandeja" }
    ],
    beforeReplacingWarning: "Barulho leve de agua batendo na helice traseira do ACJ e o sistema normal de aspersao para melhorar a eficiencia energetica.",
    safetyNote: "Trave bem o chassi na caixa em andares altos.",
    preventionSummary: "Elimina infiltracao na janela e ruidos estruturais.",
    estimatedAvoidedCost: "R$ 300 a R$ 700",
    suggestedServices: ["srv-higienizacao", "srv-dreno"]
  },
  {
    id: "D-100",
    blockId: "comercial-vrf",
    title: "VRF / VRV: erro de comunicacao no barramento (F1-F2 / P-Q-E)",
    subtitle: "Varias evaporadoras piscando erro de comunicacao ou unidades nao reconhecidas na condensadora",
    system: "VRF / Rede de Controle",
    equipmentTypes: ["vrf"],
    tools: ["Multimetro", "Localizador de cabos / Chaves DIP"],
    diagramType: "multisplit-vrf",
    causes: [
      { rank: 1, title: "Cabo de comunicacao sem blindagem ou em topologia estrela em vez de Daisy-Chain", probabilityPct: 40, level: "MUITO COMUM", detail: "VRF exige ligacao em serie (ponto-a-ponto) com cabo par trancado blindado." },
      { rank: 2, title: "Enderecamento duplicado de evaporadoras ou falta de resistor terminal", probabilityPct: 30, level: "COMUM", detail: "Duas maquinas com o mesmo endereco geram colisao no barramento." },
      { rank: 3, title: "Uma evaporadora desligada da energia interrompendo ou derrubando o barramento", probabilityPct: 20, level: "COMUM", detail: "Em VRF, todas as evaporadoras devem permanecer energizadas." },
      { rank: 4, title: "Malha de blindagem aterrada nas duas pontas (loop de terra) ou nao aterrada", probabilityPct: 10, level: "MENOS COMUM", detail: "Gera ruido na comunicacao RS-485." }
    ],
    steps: [
      { num: "01", title: "Confirmar que TODAS as evaporadoras estao energizadas", action: "Verifique disjuntores de todas as internas.", confirmation: "Uma unidade desligada pode causar erro geral de contagem." },
      { num: "02", title: "Medir tensao DC no barramento P-Q / F1-F2", action: "Me\xE7a com multimetro em V DC.", confirmation: "Deve haver tensao padrao (ex: 16V DC ou 2,5\u20135V RS-485 conforme fabricante); 0V indica curto no barramento." },
      { num: "03", title: "Dividir a rede ao meio para isolar trecho em curto ou placa defeituosa", action: "Solte o barramento na metade das evaporadoras e veja se a primeira metade comunica.", confirmation: "Tecnica de busca binaria isola o ponto exato em minutos." },
      { num: "04", title: "Conferir enderecos (chaves rotativas/DIP) e resistor de terminacao", action: "Garanta enderecos unicos e topologia em cadeia.", confirmation: "Elimina colisao de pacotes." }
    ],
    decisionTree: [
      { condition: "SE curto ou queda de tensao em trecho especifico", action: "Isolar por divisao de rede ate achar cabo esmagado ou placa interna em curto" },
      { condition: "SE enderecos duplicados", action: "Reenderecar unidades e reiniciar auto-enderecamento na condensadora" }
    ],
    beforeReplacingWarning: "Em VRF nunca desligue o disjuntor de apenas uma evaporadora enquanto as outras operam; a EEV aberta ou falta de comunicacao derruba o sistema.",
    safetyNote: "Documente o enderecamento original antes de alterar chaves DIP.",
    preventionSummary: "Metodo estruturado para localizar falhas em redes VRF com dezenas de unidades.",
    estimatedAvoidedCost: "R$ 2.500 a R$ 6.000",
    suggestedServices: ["srv-diag", "srv-interligacao"]
  },
  {
    id: "D-101",
    blockId: "comercial-vrf",
    title: "VRF / VRV: perda de capacidade ou alarme de retorno de oleo",
    subtitle: "Sistema entra em modo de recuperacao de oleo frequente ou unidades distantes nao gelam",
    system: "VRF / Refrigeracao",
    equipmentTypes: ["vrf"],
    tools: ["Manifold", "Software de servico / Display 7-seg", "Termometro"],
    diagramType: "multisplit-vrf",
    causes: [
      { rank: 1, title: "Subcarga de refrigerante ou calculo errado da carga adicional na partida", probabilityPct: 45, level: "MUITO COMUM", detail: "VRF exige calculo exato por diametro e comprimento de cada trecho." },
      { rank: 2, title: "Derivadores (Refnets / Y-joints) instalados inclinados ou sem trecho reto", probabilityPct: 30, level: "COMUM", detail: "Refnet fora de nivel divide mal o liquido e o oleo entre ramais." },
      { rank: 3, title: "Sensor de nivel/temperatura de oleo ou solenoide de retorno de oleo travada", probabilityPct: 25, level: "COMUM", detail: "Separador de oleo nao retorna ao compressor." }
    ],
    steps: [
      { num: "01", title: "Ler parametros de superaquecimento, subresfriamento e pressao no display/software", action: "Consulte sensores T_evap, T_succao e pressao de alta/baixa na placa mestre.", confirmation: "Indica subcarga ou excesso antes de plugar manifold." },
      { num: "02", title: "Verificar temperatura na entrada e saida do separador de oleo e capilar de retorno", action: "Toque ou me\xE7a tubo de retorno de oleo durante ciclo de recuperacao.", confirmation: "Tubo frio durante ciclo de retorno indica solenoide/capilar obstruido." },
      { num: "03", title: "Conferir instalacao horizontal dos Refnets (nivelados)", action: "Inspecione derivadores no forro.", confirmation: "Refnet inclinado na vertical causa desequilibrio cronico." }
    ],
    decisionTree: [
      { condition: "SE carga insuficiente pelo calculo de linha", action: "Pesquisar vazamento, validar vacuo e ajustar massa por balanca" },
      { condition: "SE solenoide de retorno de oleo inoperante", action: "Testar bobina e substituir valvula de retorno de oleo" }
    ],
    beforeReplacingWarning: "Em VRF nunca adicione gas sem o software/display da unidade mestre indicando subresfriamento real e sem conferir o calculo completo de tubulacao.",
    safetyNote: "Trabalhe apenas com ferramentas compativeis com R-410A de alta pressao.",
    preventionSummary: "Protege compressores Inverter de alto valor em sistemas VRF.",
    estimatedAvoidedCost: "R$ 5.000 a R$ 15.000",
    relatedCalculator: "refrigerant",
    suggestedServices: ["srv-carga-r32", "srv-diag"]
  },
  {
    id: "D-102",
    blockId: "comercial-vrf",
    title: "VRF / VRV: EEV de evaporadora travada aberta (inundacao e congelamento)",
    subtitle: "Uma evaporadora especifica congela mesmo desligada no controle enquanto outras rodam",
    system: "VRF / Expansao",
    equipmentTypes: ["vrf"],
    tools: ["Multimetro", "Termometro de contato", "Software VRF"],
    diagramType: "multisplit-vrf",
    causes: [
      { rank: 1, title: "EEV da evaporadora presa mecanicamente aberta por carepa de brasagem", probabilityPct: 50, level: "MUITO COMUM", detail: "Passa fluido liquido continuamente mesmo com a unidade em standby." },
      { rank: 2, title: "Bobina da EEV desconectada ou queimada apos ultima posicao aberta", probabilityPct: 30, level: "COMUM", detail: "Quando falta pulso, a agulha fica parada onde estava." },
      { rank: 3, title: "Sensor de tubo liquido/gas da evaporadora alterado", probabilityPct: 20, level: "COMUM", detail: "Calcula superaquecimento errado e abre demais a valvula." }
    ],
    steps: [
      { num: "01", title: "Desligar a evaporadora afetada no controle (ou modo FAN) com outra ligada", action: "Observe se a serpentina continua gelando/congelando.", confirmation: "Se gelar desligada, a EEV nao esta vedando fechada." },
      { num: "02", title: "Testar resistencia das 4 bobinas da EEV da evaporadora", action: "Me\xE7a Ohms entre comum e fases.", confirmation: "Bobina aberta impede fechamento da valvula.", expectedRange: "40 a 50 Ohm iguais" },
      { num: "03", title: "Medir sensores NTC da entrada e saida da serpentina", action: "Compare resistencia na Calculadora NTC.", confirmation: "Sensor alterado engana o controle de SH da unidade." }
    ],
    decisionTree: [
      { condition: "SE bobina aberta", action: "Substituir bobina da EEV e reiniciar energia para homing" },
      { condition: "SE bobina boa e ainda passa fluido desligada", action: "Recolher/isolar ramal e substituir corpo da EEV com nitrogenio" }
    ],
    beforeReplacingWarning: "EEV travada aberta em uma unica evaporadora de VRF pode causar retorno de liquido para a condensadora e quebrar o compressor mestre.",
    safetyNote: "Isole as valvulas de servico ou recolha corretamente antes de abrir linha VRF.",
    preventionSummary: "Evita inundacao do carter do compressor em sistemas multi-zonas.",
    estimatedAvoidedCost: "R$ 3.000 a R$ 9.000",
    relatedCalculator: "ntc",
    suggestedServices: ["srv-eev", "srv-sensor"]
  }
];

// src/data/cards/index.ts
var ALL_CARDS = [
  ...BLOCK_01_CARDS,
  ...BLOCK_02_CARDS,
  ...BLOCK_03_CARDS,
  ...BLOCK_04_CARDS,
  ...BLOCK_05_CARDS,
  ...BLOCK_06_CARDS,
  ...BLOCK_07_CARDS,
  ...BLOCK_08_CARDS,
  ...BLOCK_09_CARDS,
  ...BLOCK_10_CARDS
];
var CARDS_BY_ID = Object.fromEntries(
  ALL_CARDS.map((card) => [card.id, card])
);

// src/data/errorCodes.ts
var ERROR_CODES = [
  // 1. Midea / Springer / Carrier (14)
  {
    id: "midea-e1",
    brand: "Midea / Springer / Carrier",
    code: "E1",
    ledPattern: { ledName: "RUN / TIMER", color: "green", blinks: 1, pauseMs: 2e3, onOffMs: 250 },
    title: "Falha de comunicacao interna <-> externa",
    description: "Evaporadora nao recebe resposta serial da condensadora no pino S.",
    benchAction: "Medir 220V entre L-N na condensadora e tensao DC pulsante entre S e N.",
    causes: ["Cabo PP partido ou invertido", "Placa externa sem fonte/barramento DC", "Optoacoplador da linha S queimado"],
    linkedCardId: "D-061"
  },
  {
    id: "midea-e2",
    brand: "Midea / Springer / Carrier",
    code: "E2",
    title: "Erro de cruzamento por zero (Zero-Cross) ou Sensor T1",
    description: "Em modelos antigos/Inverter indica falha de deteccao de 60 Hz na placa interna ou sensor ambiente T1.",
    benchAction: "Verificar se ha gerador/nobreak e inspecionar circuito Zero-Cross / sensor T1 (10k).",
    causes: ["Circuito Zero-Cross na placa interna", "Onda nao senoidal de inversor/gerador", "Sensor T1 desconectado"],
    linkedCardId: "D-067"
  },
  {
    id: "midea-e3",
    brand: "Midea / Springer / Carrier",
    code: "E3",
    title: "Velocidade do ventilador da evaporadora fora de controle",
    description: "Placa nao recebe sinal PG/FG ou rotacao abaixo do minimo.",
    benchAction: "Testar giro livre da turbina, capacitor do motor na placa e conector Hall.",
    causes: ["Capacitor do motor interno fraco", "Conector Hall solto/oxidado", "Motor ventilador danificado"],
    linkedCardId: "D-065"
  },
  {
    id: "midea-e4",
    brand: "Midea / Springer / Carrier",
    code: "E4",
    title: "Erro no sensor de temperatura ambiente interno (T1)",
    description: "Termistor T1 aberto ou em curto-circuito.",
    benchAction: "Desconectar T1 e medir em kOhm (padrao 10k a 25 C).",
    causes: ["Sensor T1 fora da curva / aberto", "Conector oxidado na placa interna"],
    linkedCardId: "D-062"
  },
  {
    id: "midea-e5",
    brand: "Midea / Springer / Carrier",
    code: "E5",
    title: "Erro no sensor de serpentina da evaporadora (T2)",
    description: "Termistor de tubo T2 aberto, em curto ou fora do pochete.",
    benchAction: "Medir sensor T2 (10k a 25 C) fora da placa.",
    causes: ["Sensor T2 com umidade no bulbo", "Fio partido"],
    linkedCardId: "D-062"
  },
  {
    id: "midea-ec",
    brand: "Midea / Springer / Carrier",
    code: "EC",
    altCodes: ["EL 0C"],
    title: "Deteccao de vazamento de fluido refrigerante",
    description: "Temperatura do tubo T2 nao cai proporcionalmente apos partida do compressor.",
    benchAction: "Conferir primeiro se o sensor T2 esta no pochete; depois medir pressao e Superaquecimento.",
    causes: ["Falta de fluido refrigerante (vazamento)", "Sensor T2 solto da serpentina", "EEV travada fechada"],
    linkedCardId: "D-066"
  },
  {
    id: "midea-f1",
    brand: "Midea / Springer / Carrier",
    code: "F1",
    title: "Erro no sensor ambiente externo (T4)",
    description: "Sensor de temperatura externa na condensadora aberto ou em curto.",
    benchAction: "Medir sensor T4 (10k) na placa condensadora.",
    causes: ["Sensor T4 rompido por sol/roedores", "Conector oxidado"],
    linkedCardId: "D-062"
  },
  {
    id: "midea-f2",
    brand: "Midea / Springer / Carrier",
    code: "F2",
    title: "Erro no sensor de serpentina da condensadora (T3)",
    description: "Sensor de tubo externo T3 fora da faixa ou desconectado.",
    benchAction: "Medir sensor T3 (10k) na placa externa.",
    causes: ["Sensor T3 com falha", "Mau contato na placa externa"],
    linkedCardId: "D-062"
  },
  {
    id: "midea-f3",
    brand: "Midea / Springer / Carrier",
    code: "F3",
    title: "Erro no sensor de descarga do compressor (T5 / TP)",
    description: "Sensor de alta temperatura na cabeca do compressor aberto ou em curto.",
    benchAction: "Medir sensor T5 (padrao 50k a 25 C \u2014 nunca substituir por 10k).",
    causes: ["Sensor 50k rompido por calor", "Fio derretido no tubo quente"],
    linkedCardId: "D-079"
  },
  {
    id: "midea-p0",
    brand: "Midea / Springer / Carrier",
    code: "P0",
    title: "Protecao do modulo IPM / Sobrecorrente Inverter",
    description: "Modulo de potencia detectou curto, sobrecorrente ou subtensao de gate.",
    benchAction: "Executar sequencia anti-queima: diodos IPM a frio, bobinas UVW do compressor e 15V.",
    causes: ["IPM em curto", "Compressor travado", "Ventilador externo parado aquecendo dissipador"],
    linkedCardId: "D-063"
  },
  {
    id: "midea-p1",
    brand: "Midea / Springer / Carrier",
    code: "P1",
    isNotADefect: true,
    title: "Protecao de sobretensao ou subtensao na rede eletrica",
    description: "Tensao AC ou barramento DC fora da janela segura de operacao.",
    benchAction: "Medir tensao AC na borneira em repouso e na partida. Se < 190V ou > 250V, NAO E DEFEITO da maquina.",
    causes: ["Queda de tensao na rede do cliente", "Fio fino / tomada frouxa", "Ponte/sensor de tensao na placa"],
    linkedCardId: "D-064"
  },
  {
    id: "midea-p2",
    brand: "Midea / Springer / Carrier",
    code: "P2",
    title: "Protecao de alta temperatura no topo/descarga do compressor",
    description: "Descarga ultrapassou limite termico de seguranca (> 115 C).",
    benchAction: "Medir temperatura real da descarga e comparar sensor 50k; checar limpeza e carga de gas.",
    causes: ["Falta de fluido refrigerante", "Condensadora suja/enclausurada", "Sensor de descarga alterado"],
    linkedCardId: "D-079"
  },
  {
    id: "midea-p4",
    brand: "Midea / Springer / Carrier",
    code: "P4",
    title: "Erro de acionamento do compressor Inverter (perda de sincronismo)",
    description: "Placa perdeu leitura da posicao do rotor durante partida ou aceleracao.",
    benchAction: "Testar IPM, bobinas UVW do compressor e capacitores do barramento DC.",
    causes: ["Compressor travado ou desmagnetizado", "IPM com fase aberta", "EEV fechada gerando pressao"],
    linkedCardId: "D-018"
  },
  {
    id: "midea-df",
    brand: "Midea / Springer / Carrier",
    code: "dF",
    isNotADefect: true,
    title: "Ciclo automatico de Degelo (Defrost) no modo Quente",
    description: "Equipamento pausa ventilacao interna para derreter gelo formado na condensadora.",
    benchAction: "Aguardar 5 a 12 minutos sem desligar o disjuntor. NAO E DEFEITO.",
    causes: ["Operacao normal em modo Aquecimento (HEAT)"],
    linkedCardId: "D-069"
  },
  // 2. LG (Dual Inverter / Inverter) (14)
  {
    id: "lg-ch01",
    brand: "LG",
    code: "CH01",
    ledPattern: { ledName: "LED Verde", color: "green", blinks: 1, pauseMs: 2500, onOffMs: 300 },
    title: "Sensor de temperatura ambiente interno (NTC 10k)",
    description: "Termistor de ar de retorno aberto ou em curto na evaporadora.",
    benchAction: "Desconectar e medir sensor 10k Tipo II na temperatura ambiente.",
    causes: ["Sensor ambiente danificado", "Conector solto na placa interna"],
    linkedCardId: "D-062"
  },
  {
    id: "lg-ch02",
    brand: "LG",
    code: "CH02",
    ledPattern: { ledName: "LED Verde", color: "green", blinks: 2, pauseMs: 2500, onOffMs: 300 },
    title: "Sensor de tubo da evaporadora (entrada/meio)",
    description: "Sensor de serpentina interna aberto ou em curto.",
    benchAction: "Medir sensor NTC de tubo (5k/10k conforme modelo) fora da placa.",
    causes: ["Umidade no bulbo do sensor", "Cabo partido"],
    linkedCardId: "D-062"
  },
  {
    id: "lg-ch05",
    brand: "LG",
    code: "CH05",
    altCodes: ["CC"],
    ledPattern: { ledName: "LED Verde", color: "green", blinks: 5, pauseMs: 2500, onOffMs: 300 },
    title: "Erro de comunicacao evaporadora <-> condensadora",
    description: "Ausencia de resposta no cabo de sinal entre unidade interna e externa.",
    benchAction: "Medir 220V L-N e pulso DC oscilante entre S e N na condensadora.",
    causes: ["Cabo PP invertido ou com emenda", "Placa externa sem barramento/fonte", "Optoacoplador queimado"],
    linkedCardId: "D-061"
  },
  {
    id: "lg-ch09",
    brand: "LG",
    code: "CH09",
    title: "Erro de motor ventilador interno (BLDC / Hall)",
    description: "Sem retorno de rotacao FG ou motor travado na evaporadora.",
    benchAction: "Testar giro livre da turbina e medir tensoes no conector 5 fios (310V / 15V / FG).",
    causes: ["Motor BLDC interno danificado", "Falta de 15V/310V na placa", "Turbina presa"],
    linkedCardId: "D-065"
  },
  {
    id: "lg-ch10",
    brand: "LG",
    code: "CH10",
    title: "Erro no motor ventilador da condensadora (BLDC)",
    description: "Ventilador externo nao gira ou sem retorno de velocidade.",
    benchAction: "Testar curto entre HV-GND e VCC-GND no motor BLDC antes de ligar placa.",
    causes: ["Motor BLDC externo queimado", "Helice travada", "Driver na placa externa"],
    linkedCardId: "D-076"
  },
  {
    id: "lg-ch21",
    brand: "LG",
    code: "CH21",
    title: "Falha de IPM / Sobrecorrente no barramento DC",
    description: "Corrente excessiva detectada no modulo de potencia do compressor.",
    benchAction: "Testar diodos IPM a frio, bobinas UVW do compressor e pasta termica.",
    causes: ["IPM em curto", "Compressor travado", "Condensadora superaquecida"],
    linkedCardId: "D-063"
  },
  {
    id: "lg-ch22",
    brand: "LG",
    code: "CH22",
    title: "Sobrecorrente de entrada AC (CT)",
    description: "Corrente total da condensadora excedeu limite seguro.",
    benchAction: "Medir corrente com alicate amperimetro, pressao de alta e subtensao na rede.",
    causes: ["Subtensao na rede eletrica", "Excesso de gas / condensadora suja", "Compressor pesado"],
    linkedCardId: "D-011"
  },
  {
    id: "lg-ch23",
    brand: "LG",
    code: "CH23",
    title: "Tensao baixa ou alta no barramento DC Link",
    description: "Barramento DC fora da faixa (~200V a 410V CC).",
    benchAction: "Medir AC de entrada e DC no barramento P-N; checar PTC, reator e capacitores.",
    causes: ["Rede eletrica fraca", "PTC/rele pre-carga aberto", "Capacitores DC secos"],
    linkedCardId: "D-070"
  },
  {
    id: "lg-ch25",
    brand: "LG",
    code: "CH25",
    isNotADefect: true,
    title: "Tensao de alimentacao AC anormal (Baixa ou Alta)",
    description: "Protecao eletrica acionada porque a rede do imovel saiu da faixa nominal.",
    benchAction: "Medir tensao AC na borneira. Comprovando oscilacao da rede, emitir laudo NAO E DEFEITO.",
    causes: ["Subtensao/sobretensao da concessionaria", "Fio fino ou mau contato em tomada/disjuntor"],
    linkedCardId: "D-064"
  },
  {
    id: "lg-ch26",
    brand: "LG",
    code: "CH26",
    title: "Erro de posicionamento / partida do compressor DC",
    description: "Compressor nao iniciou giro sincronizado na partida.",
    benchAction: "Testar bobinas UVW e diodos IPM; descartar travamento mecanico.",
    causes: ["Compressor travado", "IPM com fase aberta", "Pressao desigualada"],
    linkedCardId: "D-018"
  },
  {
    id: "lg-ch32",
    brand: "LG",
    code: "CH32",
    title: "Alta temperatura na descarga do compressor",
    description: "Sensor de descarga atingiu temperatura critica.",
    benchAction: "Medir temperatura real da descarga e testar sensor 50k/200k + carga de fluido.",
    causes: ["Falta de fluido refrigerante", "Condensadora obstruida", "Sensor de descarga alterado"],
    linkedCardId: "D-079"
  },
  {
    id: "lg-ch38",
    brand: "LG",
    code: "CH38",
    title: "Baixa quantidade de fluido refrigerante (vazamento)",
    description: "Diferenca de temperatura insuficiente entre ambiente e evaporadora.",
    benchAction: "Conferir sensor de tubo e medir SH/pressao no manifold.",
    causes: ["Vazamento de gas em flange/valvula", "Valvula de servico semi-aberta"],
    linkedCardId: "D-066"
  },
  {
    id: "lg-ch44",
    brand: "LG",
    code: "CH44",
    title: "Erro no sensor de temperatura de ar externo",
    description: "Termistor de ar da condensadora aberto ou em curto.",
    benchAction: "Medir sensor NTC externo desconectado da placa.",
    causes: ["Sensor externo rompido", "Conector oxidado"],
    linkedCardId: "D-062"
  },
  {
    id: "lg-ch67",
    brand: "LG",
    code: "CH67",
    title: "Ventilador externo travado (modelos BLDC)",
    description: "Rotacao do motor externo nao detectada apos comando.",
    benchAction: "Checar curto no motor BLDC e obstrucao na helice.",
    causes: ["Helice presa", "Motor BLDC em curto", "Placa externa sem saida"],
    linkedCardId: "D-076"
  },
  // 3. Samsung (Inverter / WindFree) (13)
  {
    id: "sam-e101",
    brand: "Samsung",
    code: "E101",
    altCodes: ["E1 01"],
    title: "Erro de comunicacao unidade interna <-> externa",
    description: "Evaporadora nao recebeu resposta da condensadora em 1 minuto.",
    benchAction: "Testar cabo F1/F2 (ou S/N), alimentacao da condensadora e LEDs da placa externa.",
    causes: ["Cabo de comunicacao invertido/rompido", "Placa externa sem fonte", "Falha de optoacoplador"],
    linkedCardId: "D-061"
  },
  {
    id: "sam-e121",
    brand: "Samsung",
    code: "E121",
    title: "Erro no sensor de temperatura ambiente interno",
    description: "Termistor de retorno aberto ou em curto.",
    benchAction: "Medir sensor 10k Tipo II desconectado.",
    causes: ["Sensor ambiente defeituoso", "Mau contato no chicote"],
    linkedCardId: "D-062"
  },
  {
    id: "sam-e122",
    brand: "Samsung",
    code: "E122",
    title: "Erro no sensor de entrada da serpentina interna (Eva-In)",
    description: "Sensor de tubo da evaporadora fora de faixa.",
    benchAction: "Medir sensor 10k de tubo na evaporadora.",
    causes: ["Sensor de serpentina alterado/aberto", "Umidade no bulbo"],
    linkedCardId: "D-062"
  },
  {
    id: "sam-e123",
    brand: "Samsung",
    code: "E123",
    title: "Erro no sensor de saida da serpentina interna (Eva-Out)",
    description: "Segundo sensor de tubo da evaporadora aberto ou em curto.",
    benchAction: "Medir ambos os sensores da serpentina interna.",
    causes: ["Sensor Eva-Out rompido", "Conector solto"],
    linkedCardId: "D-062"
  },
  {
    id: "sam-e154",
    brand: "Samsung",
    code: "E154",
    title: "Erro no motor ventilador da evaporadora",
    description: "Velocidade da turbina interna nao corresponde ao comando.",
    benchAction: "Verificar turbina livre, sensor Hall e tensoes no motor.",
    causes: ["Motor interno travado/queimado", "Conector Hall solto", "Driver na placa"],
    linkedCardId: "D-065"
  },
  {
    id: "sam-e163",
    brand: "Samsung",
    code: "E163",
    title: "Erro de configuracao / EEPROM (Option Code)",
    description: "Codigo de opcao do modelo nao gravado ou corrompido na evaporadora.",
    benchAction: "Verificar se placa foi trocada e reprogramar Option Code via controle remoto.",
    causes: ["Placa nova sem Option Code", "EEPROM corrompida por pico de luz"],
    linkedCardId: "D-068"
  },
  {
    id: "sam-e202",
    brand: "Samsung",
    code: "E202",
    title: "Timeout de comunicacao na placa condensadora",
    description: "Placa externa nao recebe pacotes da evaporadora.",
    benchAction: "Verificar polaridade e continuidade de F1-F2 / comunicacao.",
    causes: ["Cabo partido/invertido", "Circuito serial da placa interna"],
    linkedCardId: "D-061"
  },
  {
    id: "sam-e221",
    brand: "Samsung",
    code: "E221",
    title: "Erro no sensor de temperatura externa",
    description: "Termistor de ar externo aberto ou em curto.",
    benchAction: "Medir sensor NTC externo na condensadora.",
    causes: ["Sensor externo danificado", "Fio partido"],
    linkedCardId: "D-062"
  },
  {
    id: "sam-e422",
    brand: "Samsung",
    code: "E422",
    title: "Bloqueio de fluxo / Valvula EEV fechada ou falta de gas",
    description: "Fluxo de refrigerante interrompido na operacao.",
    benchAction: "Conferir registros abertos, bobina da EEV (40-50 Ohm) e pressao no manifold.",
    causes: ["Valvula de servico fechada", "EEV travada/bobina aberta", "Falta total de gas"],
    linkedCardId: "D-078"
  },
  {
    id: "sam-e458",
    brand: "Samsung",
    code: "E458",
    title: "Erro no motor ventilador da condensadora",
    description: "Ventilador externo travado ou sem feedback.",
    benchAction: "Testar motor BLDC externo a frio antes de substituir placa.",
    causes: ["Motor externo em curto", "Helice presa", "Driver da placa"],
    linkedCardId: "D-076"
  },
  {
    id: "sam-e461",
    brand: "Samsung",
    code: "E461",
    title: "Falha de partida do compressor Inverter",
    description: "Compressor nao arrancou apos tentativas.",
    benchAction: "Testar diodos IPM, bobinas UVW do compressor e barramento DC.",
    causes: ["Compressor travado", "IPM defeituoso", "Falta de fase no chicote UVW"],
    linkedCardId: "D-018"
  },
  {
    id: "sam-e464",
    brand: "Samsung",
    code: "E464",
    title: "Sobrecorrente do modulo IPM (Overcurrent)",
    description: "Pico de corrente instantanea no modulo de potencia.",
    benchAction: "Testar IPM e compressor a frio; checar condensadora suja e ventilador.",
    causes: ["IPM em curto", "Compressor em curto", "Excesso de carga/pressao"],
    linkedCardId: "D-063"
  },
  {
    id: "sam-cf",
    brand: "Samsung",
    code: "CF / Filtro",
    isNotADefect: true,
    title: "Aviso de Limpeza de Filtro (Filter Clean)",
    description: "Lembrete por horas de uso para lavar as telas da evaporadora.",
    benchAction: "Limpar filtros e pressionar Reset Filter no controle. NAO E DEFEITO.",
    causes: ["Contador de horas de operacao atingido"],
    linkedCardId: "D-009"
  },
  // 4. Daikin (12)
  {
    id: "dai-u4",
    brand: "Daikin",
    code: "U4",
    title: "Falha de transmissao entre unidade interna e externa",
    description: "Perda de comunicacao no fio 3 (sinal) entre evaporadora e condensadora.",
    benchAction: "Checar alimentacao da condensadora, ligacao 1-2-3 e pulso DC entre 2 e 3.",
    causes: ["Cabo 1-2-3 invertido ou com emenda", "Placa externa sem alimentacao", "Circuito serial queimado"],
    linkedCardId: "D-061"
  },
  {
    id: "dai-u2",
    brand: "Daikin",
    code: "U2",
    isNotADefect: true,
    title: "Subtensao ou subtensao no barramento DC / Queda de rede",
    description: "Tensao fora da faixa segura detectada na condensadora.",
    benchAction: "Medir tensao AC na entrada. Se a rede estiver instavel, NAO E DEFEITO da maquina.",
    causes: ["Queda de tensao da rede eletrica", "Capacitores DC ou PTC na placa"],
    linkedCardId: "D-064"
  },
  {
    id: "dai-u0",
    brand: "Daikin",
    code: "U0",
    title: "Falta de fluido refrigerante ou obstrucao de expansao",
    description: "Superaquecimento elevado por falta de gas.",
    benchAction: "Medir pressao, Superaquecimento e testar estanqueidade com nitrogenio.",
    causes: ["Vazamento em flange/solda", "EEV obstruida", "Sensor de tubo alterado"],
    linkedCardId: "D-004"
  },
  {
    id: "dai-a5",
    brand: "Daikin",
    code: "A5",
    title: "Protecao anti-congelamento (Frio) ou alta pressao (Quente)",
    description: "Serpentina interna abaixo de 0 C no Frio ou superaquecida no Quente.",
    benchAction: "Checar filtros e turbina sujos antes de suspeitar de gas ou sensor.",
    causes: ["Filtros/turbina sujos", "Ventilador lento", "Falta de gas"],
    linkedCardId: "D-039"
  },
  {
    id: "dai-a6",
    brand: "Daikin",
    code: "A6",
    title: "Erro no motor ventilador interno (sobrecarga/travamento)",
    description: "Motor da evaporadora nao atingiu rotacao esperada.",
    benchAction: "Testar turbina livre e medir motor BLDC / conector na placa interna.",
    causes: ["Turbina presa", "Motor interno queimado", "Falta de 310V/15V na placa"],
    linkedCardId: "D-065"
  },
  {
    id: "dai-c4",
    brand: "Daikin",
    code: "C4",
    title: "Erro no termistor do trocador de calor interno (R2T)",
    description: "Sensor de tubo da evaporadora aberto ou em curto.",
    benchAction: "Medir sensor NTC 20k (padrao Daikin tubo) a 25 C.",
    causes: ["Sensor 20k defeituoso", "Conector oxidado"],
    linkedCardId: "D-062"
  },
  {
    id: "dai-c9",
    brand: "Daikin",
    code: "C9",
    title: "Erro no termistor de ar de retorno (R1T)",
    description: "Sensor de temperatura ambiente interno com defeito.",
    benchAction: "Medir sensor NTC 20k de ambiente interno.",
    causes: ["Sensor R1T aberto/curto"],
    linkedCardId: "D-062"
  },
  {
    id: "dai-e7",
    brand: "Daikin",
    code: "E7",
    title: "Erro no motor ventilador da unidade externa",
    description: "Ventilador da condensadora travado ou sem sinal.",
    benchAction: "Testar giro livre da helice e curto no motor BLDC externo.",
    causes: ["Motor BLDC externo queimado", "Helice obstruida", "Falha de driver na placa"],
    linkedCardId: "D-076"
  },
  {
    id: "dai-f3",
    brand: "Daikin",
    code: "F3",
    title: "Alta temperatura na descarga do compressor",
    description: "Temperatura de descarga excedeu limite de seguranca.",
    benchAction: "Medir temperatura real da descarga, sensor 50k e carga de gas.",
    causes: ["Subcarga de refrigerante", "Condensadora obstruida", "Sensor descarga alterado"],
    linkedCardId: "D-079"
  },
  {
    id: "dai-h6",
    brand: "Daikin",
    code: "H6",
    title: "Travamento ou sobrecarga do compressor / sensor de posicao",
    description: "Compressor nao manteve sincronismo na partida.",
    benchAction: "Testar IPM, bobinas UVW e travamento mecanico.",
    causes: ["Compressor travado", "IPM defeituoso", "Falta de fase no chicote"],
    linkedCardId: "D-018"
  },
  {
    id: "dai-l4",
    brand: "Daikin",
    code: "L4",
    title: "Alta temperatura no dissipador do inversor (IPM)",
    description: "Modulo de potencia superaquecido.",
    benchAction: "Lavar condensadora, checar ventilador externo e renovar pasta termica do IPM.",
    causes: ["Condensadora suja/enclausurada", "Ventilador externo lento", "Pasta termica seca"],
    linkedCardId: "D-063"
  },
  {
    id: "dai-l5",
    brand: "Daikin",
    code: "L5",
    title: "Sobrecorrente instantanea de saida (IPM / Compressor)",
    description: "Curto-circuito ou sobrecarga severa nas fases U-V-W.",
    benchAction: "Desligar e testar IPM a frio e isolacao do compressor.",
    causes: ["Compressor em curto para carcaca", "IPM em curto"],
    linkedCardId: "D-071"
  },
  // 5. Fujitsu (11)
  {
    id: "fuj-11",
    brand: "Fujitsu",
    code: "11 / Serial",
    ledPattern: { ledName: "OPERATION (Verde) / TIMER (Laranja)", color: "amber", blinks: 1, pauseMs: 2e3, onOffMs: 500 },
    title: "Erro de comunicacao serial (1 piscada Op / 1 Timer)",
    description: "Unidade interna e externa sem sincronismo no cabo 3.",
    benchAction: "Conferir ligacao 1-2-3, tensao na condensadora e pulso serial.",
    causes: ["Cabo 1-2-3 partido/invertido", "Placa externa morta", "Circuito serial"],
    linkedCardId: "D-061"
  },
  {
    id: "fuj-21",
    brand: "Fujitsu",
    code: "21 / 2x Timer",
    ledPattern: { ledName: "TIMER (Laranja)", color: "amber", blinks: 2, pauseMs: 2e3, onOffMs: 400 },
    title: "Erro no sensor de temperatura ambiente interno",
    description: "Termistor de ar de retorno aberto ou em curto.",
    benchAction: "Medir sensor 10k Tipo II na placa interna.",
    causes: ["Sensor ambiente danificado", "Conector solto"],
    linkedCardId: "D-062"
  },
  {
    id: "fuj-22",
    brand: "Fujitsu",
    code: "22 / 3x Timer",
    ledPattern: { ledName: "TIMER (Laranja)", color: "amber", blinks: 3, pauseMs: 2e3, onOffMs: 400 },
    title: "Erro no sensor de tubo da evaporadora",
    description: "Sensor da serpentina interna fora da curva ou aberto.",
    benchAction: "Medir sensor de tubo (tipico 50k ou 10k conforme serie Fujitsu) fora da placa.",
    causes: ["Sensor de serpentina oxidado/aberto"],
    linkedCardId: "D-062"
  },
  {
    id: "fuj-32",
    brand: "Fujitsu",
    code: "32 / 6x Op",
    ledPattern: { ledName: "OPERATION (Verde)", color: "green", blinks: 6, pauseMs: 2e3, onOffMs: 300 },
    title: "Erro no motor ventilador da unidade interna",
    description: "Motor interno sem retorno de rotacao ou travado.",
    benchAction: "Testar turbina, conector Hall e tensoes no motor.",
    causes: ["Motor interno defeituoso", "Turbina presa", "Placa interna"],
    linkedCardId: "D-065"
  },
  {
    id: "fuj-51",
    brand: "Fujitsu",
    code: "51 / 5x Op",
    ledPattern: { ledName: "OPERATION (Verde)", color: "green", blinks: 5, pauseMs: 2e3, onOffMs: 300 },
    title: "Erro de IPM / Sobrecorrente na placa externa",
    description: "Modulo Inverter atuou por curto ou sobrecorrente.",
    benchAction: "Executar teste de diodos IPM e bobinas UVW do compressor.",
    causes: ["IPM em curto", "Compressor travado"],
    linkedCardId: "D-063"
  },
  {
    id: "fuj-62",
    brand: "Fujitsu",
    code: "62 / 4x Timer",
    ledPattern: { ledName: "TIMER (Laranja)", color: "amber", blinks: 4, pauseMs: 2e3, onOffMs: 400 },
    title: "Erro no sensor de serpentina externa ou descarga",
    description: "Termistor da condensadora aberto/em curto.",
    benchAction: "Medir sensores externos desconectados da placa.",
    causes: ["Sensor externo rompido"],
    linkedCardId: "D-062"
  },
  {
    id: "fuj-65",
    brand: "Fujitsu",
    code: "65 / 7x Op",
    ledPattern: { ledName: "OPERATION (Verde)", color: "green", blinks: 7, pauseMs: 2e3, onOffMs: 300 },
    title: "Erro no motor ventilador da condensadora",
    description: "Ventilador externo nao atingiu RPM ou travou.",
    benchAction: "Testar motor BLDC externo a frio e verificar helice.",
    causes: ["Motor BLDC externo queimado", "Helice presa"],
    linkedCardId: "D-076"
  },
  {
    id: "fuj-71",
    brand: "Fujitsu",
    code: "71 / Alta Descarga",
    title: "Protecao de alta temperatura na descarga",
    description: "Descarga do compressor acima do limite.",
    benchAction: "Verificar vazamento de gas, EEV e limpeza da condensadora.",
    causes: ["Falta de fluido", "Sensor descarga alterado", "Condensadora suja"],
    linkedCardId: "D-079"
  },
  {
    id: "fuj-84",
    brand: "Fujitsu",
    code: "84 / Sobrecorrente",
    title: "Sobrecorrente no compressor ou PFC",
    description: "Corrente AC ou DC excedeu limite nominal.",
    benchAction: "Medir tensao AC, corrente e testar IGBT do PFC.",
    causes: ["Subtensao na rede", "Excesso de gas", "Falha no PFC"],
    linkedCardId: "D-073"
  },
  {
    id: "fuj-94",
    brand: "Fujitsu",
    code: "94 / Trip",
    title: "Desarme de protecao do compressor",
    description: "Perda de sincronismo ou protecao termica.",
    benchAction: "Testar compressor UVW, IPM e pressao do sistema.",
    causes: ["Compressor travado", "IPM defeituoso"],
    linkedCardId: "D-018"
  },
  {
    id: "fuj-degelo",
    brand: "Fujitsu",
    code: "Op Piscando Lento",
    isNotADefect: true,
    ledPattern: { ledName: "OPERATION (Verde)", color: "green", blinks: 1, pauseMs: 3e3, onOffMs: 1e3 },
    title: "Modo Degelo / Pre-aquecimento (Heat)",
    description: "LED pisca lentamente (1s aceso / 2-3s apagado) durante pre-aquecimento ou degelo.",
    benchAction: "Aguardar 5-10 min no modo Quente. NAO E DEFEITO.",
    causes: ["Ciclo normal no modo aquecimento"],
    linkedCardId: "D-069"
  },
  // 6. Gree (12)
  {
    id: "gree-e1",
    brand: "Gree",
    code: "E1",
    ledPattern: { ledName: "RUN", color: "green", blinks: 1, pauseMs: 3e3, onOffMs: 300 },
    title: "Protecao de alta pressao do compressor",
    description: "Pressostato de alta ou protecao atuou por condensacao excessiva.",
    benchAction: "Lavar condensadora, checar ventilador externo e descartar sobrecarga de gas.",
    causes: ["Condensadora suja/enclausurada", "Ventilador externo lento", "Excesso de fluido"],
    linkedCardId: "D-002"
  },
  {
    id: "gree-e2",
    brand: "Gree",
    code: "E2",
    ledPattern: { ledName: "RUN", color: "green", blinks: 2, pauseMs: 3e3, onOffMs: 300 },
    title: "Protecao anti-congelamento da evaporadora",
    description: "Sensor de tubo interno leu temperatura abaixo de zero continuo.",
    benchAction: "Limpar filtros e turbina; se limpos, medir SH e sensor de tubo.",
    causes: ["Filtros/turbina sujos", "Falta de fluido refrigerante", "Sensor de tubo alterado"],
    linkedCardId: "D-039"
  },
  {
    id: "gree-e3",
    brand: "Gree",
    code: "E3",
    ledPattern: { ledName: "RUN", color: "green", blinks: 3, pauseMs: 3e3, onOffMs: 300 },
    title: "Protecao de baixa pressao / falta de fluido",
    description: "Pressao de succao caiu abaixo do limite minimo.",
    benchAction: "Verificar vazamentos com nitrogenio e testar pressostato/sensor.",
    causes: ["Vazamento de fluido refrigerante", "Valvula fechada", "Restricao na linha"],
    linkedCardId: "D-004"
  },
  {
    id: "gree-e4",
    brand: "Gree",
    code: "E4",
    ledPattern: { ledName: "RUN", color: "green", blinks: 4, pauseMs: 3e3, onOffMs: 300 },
    title: "Protecao de alta temperatura na descarga do compressor",
    description: "Descarga atingiu limite critico.",
    benchAction: "Medir temperatura real da descarga, sensor 50k e carga de gas.",
    causes: ["Falta de gas", "Condensadora obstruida", "Sensor descarga alterado"],
    linkedCardId: "D-079"
  },
  {
    id: "gree-e5",
    brand: "Gree",
    code: "E5",
    ledPattern: { ledName: "RUN", color: "green", blinks: 5, pauseMs: 3e3, onOffMs: 300 },
    title: "Protecao de sobrecorrente / baixa tensao AC",
    description: "Corrente acima do limite ou rede abaixo do minimo.",
    benchAction: "Medir tensao AC na partida e corrente; testar IPM e compressor.",
    causes: ["Subtensao na rede eletrica", "Condensadora suja", "IPM/compressor"],
    linkedCardId: "D-064"
  },
  {
    id: "gree-e6",
    brand: "Gree",
    code: "E6",
    ledPattern: { ledName: "RUN", color: "green", blinks: 6, pauseMs: 3e3, onOffMs: 300 },
    title: "Falha de comunicacao interna <-> externa",
    description: "Sem troca de dados entre evaporadora e condensadora.",
    benchAction: "Medir cabo PP, 220V externo e pulso S-N.",
    causes: ["Cabo de comunicacao invertido/rompido", "Placa externa morta", "Optoacoplador"],
    linkedCardId: "D-061"
  },
  {
    id: "gree-e8",
    brand: "Gree",
    code: "E8",
    title: "Protecao de sobrecarga / alta temperatura",
    description: "Serpentina interna (Quente) ou externa (Frio) superaquecida.",
    benchAction: "Limpar filtros e serpentinas e confirmar rotacao dos ventiladores.",
    causes: ["Filtros/serpentina sujos", "Ventilador lento"],
    linkedCardId: "D-002"
  },
  {
    id: "gree-f1",
    brand: "Gree",
    code: "F1",
    title: "Erro no sensor de temperatura ambiente interno",
    description: "Termistor de ar interno (15k/10k) aberto ou em curto.",
    benchAction: "Medir resistencia do sensor ambiente fora da placa.",
    causes: ["Sensor ambiente danificado", "Conector solto"],
    linkedCardId: "D-062"
  },
  {
    id: "gree-f2",
    brand: "Gree",
    code: "F2",
    title: "Erro no sensor de tubo da evaporadora",
    description: "Termistor de serpentina interna (20k/10k) com defeito.",
    benchAction: "Medir sensor de tubo desconectado da placa.",
    causes: ["Sensor de tubo aberto/curto"],
    linkedCardId: "D-062"
  },
  {
    id: "gree-f3",
    brand: "Gree",
    code: "F3",
    title: "Erro no sensor de temperatura ambiente externa",
    description: "Sensor externo de ar da condensadora com falha.",
    benchAction: "Medir sensor externo na placa da condensadora.",
    causes: ["Sensor externo rompido"],
    linkedCardId: "D-062"
  },
  {
    id: "gree-h3",
    brand: "Gree",
    code: "H3",
    title: "Protecao de sobrecarga do compressor",
    description: "Protetor termico do compressor abriu.",
    benchAction: "Verificar condensadora suja, falta de gas, capacitor ou compressor pesado.",
    causes: ["Superaquecimento do compressor", "Falta de fluido", "Capacitor fraco"],
    linkedCardId: "D-033"
  },
  {
    id: "gree-h1",
    brand: "Gree",
    code: "H1",
    isNotADefect: true,
    title: "Ciclo automatico de Degelo (Defrost)",
    description: "Maquina entrou em degelo normal durante modo Aquecimento.",
    benchAction: "Aguardar 5-12 minutos. NAO E DEFEITO.",
    causes: ["Degelo automatico de inverno"],
    linkedCardId: "D-069"
  },
  // 7. Elgin (11)
  {
    id: "elg-e1",
    brand: "Elgin",
    code: "E1",
    title: "Erro no sensor ambiente ou comunicacao (conforme linha Eco/Conv)",
    description: "Na linha Convencional indica sensor ambiente; em alguns Inverters indica comunicacao.",
    benchAction: "Conferir se a maquina e Convencional (medir sensor 10k) ou Inverter (medir cabo S/N).",
    causes: ["Sensor ambiente 10k", "Comunicacao S/N em Inverter"],
    linkedCardId: "D-062"
  },
  {
    id: "elg-e2",
    brand: "Elgin",
    code: "E2",
    title: "Erro no sensor de serpentina interna (tubo)",
    description: "Sensor NTC de tubo aberto ou em curto.",
    benchAction: "Medir sensor de tubo (5k ou 10k conforme modelo) desconectado.",
    causes: ["Sensor de tubo danificado", "Conector oxidado"],
    linkedCardId: "D-062"
  },
  {
    id: "elg-e4",
    brand: "Elgin",
    code: "E4",
    title: "Erro de feedback do motor ventilador interno / EEPROM",
    description: "Sem retorno de rotacao da turbina ou erro de memoria.",
    benchAction: "Testar capacitor do motor interno, conector Hall e giro livre.",
    causes: ["Capacitor do motor interno fraco", "Sensor Hall/motor", "EEPROM"],
    linkedCardId: "D-065"
  },
  {
    id: "elg-e5",
    brand: "Elgin",
    code: "E5",
    title: "Erro de comunicacao interna <-> externa (Eco Inverter)",
    description: "Falha na linha de sinal entre evaporadora e condensadora.",
    benchAction: "Medir 220V externo e pulso DC entre S e N.",
    causes: ["Cabo partido/invertido", "Placa externa apagada", "Optoacoplador"],
    linkedCardId: "D-061"
  },
  {
    id: "elg-e6",
    brand: "Elgin",
    code: "E6",
    title: "Defeito no motor ventilador da evaporadora",
    description: "Motor interno nao gira ou nao informa RPM.",
    benchAction: "Testar capacitor na placa e conector Hall/motor.",
    causes: ["Motor interno queimado", "Capacitor fraco", "Turbina travada"],
    linkedCardId: "D-065"
  },
  {
    id: "elg-f0",
    brand: "Elgin",
    code: "F0",
    title: "Erro de Zero-Cross ou falta de refrigerante (conforme serie)",
    description: "Falha de leitura 60Hz na placa interna ou protecao de baixa carga.",
    benchAction: "Verificar onda senoidal da rede / circuito Zero-Cross e pressao do gas.",
    causes: ["Circuito Zero-Cross", "Falta de fluido refrigerante"],
    linkedCardId: "D-067"
  },
  {
    id: "elg-p0",
    brand: "Elgin",
    code: "P0",
    title: "Protecao do modulo IPM / Sobrecorrente",
    description: "Modulo Inverter bloqueado por sobrecorrente.",
    benchAction: "Testar IPM a frio e bobinas UVW do compressor.",
    causes: ["IPM em curto", "Compressor travado", "Condensadora suja"],
    linkedCardId: "D-063"
  },
  {
    id: "elg-p1",
    brand: "Elgin",
    code: "P1",
    isNotADefect: true,
    title: "Protecao de subtensao ou sobretensao na rede",
    description: "Tensao fora dos limites seguros.",
    benchAction: "Medir tensao AC na borneira sob carga. Se fora de 198-242V, NAO E DEFEITO.",
    causes: ["Oscilacao da rede eletrica", "Mau contato em tomada/disjuntor"],
    linkedCardId: "D-064"
  },
  {
    id: "elg-p4",
    brand: "Elgin",
    code: "P4",
    title: "Erro de partida do compressor Inverter",
    description: "Perda de sincronismo ou sobrecorrente de partida.",
    benchAction: "Testar IPM, bobinas UVW e capacitores DC.",
    causes: ["Compressor travado", "IPM defeituoso"],
    linkedCardId: "D-018"
  },
  {
    id: "elg-ec",
    brand: "Elgin",
    code: "EC",
    title: "Vazamento ou falta de fluido refrigerante",
    description: "Evaporadora nao resfria apos partida.",
    benchAction: "Checar sensor de tubo e medir pressao/SH.",
    causes: ["Vazamento de gas", "Sensor de tubo solto"],
    linkedCardId: "D-066"
  },
  {
    id: "elg-df",
    brand: "Elgin",
    code: "dF",
    isNotADefect: true,
    title: "Ciclo de Degelo (Defrost) no modo Aquecimento",
    description: "Degelo normal da unidade externa.",
    benchAction: "Aguardar conclusao automatica em ate 12 minutos. NAO E DEFEITO.",
    causes: ["Operacao normal no modo Quente"],
    linkedCardId: "D-069"
  },
  // 8. Consul (11)
  {
    id: "con-e1",
    brand: "Consul",
    code: "E1",
    title: "Falha no sensor de temperatura ambiente",
    description: "Sensor NTC interno aberto ou em curto.",
    benchAction: "Medir sensor 10k/5k fora da placa.",
    causes: ["Sensor ambiente defeituoso", "Conector solto"],
    linkedCardId: "D-062"
  },
  {
    id: "con-e2",
    brand: "Consul",
    code: "E2",
    title: "Falha no sensor de serpentina (evaporadora)",
    description: "Termistor de tubo interno fora de faixa.",
    benchAction: "Medir sensor de tubo na Calculadora NTC.",
    causes: ["Sensor de tubo com umidade/aberto"],
    linkedCardId: "D-062"
  },
  {
    id: "con-e3",
    brand: "Consul",
    code: "E3",
    title: "Falha no sensor externo ou serpentina externa",
    description: "Termistor da condensadora aberto/em curto.",
    benchAction: "Medir sensores externos na condensadora.",
    causes: ["Sensor externo partido"],
    linkedCardId: "D-062"
  },
  {
    id: "con-e4",
    brand: "Consul",
    code: "E4",
    title: "Erro no motor ventilador interno (PG/Hall)",
    description: "Placa nao detecta giro da turbina.",
    benchAction: "Testar capacitor na placa e conector de retorno Hall.",
    causes: ["Capacitor fraco", "Motor interno/Hall defeituoso"],
    linkedCardId: "D-065"
  },
  {
    id: "con-e5",
    brand: "Consul",
    code: "E5 / E6",
    title: "Erro de comunicacao entre unidades (Inverter)",
    description: "Perda de sinal entre evaporadora e condensadora.",
    benchAction: "Checar cabo de interligacao, 220V externo e sinal S/N.",
    causes: ["Cabo invertido/partido", "Placa externa apagada"],
    linkedCardId: "D-061"
  },
  {
    id: "con-e7",
    brand: "Consul",
    code: "E7",
    title: "Erro de Zero-Cross na placa interna",
    description: "Sem referencia de cruzamento por zero da rede AC.",
    benchAction: "Testar circuito Zero-Cross na placa evaporadora.",
    causes: ["Optoacoplador/resistor Zero-Cross", "Gerador onda modificada"],
    linkedCardId: "D-067"
  },
  {
    id: "con-p1",
    brand: "Consul",
    code: "P1",
    isNotADefect: true,
    title: "Protecao de tensao de entrada (Sub/Sobretensao)",
    description: "Rede eletrica fora dos limites de seguranca.",
    benchAction: "Medir tensao AC sob carga. Se instavel na casa, NAO E DEFEITO.",
    causes: ["Rede eletrica instavel"],
    linkedCardId: "D-064"
  },
  {
    id: "con-p4",
    brand: "Consul",
    code: "P4",
    title: "Protecao de IPM / Sobrecorrente Inverter",
    description: "Desarme de potencia do compressor.",
    benchAction: "Testar diodos IPM, compressor UVW e ventilacao externa.",
    causes: ["IPM em curto", "Compressor travado", "Condensadora suja"],
    linkedCardId: "D-063"
  },
  {
    id: "con-f0",
    brand: "Consul",
    code: "F0 / EC",
    title: "Falta de fluido refrigerante",
    description: "Sistema sem troca termica na evaporadora.",
    benchAction: "Medir pressao e Superaquecimento; pesquisar vazamento.",
    causes: ["Vazamento de gas", "Sensor de tubo solto"],
    linkedCardId: "D-066"
  },
  {
    id: "con-led",
    brand: "Consul",
    code: "LED Timer Pisca 3x",
    ledPattern: { ledName: "TIMER", color: "amber", blinks: 3, pauseMs: 2500, onOffMs: 350 },
    title: "Protecao termica ou sensor em modelos sem display numerico",
    description: "Piscadas ritmadas indicam falha de sensor ou protecao.",
    benchAction: "Testar sensores NTC e comunicacao S/N.",
    causes: ["Sensor NTC alterado", "Comunicacao"],
    linkedCardId: "D-062"
  },
  {
    id: "con-cl",
    brand: "Consul",
    code: "CL / Limpar",
    isNotADefect: true,
    title: "Aviso de Limpeza de Filtro / Auto-Limpeza",
    description: "Contador de uso ou ciclo de secagem de serpentina.",
    benchAction: "Lavar filtros e resetar no controle. NAO E DEFEITO.",
    causes: ["Lembrete de manutencao preventiva"],
    linkedCardId: "D-009"
  },
  // 9. Electrolux (10)
  {
    id: "elx-e1",
    brand: "Electrolux",
    code: "E1",
    title: "Erro de comunicacao ou sensor ambiente (conforme modelo)",
    description: "Em Inverter Ecoturbo/Color Adapt indica comunicacao; em Convencional indica sensor ambiente.",
    benchAction: "Verificar se e Inverter (medir S/N) ou Convencional (medir NTC 10k).",
    causes: ["Cabo S/N partido", "Sensor NTC ambiente"],
    linkedCardId: "D-061"
  },
  {
    id: "elx-e2",
    brand: "Electrolux",
    code: "E2",
    title: "Erro no sensor de serpentina interna",
    description: "Sensor de tubo aberto ou em curto.",
    benchAction: "Medir NTC de tubo fora da placa.",
    causes: ["Sensor de tubo danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "elx-e3",
    brand: "Electrolux",
    code: "E3",
    title: "Erro no sensor ambiente ou motor interno (conforme serie)",
    description: "Falha de leitura de temperatura ou feedback de rotacao.",
    benchAction: "Checar sensores NTC e capacitor/Hall do ventilador interno.",
    causes: ["Sensor NTC", "Ventilador interno"],
    linkedCardId: "D-065"
  },
  {
    id: "elx-e4",
    brand: "Electrolux",
    code: "E4",
    title: "Protecao anti-congelamento ou erro EEPROM",
    description: "Serpentina congelada ou falha de memoria.",
    benchAction: "Limpar filtros/turbina e checar carga de gas.",
    causes: ["Sujeira/baixo fluxo", "Falta de gas", "EEPROM"],
    linkedCardId: "D-039"
  },
  {
    id: "elx-e5",
    brand: "Electrolux",
    code: "E5",
    title: "Erro de comunicacao / sobrecorrente externa",
    description: "Sem resposta da condensadora ou desarme de corrente.",
    benchAction: "Medir cabo S/N e corrente na condensadora.",
    causes: ["Cabo de comunicacao", "Subtensao/sobrecorrente"],
    linkedCardId: "D-061"
  },
  {
    id: "elx-e6",
    brand: "Electrolux",
    code: "E6",
    title: "Falha no motor ventilador interno ou comunicacao",
    description: "Turbina interna parada ou erro serial.",
    benchAction: "Testar turbina, capacitor e sinais da placa.",
    causes: ["Motor interno", "Comunicacao"],
    linkedCardId: "D-065"
  },
  {
    id: "elx-f1",
    brand: "Electrolux",
    code: "F1",
    title: "Sensor de temperatura ambiente interno (NTC)",
    description: "Sensor aberto ou em curto.",
    benchAction: "Medir sensor ambiente fora da placa.",
    causes: ["Sensor NTC danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "elx-f2",
    brand: "Electrolux",
    code: "F2",
    title: "Sensor de tubo da evaporadora (NTC)",
    description: "Sensor de serpentina aberto ou em curto.",
    benchAction: "Medir sensor NTC de tubo.",
    causes: ["Sensor de tubo danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "elx-p0",
    brand: "Electrolux",
    code: "P0 / P4",
    title: "Protecao de IPM / Inversor",
    description: "Falha no modulo de potencia ou compressor.",
    benchAction: "Executar sequencia anti-queima Inverter (IPM + UVW + DC).",
    causes: ["IPM em curto", "Compressor travado"],
    linkedCardId: "D-063"
  },
  {
    id: "elx-df",
    brand: "Electrolux",
    code: "dF",
    isNotADefect: true,
    title: "Ciclo automatico de Degelo (Defrost)",
    description: "Operacao normal no modo Aquecimento.",
    benchAction: "Aguardar conclusao do ciclo sem desligar. NAO E DEFEITO.",
    causes: ["Degelo normal no calor"],
    linkedCardId: "D-069"
  },
  // 10. TCL (10)
  {
    id: "tcl-e0",
    brand: "TCL",
    code: "E0",
    title: "Erro de comunicacao interna <-> externa",
    description: "Sem comunicacao serial na linha TAC Inverter.",
    benchAction: "Checar 220V externo, ligacao dos bornes e pulso S/N.",
    causes: ["Cabo partido/invertido", "Placa externa apagada"],
    linkedCardId: "D-061"
  },
  {
    id: "tcl-e1",
    brand: "TCL",
    code: "E1",
    title: "Erro no sensor de temperatura ambiente interno",
    description: "Termistor de ar interno aberto ou em curto.",
    benchAction: "Medir sensor 10k Tipo III fora da placa.",
    causes: ["Sensor ambiente defeituoso"],
    linkedCardId: "D-062"
  },
  {
    id: "tcl-e2",
    brand: "TCL",
    code: "E2",
    title: "Erro no sensor de serpentina da evaporadora",
    description: "Sensor de tubo interno aberto ou em curto.",
    benchAction: "Medir sensor de tubo fora da placa.",
    causes: ["Sensor de tubo danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "tcl-e3",
    brand: "TCL",
    code: "E3",
    title: "Erro no sensor de serpentina da condensadora",
    description: "Termistor externo fora da faixa.",
    benchAction: "Medir sensor externo na condensadora.",
    causes: ["Sensor externo rompido"],
    linkedCardId: "D-062"
  },
  {
    id: "tcl-e4",
    brand: "TCL",
    code: "E4",
    title: "Protecao de alta temperatura ou erro de sistema",
    description: "Descarga/serpentina acima do limite.",
    benchAction: "Checar limpeza externa e carga de gas.",
    causes: ["Condensadora suja", "Falta de fluido"],
    linkedCardId: "D-002"
  },
  {
    id: "tcl-e5",
    brand: "TCL",
    code: "E5",
    title: "Erro de feedback do motor ventilador interno",
    description: "Turbina sem sinal PG/FG.",
    benchAction: "Testar motor interno, capacitor e conector Hall.",
    causes: ["Motor interno/Hall", "Capacitor na placa"],
    linkedCardId: "D-065"
  },
  {
    id: "tcl-ec",
    brand: "TCL",
    code: "EC",
    title: "Falta de fluido refrigerante / erro de troca termica",
    description: "Evaporadora nao resfria apos partida.",
    benchAction: "Medir pressao, SH e checar sensor de tubo.",
    causes: ["Vazamento de gas", "Sensor solto"],
    linkedCardId: "D-066"
  },
  {
    id: "tcl-p0",
    brand: "TCL",
    code: "P0 / P4",
    title: "Erro de IPM / Inversor",
    description: "Protecao de corrente ou modulo de potencia.",
    benchAction: "Testar IPM a frio e bobinas UVW do compressor.",
    causes: ["IPM em curto", "Compressor travado"],
    linkedCardId: "D-063"
  },
  {
    id: "tcl-p1",
    brand: "TCL",
    code: "P1",
    isNotADefect: true,
    title: "Protecao de tensao AC (Sub/Sobretensao)",
    description: "Tensao fora da faixa nominal.",
    benchAction: "Medir rede eletrica na borneira. Se instavel, NAO E DEFEITO.",
    causes: ["Rede eletrica fora da faixa"],
    linkedCardId: "D-064"
  },
  {
    id: "tcl-cl",
    brand: "TCL",
    code: "CL",
    isNotADefect: true,
    title: "Ciclo de Auto-Limpeza / Limpeza de Filtro",
    description: "Indicacao de rotina de limpeza ou autolimpeza.",
    benchAction: "Lavar filtro / aguardar fim do ciclo. NAO E DEFEITO.",
    causes: ["Funcao normal de manutencao"],
    linkedCardId: "D-009"
  },
  // 11. Agratto (10)
  {
    id: "agr-e1",
    brand: "Agratto",
    code: "E1",
    title: "Erro no sensor ambiente ou comunicacao (Inverter)",
    description: "Convencional: sensor ambiente; Inverter: comunicacao interna/externa.",
    benchAction: "Verificar tecnologia e medir sensor 10k ou linha S/N.",
    causes: ["Sensor ambiente 10k", "Cabo S/N"],
    linkedCardId: "D-062"
  },
  {
    id: "agr-e2",
    brand: "Agratto",
    code: "E2",
    title: "Erro no sensor de serpentina interna",
    description: "Sensor de tubo aberto ou em curto.",
    benchAction: "Medir sensor de tubo fora da placa.",
    causes: ["Sensor de tubo danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "agr-e3",
    brand: "Agratto",
    code: "E3",
    title: "Erro de sensor externo ou baixa pressao",
    description: "Sensor da condensadora ou falta de gas.",
    benchAction: "Medir sensores externos e pressao.",
    causes: ["Sensor externo", "Falta de fluido"],
    linkedCardId: "D-062"
  },
  {
    id: "agr-e4",
    brand: "Agratto",
    code: "E4",
    title: "Falha no motor ventilador interno (PG)",
    description: "Sem retorno de rotacao da turbina.",
    benchAction: "Testar capacitor do motor e conector Hall.",
    causes: ["Capacitor fraco", "Motor/Hall"],
    linkedCardId: "D-065"
  },
  {
    id: "agr-e5",
    brand: "Agratto",
    code: "E5",
    title: "Erro de comunicacao ou Zero-Cross",
    description: "Perda de comunicacao entre placas ou sincronismo AC.",
    benchAction: "Testar cabo PP, tensao na condensadora e sinal S/N.",
    causes: ["Cabo PP", "Placa externa", "Zero-Cross"],
    linkedCardId: "D-061"
  },
  {
    id: "agr-e6",
    brand: "Agratto",
    code: "E6",
    title: "Falha no ventilador interno ou comunicacao",
    description: "Motor da evaporadora ou serial.",
    benchAction: "Medir motor interno e cabo de interligacao.",
    causes: ["Motor interno", "Comunicacao"],
    linkedCardId: "D-065"
  },
  {
    id: "agr-f1",
    brand: "Agratto",
    code: "F1 / F2",
    title: "Erro nos sensores NTC (ambiente / tubo)",
    description: "Termistor fora da faixa.",
    benchAction: "Medir sensores NTC na Calculadora NTC.",
    causes: ["Sensor NTC alterado/aberto"],
    linkedCardId: "D-062"
  },
  {
    id: "agr-p0",
    brand: "Agratto",
    code: "P0 / P4",
    title: "Protecao IPM / Sobrecorrente",
    description: "Modulo Inverter bloqueado.",
    benchAction: "Testar IPM, UVW do compressor e limpeza externa.",
    causes: ["IPM em curto", "Compressor travado"],
    linkedCardId: "D-063"
  },
  {
    id: "agr-p1",
    brand: "Agratto",
    code: "P1",
    isNotADefect: true,
    title: "Protecao de subtensao / sobretensao",
    description: "Rede eletrica fora dos limites.",
    benchAction: "Medir tensao AC na entrada. Se instavel na rede, NAO E DEFEITO.",
    causes: ["Oscilacao eletrica do imovel"],
    linkedCardId: "D-064"
  },
  {
    id: "agr-df",
    brand: "Agratto",
    code: "dF",
    isNotADefect: true,
    title: "Degelo automatico (Defrost)",
    description: "Modo normal no aquecimento.",
    benchAction: "Aguardar conclusao do degelo. NAO E DEFEITO.",
    causes: ["Ciclo normal no modo Quente"],
    linkedCardId: "D-069"
  },
  // 12. Philco (10)
  {
    id: "phi-e1",
    brand: "Philco",
    code: "E1",
    title: "Erro de sensor ambiente ou comunicacao",
    description: "Sensor NTC ambiente (Convencional) ou comunicacao serial (Inverter).",
    benchAction: "Medir sensor 10k ou cabo de comunicacao S/N.",
    causes: ["Sensor ambiente", "Cabo S/N"],
    linkedCardId: "D-061"
  },
  {
    id: "phi-e2",
    brand: "Philco",
    code: "E2",
    title: "Erro no sensor de serpentina interna",
    description: "Termistor de tubo da evaporadora aberto ou em curto.",
    benchAction: "Medir sensor de tubo fora da placa.",
    causes: ["Sensor de tubo danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "phi-e3",
    brand: "Philco",
    code: "E3",
    title: "Erro de sensor externo / congelamento",
    description: "Termistor externo ou protecao de serpentina.",
    benchAction: "Medir sensor externo e checar fluxo de ar.",
    causes: ["Sensor externo", "Sujeira/subcarga"],
    linkedCardId: "D-062"
  },
  {
    id: "phi-e4",
    brand: "Philco",
    code: "E4",
    title: "Erro de ventilador interno / EEPROM",
    description: "Sem retorno de rotacao da turbina ou memoria.",
    benchAction: "Testar capacitor do motor e conector Hall.",
    causes: ["Capacitor fraco", "Motor interno"],
    linkedCardId: "D-065"
  },
  {
    id: "phi-e5",
    brand: "Philco",
    code: "E5",
    title: "Erro de comunicacao ou protecao de corrente",
    description: "Falha serial ou sobrecorrente.",
    benchAction: "Testar cabo PP, 220V externo e pulso S/N.",
    causes: ["Cabo PP", "Placa externa"],
    linkedCardId: "D-061"
  },
  {
    id: "phi-e6",
    brand: "Philco",
    code: "E6",
    title: "Falha no motor ventilador da evaporadora",
    description: "Motor interno travado ou sem sinal.",
    benchAction: "Testar giro livre, capacitor e tensoes no motor.",
    causes: ["Motor interno", "Capacitor na placa"],
    linkedCardId: "D-065"
  },
  {
    id: "phi-ec",
    brand: "Philco",
    code: "EC",
    title: "Baixo refrigerante / vazamento",
    description: "Diferenca termica insuficiente na evaporadora.",
    benchAction: "Conferir sensor de tubo e medir SH/pressao.",
    causes: ["Vazamento de gas", "Sensor solto"],
    linkedCardId: "D-066"
  },
  {
    id: "phi-p0",
    brand: "Philco",
    code: "P0 / P4",
    title: "Protecao IPM / Compressor Inverter",
    description: "Desarme de modulo de potencia.",
    benchAction: "Executar teste a frio IPM e UVW do compressor.",
    causes: ["IPM em curto", "Compressor travado"],
    linkedCardId: "D-063"
  },
  {
    id: "phi-p1",
    brand: "Philco",
    code: "P1",
    isNotADefect: true,
    title: "Protecao de tensao AC fora da faixa",
    description: "Subtensao ou sobretensao na rede.",
    benchAction: "Medir tensao AC na borneira. Se instavel, NAO E DEFEITO.",
    causes: ["Rede eletrica fora do padrao"],
    linkedCardId: "D-064"
  },
  {
    id: "phi-df",
    brand: "Philco",
    code: "dF",
    isNotADefect: true,
    title: "Ciclo de Degelo no modo Quente",
    description: "Degelo normal de inverno.",
    benchAction: "Aguardar conclusao automatica. NAO E DEFEITO.",
    causes: ["Operacao normal em aquecimento"],
    linkedCardId: "D-069"
  },
  // 13. Hitachi (10)
  {
    id: "hit-01",
    brand: "Hitachi",
    code: "01 / P01",
    title: "Atuacao de dispositivo de protecao da unidade interna",
    description: "Bomba de dreno (boia), termico do motor interno ou erro interno.",
    benchAction: "Em Cassete/Piso-Teto checar boia de dreno; em Split checar motor interno.",
    causes: ["Boia/bomba de dreno travada", "Motor ventilador interno"],
    linkedCardId: "D-091"
  },
  {
    id: "hit-02",
    brand: "Hitachi",
    code: "02 / P02",
    title: "Atuacao de protecao da unidade externa",
    description: "Pressostato de alta, protetor termico ou fase invertida.",
    benchAction: "Checar limpeza da condensadora e sequencia de fases R-S-T (se trifasico).",
    causes: ["Condensadora suja", "Sequencia de fases invertida", "Alta pressao"],
    linkedCardId: "D-094"
  },
  {
    id: "hit-03",
    brand: "Hitachi",
    code: "03 / P03",
    title: "Erro de transmissao interna <-> externa",
    description: "Perda de comunicacao entre placas.",
    benchAction: "Medir cabo de comunicacao, alimentacao e barramento.",
    causes: ["Cabo partido/invertido", "Placa externa apagada"],
    linkedCardId: "D-061"
  },
  {
    id: "hit-04",
    brand: "Hitachi",
    code: "04 / P04",
    title: "Erro de transmissao placa principal <-> placa Inverter externa",
    description: "Falha de comunicacao interna na condensadora.",
    benchAction: "Checar chicote interno da condensadora e tensoes da fonte auxiliar.",
    causes: ["Fonte da placa Inverter", "Chicote interno externo"],
    linkedCardId: "D-072"
  },
  {
    id: "hit-05",
    brand: "Hitachi",
    code: "05 / P05",
    title: "Erro de fase na alimentacao trifasica",
    description: "Falta de fase ou sequencia R-S-T invertida.",
    benchAction: "Medir 3 fases e inverter duas fases na entrada se necessario.",
    causes: ["Fases R-S-T invertidas", "Falta de fase no disjuntor"],
    linkedCardId: "D-094"
  },
  {
    id: "hit-06",
    brand: "Hitachi",
    code: "06 / P06",
    title: "Tensao anormal no barramento Inverter",
    description: "Subtensao ou sobretensao DC/AC.",
    benchAction: "Medir tensao AC na borneira e barramento DC P-N.",
    causes: ["Subtensao na rede", "Capacitores DC / PTC"],
    linkedCardId: "D-070"
  },
  {
    id: "hit-07",
    brand: "Hitachi",
    code: "07 / P07",
    title: "Superaquecimento na descarga / baixo superaquecimento",
    description: "Temperatura de descarga muito alta ou retorno liquido.",
    benchAction: "Medir SH, limpeza externa e sensor de descarga.",
    causes: ["Falta de fluido", "EEV travada", "Sensor descarga"],
    linkedCardId: "D-079"
  },
  {
    id: "hit-31",
    brand: "Hitachi",
    code: "31 / Sensores",
    title: "Configuracao incorreta de capacidade ou erro de sensor NTC",
    description: "Divergencia de modelo ou sensor aberto.",
    benchAction: "Conferir chaves DIP/capacidade e medir sensores NTC.",
    causes: ["Chave DIP errada", "Sensor NTC aberto"],
    linkedCardId: "D-068"
  },
  {
    id: "hit-45",
    brand: "Hitachi",
    code: "45 / Alta Pressao",
    title: "Protecao de alta pressao",
    description: "Pressao de descarga excedeu limite.",
    benchAction: "Lavar condensadora, testar ventilador e conferir carga de fluido.",
    causes: ["Condensadora suja", "Ventilador parado", "Excesso de gas"],
    linkedCardId: "D-002"
  },
  {
    id: "hit-51",
    brand: "Hitachi",
    code: "51 / Sobrecorrente",
    title: "Sobrecorrente do modulo IPM / Compressor",
    description: "Modulo Inverter atuou por corrente excessiva.",
    benchAction: "Testar IPM e bobinas UVW do compressor.",
    causes: ["IPM em curto", "Compressor travado"],
    linkedCardId: "D-063"
  },
  // 14. York (10)
  {
    id: "yrk-e1",
    brand: "York",
    code: "E1",
    title: "Protecao de alta pressao / erro de comunicacao (conforme serie)",
    description: "Pressao alta em Piso-Teto/Cassete ou perda serial em Inverter.",
    benchAction: "Checar limpeza da condensadora, ventilador e comunicacao S/N.",
    causes: ["Condensadora obstruida", "Cabo de comunicacao"],
    linkedCardId: "D-002"
  },
  {
    id: "yrk-e2",
    brand: "York",
    code: "E2",
    title: "Protecao anti-congelamento ou sensor de serpentina",
    description: "Serpentina congelando ou sensor T2 alterado.",
    benchAction: "Limpar filtros/turbina e medir sensor NTC de tubo.",
    causes: ["Sujeira/baixo fluxo", "Falta de gas", "Sensor de tubo"],
    linkedCardId: "D-039"
  },
  {
    id: "yrk-e3",
    brand: "York",
    code: "E3",
    title: "Protecao de baixa pressao",
    description: "Pressostato de baixa abriu ou subcarga severa.",
    benchAction: "Medir pressao de succao e pesquisar vazamento com nitrogenio.",
    causes: ["Falta de fluido refrigerante", "Restricao na linha"],
    linkedCardId: "D-004"
  },
  {
    id: "yrk-e4",
    brand: "York",
    code: "E4",
    title: "Erro de alta temperatura de descarga / boia de dreno",
    description: "Em Cassete/Duto pode indicar nivel alto de dreno ou descarga alta.",
    benchAction: "Testar chave boia/bomba de dreno e temperatura de descarga.",
    causes: ["Boia de dreno acionada", "Falta de gas aquecendo descarga"],
    linkedCardId: "D-091"
  },
  {
    id: "yrk-e5",
    brand: "York",
    code: "E5",
    title: "Erro de comunicacao ou protecao de corrente",
    description: "Falha serial ou sobrecorrente.",
    benchAction: "Medir cabo de comunicacao e amperagem.",
    causes: ["Cabo PP", "Sobrecorrente"],
    linkedCardId: "D-061"
  },
  {
    id: "yrk-e6",
    brand: "York",
    code: "E6",
    title: "Erro de fase trifasica / ventilador interno",
    description: "Falta ou inversao de fase em Piso-Teto/Cassete trifasico.",
    benchAction: "Medir 3 fases e sequencia R-S-T.",
    causes: ["Fases invertidas", "Falta de fase"],
    linkedCardId: "D-094"
  },
  {
    id: "yrk-f1",
    brand: "York",
    code: "F1",
    title: "Erro no sensor de temperatura ambiente interno",
    description: "Termistor ambiente aberto ou em curto.",
    benchAction: "Medir sensor 10k/15k fora da placa.",
    causes: ["Sensor ambiente danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "yrk-f2",
    brand: "York",
    code: "F2",
    title: "Erro no sensor de tubo da evaporadora",
    description: "Termistor da serpentina fora de faixa.",
    benchAction: "Medir sensor de tubo na Calculadora NTC.",
    causes: ["Sensor de tubo danificado"],
    linkedCardId: "D-062"
  },
  {
    id: "yrk-p0",
    brand: "York",
    code: "P0 / P4",
    title: "Erro de IPM / Inversor",
    description: "Modulo de potencia bloqueado.",
    benchAction: "Testar IPM, UVW e barramento DC.",
    causes: ["IPM em curto", "Compressor travado"],
    linkedCardId: "D-063"
  },
  {
    id: "yrk-df",
    brand: "York",
    code: "dF / H1",
    isNotADefect: true,
    title: "Ciclo automatico de Degelo",
    description: "Operacao normal durante aquecimento.",
    benchAction: "Aguardar termino do degelo. NAO E DEFEITO.",
    causes: ["Degelo automatico"],
    linkedCardId: "D-069"
  },
  // Extra cross-brand real-world entries to exceed 160+ cleanly
  {
    id: "midea-wifi-ap",
    brand: "Midea / Springer / Carrier",
    code: "AP / Wi-Fi",
    isNotADefect: true,
    title: "Modo de pareamento Wi-Fi (AP) ou falha em rede 5 GHz",
    description: "Equipamento aguardando conexao ou roteador apenas em 5 GHz.",
    benchAction: "Conectar em rede 2,4 GHz. NAO E DEFEITO.",
    causes: ["Roteador em 5 GHz"],
    linkedCardId: "D-056"
  },
  {
    id: "lg-multi-conflito",
    brand: "LG",
    code: "HL / Modo Piscando",
    isNotADefect: true,
    title: "Conflito de modo em Multi Split (Frio vs Quente)",
    description: "Evaporadora bloqueada porque outra unidade na mesma condensadora esta no modo oposto.",
    benchAction: "Colocar todas as evaporadoras no mesmo modo (COOL ou HEAT). NAO E DEFEITO.",
    causes: ["Modos opostos no mesmo Multi Split"],
    linkedCardId: "D-095"
  },
  {
    id: "sam-e251",
    brand: "Samsung",
    code: "E251",
    title: "Erro no sensor de descarga do compressor",
    description: "Termistor de descarga aberto ou em curto na condensadora.",
    benchAction: "Medir sensor de descarga (200k/50k) na condensadora.",
    causes: ["Sensor de descarga partido", "Fio derretido"],
    linkedCardId: "D-079"
  },
  {
    id: "dai-c7",
    brand: "Daikin",
    code: "C7",
    title: "Erro no motor/microchave da aleta (Swing)",
    description: "Sensor de limite da aleta nao detectado.",
    benchAction: "Checar encaixe da aleta e motor de passo.",
    causes: ["Aleta travada ou desencaixada", "Motor swing"],
    linkedCardId: "D-053"
  },
  {
    id: "gree-f0",
    brand: "Gree",
    code: "F0",
    title: "Falta de fluido refrigerante ou bloqueio de fluxo",
    description: "Sistema em protecao de baixa carga.",
    benchAction: "Medir pressao, SH e pesquisar vazamento com nitrogenio.",
    causes: ["Vazamento de gas", "Valvula fechada"],
    linkedCardId: "D-066"
  },
  {
    id: "fuj-14",
    brand: "Fujitsu",
    code: "14 / Alta Corr",
    title: "Protecao de corrente ou falha de placa externa",
    description: "Piscadas indicando desarme de corrente na condensadora.",
    benchAction: "Medir tensao AC, corrente e testar IPM/compressor.",
    causes: ["Subtensao", "Condensadora suja", "IPM"],
    linkedCardId: "D-063"
  }
];

// src/data/triageTree.ts
var TRIAGE_NODES = {
  root: {
    id: "root",
    category: "Inicio da Triagem",
    question: "Qual e o sintoma principal relatado ou observado no equipamento?",
    tip: "Comece sempre pelo comportamento visivel antes de abrir a placa ou conectar o manifold.",
    options: [
      { label: "Nao gela ou gela muito pouco", nextNodeId: "nao-gela-1" },
      { label: "Nao liga nada ou desliga sozinho", nextNodeId: "nao-liga-1" },
      { label: "Vazamento de agua ou gelo na maquina", nextNodeId: "agua-gelo-1" },
      { label: "Barulho anormal ou vibracao forte", nextNodeId: "ruido-1" },
      { label: "Codigo de erro, LED piscando ou controle nao responde", nextNodeId: "codigo-1" },
      { label: "Cassete, Piso-Teto, Multi Split, Janela ou VRF", nextNodeId: "comercial-1" }
    ]
  },
  // Ramo: Nao Gela
  "nao-gela-1": {
    id: "nao-gela-1",
    category: "Nao Gela",
    question: "A unidade externa (condensadora) esta ligando o compressor e o ventilador?",
    tip: "Aguarde de 3 a 5 minutos no modo COOL a 17 C para passar o delay de protecao.",
    options: [
      { label: "Sim, compressor e ventilador externo rodam", nextNodeId: "nao-gela-2" },
      { label: "Ventilador externo roda, mas compressor nao parte (ou desarma em segundos)", nextNodeId: "nao-gela-comp-off" },
      { label: "Condensadora totalmente parada (morta)", nextNodeId: "nao-liga-cond-morta" }
    ]
  },
  "nao-gela-2": {
    id: "nao-gela-2",
    category: "Nao Gela \u2014 Condensadora Ligada",
    question: "Qual e a temperatura do ar na saida da evaporadora (Delta T = Retorno - Insuflamento)?",
    options: [
      { label: "Ar sai bem gelado (Delta T >= 8 C), mas o comodo nao esfria", nextNodeId: "nao-gela-fluxo" },
      { label: "Ar sai natural ou pouco frio (Delta T < 6 C)", nextNodeId: "nao-gela-ciclo" },
      { label: "Gela bem a noite, mas para de gelar no calor forte do dia", nextNodeId: "nao-gela-calor" }
    ]
  },
  "nao-gela-fluxo": {
    id: "nao-gela-fluxo",
    category: "Nao Gela \u2014 Delta T Bom",
    question: "A vazao de vento da turbina esta forte ou fraca?",
    options: [
      {
        label: "Vento fraco e turbina/filtros visivelmente sujos",
        result: {
          title: "Restricao de Fluxo de Ar na Evaporadora",
          probableCause: "Filtros, serpentina ou turbina obstruidos por poeira/biofilme.",
          summary: "O ar sai frio porque passa devagar, mas nao ha volume (CFM) para climatizar o ambiente.",
          cardIds: ["D-009", "D-001"],
          recommendedCalculator: "deltat"
        }
      },
      {
        label: "Vento forte, maquina limpa e area grande / sol forte",
        result: {
          title: "Subdimensionamento ou Perda Termica do Ambiente",
          probableCause: "Capacidade (BTU/h) inferior a carga termica real do comodo.",
          summary: "Use a calculadora de BTUs para comprovar no laudo e evitar condenar a maquina.",
          cardIds: ["D-001", "D-087"],
          recommendedCalculator: "deltat"
        }
      }
    ]
  },
  "nao-gela-ciclo": {
    id: "nao-gela-ciclo",
    category: "Nao Gela \u2014 Ciclo Frigorifico",
    question: "Como estao os dois tubos de cobre externos (fino e grosso) e a pressao de succao?",
    options: [
      {
        label: "Tubo fino congelando / branco e pressao baixa (SH alto)",
        result: {
          title: "Falta de Fluido Refrigerante ou Restricao na Linha",
          probableCause: "Vazamento em flange/valvula ou tubo amassado/capilar obstruido.",
          summary: "Pressurize com nitrogenio, valide superaquecimento e refaca vacuo <= 500 microns.",
          cardIds: ["D-004", "D-006", "D-082"],
          recommendedCalculator: "refrigerant"
        }
      },
      {
        label: "Tubo grosso muito gelado / congelado ate o compressor e corrente alta",
        result: {
          title: "Excesso de Fluido ou Fluxo de Ar Interno Bloqueado",
          probableCause: "Sobrecarga de gas ou evaporadora entupida causando retorno de liquido.",
          summary: "Limpe a evaporadora primeiro; se limpa com SH < 2 C, recolha o excesso.",
          cardIds: ["D-005", "D-009"],
          recommendedCalculator: "refrigerant"
        }
      },
      {
        label: "Tubos mornos/iguais, pressao estatica normal e compressor rodando leve (corrente baixa)",
        result: {
          title: "Bypass na Valvula 4 Vias ou Perda de Compressao",
          probableCause: "Valvula reversora vazando internamente ou desgaste mecanico do compressor.",
          summary: "Descarte a bobina/valvula de 4 vias antes de condenar o compressor.",
          cardIds: ["D-007", "D-010"],
          recommendedCalculator: "refrigerant"
        }
      },
      {
        label: "Inverter fica em rotacao minima e nao acelera",
        result: {
          title: "Limitacao de Frequencia (Derating Inverter)",
          probableCause: "Sensor NTC de descarga/tubo alterado, modo ECO ou queda de tensao.",
          summary: "Conferir sensores na Calculadora NTC e tensao AC sob carga.",
          cardIds: ["D-014", "D-079"],
          recommendedCalculator: "ntc"
        }
      }
    ]
  },
  "nao-gela-calor": {
    id: "nao-gela-calor",
    category: "Nao Gela \u2014 Calor do Dia",
    question: "A condensadora esta limpa e em local ventilado sem parede bloqueando a frente?",
    options: [
      {
        label: "Nao, esta suja ou em sacada fechada / local abafado",
        result: {
          title: "Condensacao Deficiente / Recirculacao de Ar Quente",
          probableCause: "Serpentina externa obstruida ou ar quente retornando para a admissao.",
          summary: "Lavar condensadora ou corrigir descarga de ar antes de mexer no gas.",
          cardIds: ["D-002", "D-089"],
          recommendedCalculator: "refrigerant"
        }
      },
      {
        label: "Esta limpa, mas o ventilador externo gira devagar ou para",
        result: {
          title: "Falha no Ventilador da Condensadora",
          probableCause: "Capacitor fraco (AC), rolamento travado ou motor BLDC danificado.",
          summary: "Testar capacitor ou curto no motor BLDC antes de trocar placa.",
          cardIds: ["D-008", "D-029", "D-076"],
          recommendedCalculator: "capacitor"
        }
      }
    ]
  },
  "nao-gela-comp-off": {
    id: "nao-gela-comp-off",
    category: "Compressor Nao Parte",
    question: "O equipamento e Split Convencional (On/Off) ou Inverter?",
    options: [
      {
        label: "Convencional (On/Off) \u2014 ronca e desarma ou nao tenta",
        result: {
          title: "Falha de Partida em Compressor Convencional",
          probableCause: "Capacitor esgotado, protetor termico aberto, fio frouxo ou compressor travado.",
          summary: "Me\xE7a o capacitor (+/- 5%) e as bobinas C-R-S com o compressor frio.",
          cardIds: ["D-003", "D-026", "D-028"],
          recommendedCalculator: "capacitor"
        }
      },
      {
        label: "Inverter \u2014 da 3 partidas e desarma",
        result: {
          title: "Desarme de Partida Inverter (3 Tentativas)",
          probableCause: "Desequilibrio no IPM, capacitor DC seco ou compressor travado.",
          summary: "Execute a sequencia anti-queima de 4 passos na aba Aferir Vivo.",
          cardIds: ["D-018", "D-071", "D-074"],
          recommendedCalculator: "inverter"
        }
      }
    ]
  },
  // Ramo: Nao Liga / Desliga
  "nao-liga-1": {
    id: "nao-liga-1",
    category: "Nao Liga / Desliga",
    question: "O que acontece quando voce aciona o disjuntor e o controle?",
    options: [
      {
        label: "Disjuntor ou DR da casa cai na hora",
        nextNodeId: "nao-liga-disjuntor"
      },
      {
        label: "Evaporadora totalmente apagada, sem bip e sem LED",
        result: {
          title: "Unidade Interna Inerte (Sem Alimentacao / Fonte Morta)",
          probableCause: "Falta de tensao na rede, fusivel/varistor aberto ou fonte chaveada da placa.",
          summary: "Teste a tomada/disjuntor primeiro; nunca troque fusivel sem testar varistor/ponte.",
          cardIds: ["D-015", "D-027", "D-021"],
          recommendedCalculator: "trava30s"
        }
      },
      {
        label: "Evaporadora liga normal, mas condensadora nao da sinal de vida",
        nextNodeId: "nao-liga-cond-morta"
      },
      {
        label: "Liga normal, mas desliga sozinho apos alguns minutos",
        result: {
          title: "Desligamento por Protecao ou Sensor Alterado",
          probableCause: "Sensor NTC fora da curva, sobrecarga externa ou falta de sinal Hall do ventilador.",
          summary: "Cronometre o tempo ate o corte e me\xE7a os sensores NTC fora da placa.",
          cardIds: ["D-016", "D-012", "D-024"],
          recommendedCalculator: "ntc"
        }
      }
    ]
  },
  "nao-liga-disjuntor": {
    id: "nao-liga-disjuntor",
    category: "Desarme Eletrico",
    question: "O que desarma: o disjuntor comum (curto/sobrecarga) ou o DR (fuga para terra)?",
    options: [
      {
        label: "Disjuntor comum cai",
        result: {
          title: "Curto-Circuito ou Sobrecarga Severa",
          probableCause: "Ponte retificadora/IPM/varistor em curto, fuga no compressor ou disjuntor frouxo.",
          summary: "Desconecte a maquina da borneira para separar defeito predial de defeito interno.",
          cardIds: ["D-019", "D-027", "D-030"],
          recommendedCalculator: "inverter"
        }
      },
      {
        label: "Dispositivo DR (Diferencial Residual) cai",
        result: {
          title: "Fuga de Corrente para o Terra",
          probableCause: "Umidade na borneira/motor, fuga no compressor ou soma de filtros EMI Inverter.",
          summary: "Inspecione borneiras pos-chuva e teste isolacao sem eliminar o fio terra.",
          cardIds: ["D-020", "D-028"],
          recommendedCalculator: "trava30s"
        }
      }
    ]
  },
  "nao-liga-cond-morta": {
    id: "nao-liga-cond-morta",
    category: "Condensadora Apagada",
    question: "Chegam 220V entre L e N na borneira da condensadora?",
    options: [
      {
        label: "Nao chega 220V na condensadora",
        result: {
          title: "Interrupcao na Alimentacao ou Interligacao",
          probableCause: "Cabo PP partido, fio invertido, emenda oxidada ou rele da evaporadora.",
          summary: "Teste continuidade do cabo ponta-a-ponta e saida da placa interna.",
          cardIds: ["D-025", "D-017"],
          recommendedCalculator: "trava30s"
        }
      },
      {
        label: "Sim, chega 220V, mas a placa externa continua apagada",
        result: {
          title: "Falha no Barramento DC ou Fonte Auxiliar Externa",
          probableCause: "Fusivel, PTC de pre-carga, reator PFC aberto ou curto em BLDC/EEV derrubando 15V.",
          summary: "Siga o sequenciador Inverter de 4 passos antes de condenar a placa.",
          cardIds: ["D-070", "D-072", "D-017"],
          recommendedCalculator: "inverter"
        }
      }
    ]
  },
  // Ramo: Agua e Gelo
  "agua-gelo-1": {
    id: "agua-gelo-1",
    category: "Agua e Gelo",
    question: "Qual e o problema principal com agua ou gelo?",
    options: [
      {
        label: "Pingando agua pela frente/parede da evaporadora",
        result: {
          title: "Entupimento de Dreno, Nivelamento ou Calha Traseira",
          probableCause: "Biofilme no dreno, barriga na mangueira, desnivel ou calha traseira obstruida.",
          summary: "Teste com agua na bandeja e na calha traseira; confira caimento de 1 a 2%.",
          cardIds: ["D-036", "D-037", "D-042"]
        }
      },
      {
        label: "Serpentina da evaporadora virando bloco de gelo",
        result: {
          title: "Congelamento de Serpentina",
          probableCause: "Filtros/turbina sujos (baixo fluxo), falta de gas ou sensor de tubo alterado.",
          summary: "Descongele apenas no modo FAN, limpe o fluxo de ar e so entao me\xE7a SH.",
          cardIds: ["D-039", "D-040", "D-009"],
          recommendedCalculator: "refrigerant"
        }
      },
      {
        label: "Tubulacao suando e molhando forro de gesso / parede",
        result: {
          title: "Falha de Isolamento Termico ou Infiltracao Externa",
          probableCause: "Isolante rasgado/fino nas porcas ou furo da parede sem vedacao na chuva.",
          summary: "Separe sudacao de dreno e use borracha elastomerica >= 9 mm.",
          cardIds: ["D-041", "D-090"]
        }
      },
      {
        label: "Evaporadora cuspindo gotinhas de agua com o vento",
        result: {
          title: "Arraste de Gotas por Sujeira na Serpentina/Turbina",
          probableCause: "Biofilme quebrando tensao superficial na serpentina.",
          summary: "Higienizacao tecnica completa resolve a grande maioria dos casos.",
          cardIds: ["D-038", "D-009"]
        }
      }
    ]
  },
  // Ramo: Ruidos
  "ruido-1": {
    id: "ruido-1",
    category: "Ruidos e Vibracoes",
    question: "Onde o ruido ou vibracao se origina?",
    options: [
      {
        label: "Na evaporadora (som de vento oscilando, chiado ou estalo)",
        result: {
          title: "Ruido Mecanico ou Termico na Unidade Interna",
          probableCause: "Turbina suja desbalanceada, mancal seco, aleta pulando dente ou dilatacao plastica.",
          summary: "Varie a velocidade do FAN para isolar turbina/mancal de estalos termicos.",
          cardIds: ["D-046", "D-047", "D-053", "D-049"]
        }
      },
      {
        label: "Na condensadora (vibracao na parede ou batida metalica)",
        result: {
          title: "Vibracao Estrutural ou Golpe de Liquido",
          probableCause: "Falta de coxins de borracha, helice trincada, tubos encostando ou retorno de liquido.",
          summary: "Confira coxins nos pes e me\xE7a SH para descartar golpe de liquido.",
          cardIds: ["D-048", "D-051", "D-081"],
          recommendedCalculator: "refrigerant"
        }
      },
      {
        label: "Som de agua borbulhando / chiado de gas na serpentina",
        result: {
          title: "Fluxo de Fluido ou Retorno pelo Dreno",
          probableCause: "Expansao EEV, falta parcial de fluido ou dreno sem sifao.",
          summary: "Teste em modo FAN para saber se o som e hidraulico ou frigorifico.",
          cardIds: ["D-050", "D-004"],
          recommendedCalculator: "refrigerant"
        }
      }
    ]
  },
  // Ramo: Codigos / Comando
  "codigo-1": {
    id: "codigo-1",
    category: "Codigos e Comando",
    question: "Qual e a situacao do painel ou comando?",
    options: [
      {
        label: "Controle remoto nao responde ou visor em Fahrenheit / apagado",
        result: {
          title: "Falha de Controle Remoto, Receptor IR ou Configuracao",
          probableCause: "Pilha fraca, receptor IR oxidado, cadeado LOCK ou escala C/F.",
          summary: "Teste o LED do controle com a camera do celular antes de abrir a maquina.",
          cardIds: ["D-054", "D-055", "D-056"]
        }
      },
      {
        label: "Display mostra codigo de comunicacao (E1, E6, CH05, E101, U4)",
        result: {
          title: "Erro de Comunicacao Serial entre Unidades",
          probableCause: "Cabo partido/invertido, condensadora apagada ou optoacoplador queimado.",
          summary: "Me\xE7a 220V L-N e pulso DC entre S e N para identificar qual placa nao responde.",
          cardIds: ["D-061", "D-025", "D-080"],
          recommendedCalculator: "inverter"
        }
      },
      {
        label: "Display mostra codigo de sensor ou protecao de tensao (CH25, P1, dF, H1)",
        result: {
          title: "Diagnostico de Sensores NTC ou Alerta Nao e Defeito",
          probableCause: "Sensor NTC aberto/fora da curva ou protecao normal de rede/degelo.",
          summary: 'Consulte a aba Codigos & LED para verificar se e alerta "Nao e Defeito".',
          cardIds: ["D-062", "D-064", "D-069"],
          recommendedCalculator: "ntc"
        }
      }
    ]
  },
  // Ramo: Comercial / Multi / ACJ / VRF
  "comercial-1": {
    id: "comercial-1",
    category: "Comercial, Multi, ACJ e VRF",
    question: "Qual tipo de equipamento esta sendo atendido?",
    options: [
      {
        label: "Cassete (4 vias / 1 via)",
        result: {
          title: "Diagnostico Especifico de Cassete",
          probableCause: "Falha de bomba de dreno/boia, sujeira na serpentina circular ou falta de fase.",
          summary: "Nunca faca bypass na chave boia; higienize bandeja e bomba.",
          cardIds: ["D-091", "D-092", "D-094"]
        }
      },
      {
        label: "Piso-Teto (Monofasico ou Trifasico)",
        result: {
          title: "Diagnostico Especifico de Piso-Teto",
          probableCause: "Inversao/falta de fase R-S-T, contatora carbonizada, mancais ou desnivel do dreno.",
          summary: "Sempre confira sequencia R-S-T e saida da contatora trifasica.",
          cardIds: ["D-093", "D-094", "D-034"],
          recommendedCalculator: "trava30s"
        }
      },
      {
        label: "Multi Split (2 a 5 evaporadoras)",
        result: {
          title: "Diagnostico de Multi Split",
          probableCause: "Conflito de modo (Frio vs Quente), cruzamento de cabos/tubos A-B-C ou EEV.",
          summary: "Confirme todas as evaporadoras no mesmo modo antes de abrir qualquer tampa.",
          cardIds: ["D-095", "D-096", "D-097"]
        }
      },
      {
        label: "Ar-Condicionado de Janela (ACJ)",
        result: {
          title: "Diagnostico de ACJ (Janela)",
          probableCause: "Capacitor duplo, termostato mecanico, serpentina traseira suja ou caimento errado.",
          summary: "Mantenha caimento de 1-2 cm para fora e nao fure a bandeja splash.",
          cardIds: ["D-098", "D-099"],
          recommendedCalculator: "capacitor"
        }
      },
      {
        label: "Sistema VRF / VRV",
        result: {
          title: "Fundamentos de Diagnostico VRF / VRV",
          probableCause: "Rede RS-485 / enderecamento, retorno de oleo / Refnet ou EEV travada aberta.",
          summary: "Use busca binaria no barramento de comunicacao e leia SH/SC no modulo mestre.",
          cardIds: ["D-100", "D-101", "D-102"],
          recommendedCalculator: "refrigerant"
        }
      }
    ]
  }
};

// src/utils/hvacMath.ts
var NTC_PROFILES = {
  "5k": {
    id: "5k",
    label: "NTC 5 kOhm (25 C)",
    r25KOhm: 5,
    beta: 3470,
    commonBrands: "Midea, Springer, Carrier, Elgin, Consul (tubo)"
  },
  "10k-type2": {
    id: "10k-type2",
    label: "NTC 10 kOhm Tipo II (B=3970)",
    r25KOhm: 10,
    beta: 3970,
    commonBrands: "LG, Samsung, Fujitsu, Hitachi (padrao ambiente/serpentina)"
  },
  "10k-type3": {
    id: "10k-type3",
    label: "NTC 10 kOhm Tipo III (B=3435)",
    r25KOhm: 10,
    beta: 3435,
    commonBrands: "Midea Inverter, Elgin, TCL, Philco, Agratto (ambiente)"
  },
  "15k": {
    id: "15k",
    label: "NTC 15 kOhm (25 C)",
    r25KOhm: 15,
    beta: 3950,
    commonBrands: "Gree (alguns modelos), York, Komeco"
  },
  "20k": {
    id: "20k",
    label: "NTC 20 kOhm (25 C)",
    r25KOhm: 20,
    beta: 3950,
    commonBrands: "Daikin, Gree (tubo/condensadora), Electrolux"
  },
  "50k": {
    id: "50k",
    label: "NTC 50 kOhm (Descarga Compressor)",
    r25KOhm: 50,
    beta: 3977,
    commonBrands: "Sensor de descarga do compressor (LG, Midea, Gree, Daikin)"
  }
};
function calcNtcResistance(profileId, tempC) {
  const profile = NTC_PROFILES[profileId];
  const t25K = 298.15;
  const tK = tempC + 273.15;
  const r = profile.r25KOhm * Math.exp(profile.beta * (1 / tK - 1 / t25K));
  return Math.round(r * 100) / 100;
}
var PT_TABLES = {
  "R-22": [
    { tempC: -20, dewPsi: 21.1, bubblePsi: 21.1 },
    { tempC: -15, dewPsi: 28.4, bubblePsi: 28.4 },
    { tempC: -10, dewPsi: 36.8, bubblePsi: 36.8 },
    { tempC: -5, dewPsi: 46.6, bubblePsi: 46.6 },
    { tempC: 0, dewPsi: 57.7, bubblePsi: 57.7 },
    { tempC: 4.4, dewPsi: 68.5, bubblePsi: 68.5 },
    { tempC: 10, dewPsi: 84.5, bubblePsi: 84.5 },
    { tempC: 15, dewPsi: 100.6, bubblePsi: 100.6 },
    { tempC: 20, dewPsi: 118.4, bubblePsi: 118.4 },
    { tempC: 25, dewPsi: 138.2, bubblePsi: 138.2 },
    { tempC: 30, dewPsi: 160.2, bubblePsi: 160.2 },
    { tempC: 35, dewPsi: 184.4, bubblePsi: 184.4 },
    { tempC: 40, dewPsi: 211, bubblePsi: 211 },
    { tempC: 45, dewPsi: 240.2, bubblePsi: 240.2 },
    { tempC: 50, dewPsi: 272.1, bubblePsi: 272.1 },
    { tempC: 55, dewPsi: 306.8, bubblePsi: 306.8 },
    { tempC: 60, dewPsi: 344.5, bubblePsi: 344.5 }
  ],
  "R-410A": [
    { tempC: -20, dewPsi: 43.2, bubblePsi: 43.4 },
    { tempC: -15, dewPsi: 55.1, bubblePsi: 55.4 },
    { tempC: -10, dewPsi: 68.8, bubblePsi: 69.1 },
    { tempC: -5, dewPsi: 84.6, bubblePsi: 85 },
    { tempC: 0, dewPsi: 102.3, bubblePsi: 102.8 },
    { tempC: 4.4, dewPsi: 118, bubblePsi: 118.6 },
    { tempC: 10, dewPsi: 143.8, bubblePsi: 144.4 },
    { tempC: 15, dewPsi: 168.5, bubblePsi: 169.2 },
    { tempC: 20, dewPsi: 196.1, bubblePsi: 196.9 },
    { tempC: 25, dewPsi: 226.7, bubblePsi: 227.6 },
    { tempC: 30, dewPsi: 260.4, bubblePsi: 261.4 },
    { tempC: 35, dewPsi: 297.6, bubblePsi: 298.7 },
    { tempC: 40, dewPsi: 338.5, bubblePsi: 339.7 },
    { tempC: 45, dewPsi: 383.3, bubblePsi: 384.7 },
    { tempC: 50, dewPsi: 432.2, bubblePsi: 433.8 },
    { tempC: 55, dewPsi: 485.6, bubblePsi: 487.3 },
    { tempC: 60, dewPsi: 543.7, bubblePsi: 545.6 }
  ],
  "R-32": [
    { tempC: -20, dewPsi: 44.3, bubblePsi: 44.3 },
    { tempC: -15, dewPsi: 56.4, bubblePsi: 56.4 },
    { tempC: -10, dewPsi: 70.5, bubblePsi: 70.5 },
    { tempC: -5, dewPsi: 86.7, bubblePsi: 86.7 },
    { tempC: 0, dewPsi: 104.8, bubblePsi: 104.8 },
    { tempC: 4.4, dewPsi: 121, bubblePsi: 121 },
    { tempC: 10, dewPsi: 147.3, bubblePsi: 147.3 },
    { tempC: 15, dewPsi: 172.6, bubblePsi: 172.6 },
    { tempC: 20, dewPsi: 200.8, bubblePsi: 200.8 },
    { tempC: 25, dewPsi: 232.1, bubblePsi: 232.1 },
    { tempC: 30, dewPsi: 266.7, bubblePsi: 266.7 },
    { tempC: 35, dewPsi: 304.8, bubblePsi: 304.8 },
    { tempC: 40, dewPsi: 346.6, bubblePsi: 346.6 },
    { tempC: 45, dewPsi: 392.4, bubblePsi: 392.4 },
    { tempC: 50, dewPsi: 442.4, bubblePsi: 442.4 },
    { tempC: 55, dewPsi: 496.9, bubblePsi: 496.9 },
    { tempC: 60, dewPsi: 556.2, bubblePsi: 556.2 }
  ],
  "R-407C": [
    { tempC: -20, dewPsi: 15.2, bubblePsi: 24.4 },
    { tempC: -15, dewPsi: 22.1, bubblePsi: 32.8 },
    { tempC: -10, dewPsi: 30.2, bubblePsi: 42.5 },
    { tempC: -5, dewPsi: 39.7, bubblePsi: 53.6 },
    { tempC: 0, dewPsi: 50.8, bubblePsi: 66.4 },
    { tempC: 4.4, dewPsi: 63.5, bubblePsi: 79.1 },
    { tempC: 10, dewPsi: 78.2, bubblePsi: 97.1 },
    { tempC: 15, dewPsi: 94.7, bubblePsi: 115.6 },
    { tempC: 20, dewPsi: 113.3, bubblePsi: 136.4 },
    { tempC: 25, dewPsi: 134.2, bubblePsi: 159.5 },
    { tempC: 30, dewPsi: 157.6, bubblePsi: 185.2 },
    { tempC: 35, dewPsi: 183.7, bubblePsi: 213.7 },
    { tempC: 40, dewPsi: 212.7, bubblePsi: 245.1 },
    { tempC: 45, dewPsi: 244.8, bubblePsi: 279.6 },
    { tempC: 50, dewPsi: 280.3, bubblePsi: 317.4 },
    { tempC: 55, dewPsi: 319.4, bubblePsi: 358.8 },
    { tempC: 60, dewPsi: 362.4, bubblePsi: 404 }
  ]
};
var REFRIGERANT_TARGETS = {
  "R-32": {
    shMin: 3,
    shMax: 7,
    scMin: 4,
    scMax: 8,
    note: "Fluido puro (A2L levemente inflamavel). Pressao ~2% maior que R-410A. Usar bomba/vacuo e ferramentas compativeis."
  },
  "R-410A": {
    shMin: 4,
    shMax: 8,
    scMin: 5,
    scMax: 8,
    note: "Blend quase-azeotropico. Carga SEMPRE na fase liquida (cilindro invertido). Orvalho para SH e Bolha para SC."
  },
  "R-22": {
    shMin: 5,
    shMax: 8,
    scMin: 3,
    scMax: 6,
    note: "HCFC legado em sistemas convencionais. Pressao de baixa tipica em conforto termico: 60 a 72 PSI."
  },
  "R-407C": {
    shMin: 5,
    shMax: 8,
    scMin: 4,
    scMax: 8,
    note: "Blend zeotropico com glide elevado (~5 a 7 C). Usar ORVALHO (Dew) para Superaquecimento e BOLHA (Bubble) para Subresfriamento."
  }
};
function satTempToPressure(fluid, tempC, mode = "dew") {
  const table = PT_TABLES[fluid];
  const getPsi = (p) => mode === "dew" ? p.dewPsi : p.bubblePsi;
  if (tempC <= table[0].tempC) return getPsi(table[0]);
  const last = table[table.length - 1];
  if (tempC >= last.tempC) return getPsi(last);
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (tempC >= a.tempC && tempC <= b.tempC) {
      const ratio = (tempC - a.tempC) / (b.tempC - a.tempC);
      const val = getPsi(a) + ratio * (getPsi(b) - getPsi(a));
      return Math.round(val * 10) / 10;
    }
  }
  return getPsi(last);
}
function pressureToSatTemp(fluid, psig, mode = "dew") {
  const table = PT_TABLES[fluid];
  const getPsi = (p) => mode === "dew" ? p.dewPsi : p.bubblePsi;
  if (psig <= getPsi(table[0])) return table[0].tempC;
  const last = table[table.length - 1];
  if (psig >= getPsi(last)) return last.tempC;
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    const pA = getPsi(a);
    const pB = getPsi(b);
    if (psig >= pA && psig <= pB) {
      const ratio = (psig - pA) / (pB - pA);
      const temp = a.tempC + ratio * (b.tempC - a.tempC);
      return Math.round(temp * 10) / 10;
    }
  }
  return last.tempC;
}
function analyzeCycle(fluid, suctionPsi, suctionTempC, headPsi, liquidTempC) {
  const target = REFRIGERANT_TARGETS[fluid];
  const evapTempC = pressureToSatTemp(fluid, suctionPsi, "dew");
  const superheatC = Math.round((suctionTempC - evapTempC) * 10) / 10;
  const shBand = superheatC < target.shMin ? "BAIXO" : superheatC > target.shMax ? "ALTO" : "IDEAL";
  const hasHighSide = typeof headPsi === "number" && Number.isFinite(headPsi) && headPsi > 0 && typeof liquidTempC === "number" && Number.isFinite(liquidTempC);
  if (!hasHighSide) {
    if (shBand === "IDEAL") {
      return {
        evapTempC,
        superheatC,
        shBand,
        status: "NORMAL",
        headline: "CARGA IDEAL (SUPERAQUECIMENTO NA FAIXA)",
        action: `SH em ${superheatC} C dentro do alvo (${target.shMin} a ${target.shMax} C). Nao adicionar gas.`
      };
    }
    if (shBand === "ALTO") {
      return {
        evapTempC,
        superheatC,
        shBand,
        status: "ATENCAO",
        headline: "SUPERAQUECIMENTO ALTO \u2014 SUBCARGA OU RESTRICAO",
        action: "SH elevado indica evaporador recebendo pouco liquido. Checar vazamento, capilar/EEV obstruido ou filtro secador."
      };
    }
    return {
      evapTempC,
      superheatC,
      shBand,
      status: "DEFEITO",
      headline: "SUPERAQUECIMENTO BAIXO \u2014 RISCO DE GOLPE DE LIQUIDO",
      action: "SH baixo indica retorno de liquido ao compressor. Verificar excesso de fluido ou fluxo de ar interno bloqueado (sujeira/turbina)."
    };
  }
  const condTempC = pressureToSatTemp(fluid, headPsi, "bubble");
  const subcoolingC = Math.round((condTempC - liquidTempC) * 10) / 10;
  const scBand = subcoolingC < target.scMin ? "BAIXO" : subcoolingC > target.scMax ? "ALTO" : "IDEAL";
  if (shBand === "IDEAL" && scBand === "IDEAL") {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: "NORMAL",
      headline: "CICLO FRIGORIFICO EQUILIBRADO",
      action: `SH (${superheatC} C) e SC (${subcoolingC} C) dentro dos alvos para ${fluid}.`
    };
  }
  if (shBand === "ALTO" && scBand === "BAIXO") {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: "DEFEITO",
      headline: "FALTA DE FLUIDO REFRIGERANTE (SUBCARGA / VAZAMENTO)",
      action: "SH alto + SC baixo confirma falta de refrigerante. Pressurizar com nitrogenio, corrigir vazamento, fazer vacuo < 500 microns e carregar por balanca."
    };
  }
  if (shBand === "BAIXO" && scBand === "ALTO") {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: "DEFEITO",
      headline: "EXCESSO DE FLUIDO OU CONDENSADOR SUJO / NAO CONDENSAVEIS",
      action: "SH baixo + SC alto indica sobrecarga ou condensacao deficiente. Lavar condensadora e recolher excesso de fluido aos poucos."
    };
  }
  if (shBand === "ALTO" && scBand === "ALTO") {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: "DEFEITO",
      headline: "RESTRICAO NA LINHA DE LIQUIDO OU CAPILAR / EEV",
      action: "SH alto + SC alto: liquido represado no condensador sem passar pela expansao. Checar tubo amassado, filtro secador ou bobina/mecanismo da EEV."
    };
  }
  if (shBand === "BAIXO" && scBand === "BAIXO") {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: "ATENCAO",
      headline: "EXCESSO DE ALIMENTACAO OU BAIXO FLUXO DE AR INTERNO",
      action: "SH baixo + SC baixo: checar limpeza de filtros/turbina, rotacao do ventilador interno ou valvula de expansao travada aberta."
    };
  }
  return {
    evapTempC,
    superheatC,
    condTempC,
    subcoolingC,
    shBand,
    scBand,
    status: "ATENCAO",
    headline: `DESVIO PARCIAL (${shBand} SH / ${scBand} SC)`,
    action: "Verificar limpeza das serpentinas, velocidade dos ventiladores e estabilidade do compressor Inverter antes de alterar a carga."
  };
}

// src/utils/pix.ts
var import_qrcode = __toESM(require_lib(), 1);
function sanitizeAscii(text, maxLen) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 .,-]/g, "").trim().slice(0, maxLen);
}
function tlv(id, value) {
  const len = String(value.length).padStart(2, "0");
  return `${id}${len}${value}`;
}
function crc16Ccitt(payload) {
  let crc = 65535;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 32768) !== 0) {
        crc = (crc << 1 ^ 4129) & 65535;
      } else {
        crc = crc << 1 & 65535;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
function generatePixPayload({
  pixKey,
  merchantName,
  merchantCity,
  amount,
  txid = "CLIMADIAG"
}) {
  const cleanKey = pixKey.trim();
  if (!cleanKey) return "";
  const name = sanitizeAscii(merchantName || "CLIMADIAG PRO", 25) || "CLIMADIAG PRO";
  const city = sanitizeAscii(merchantCity || "SAO PAULO", 15) || "SAO PAULO";
  const cleanTxid = txid.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "CLIMADIAG";
  const merchantAccountInfo = tlv("00", "br.gov.bcb.pix") + tlv("01", cleanKey);
  const parts = [
    tlv("00", "01"),
    tlv("26", merchantAccountInfo),
    tlv("52", "0000"),
    tlv("53", "986"),
    amount > 0 ? tlv("54", amount.toFixed(2)) : "",
    tlv("58", "BR"),
    tlv("59", name),
    tlv("60", city),
    tlv("62", tlv("05", cleanTxid))
  ].join("");
  const payloadWithCrcTag = `${parts}6304`;
  return `${payloadWithCrcTag}${crc16Ccitt(payloadWithCrcTag)}`;
}

// scripts/verify-data.ts
assert.ok(ALL_CARDS.length >= 100, `Expected >= 100 cards, got ${ALL_CARDS.length}`);
var cardIds = new Set(ALL_CARDS.map((c) => c.id));
assert.equal(cardIds.size, ALL_CARDS.length, "Duplicate card IDs found");
for (const blk of DIAGNOSTIC_BLOCKS) {
  const count = ALL_CARDS.filter((c) => c.blockId === blk.id).length;
  assert.ok(count >= 7, `Block ${blk.id} has too few cards: ${count}`);
}
for (const card of ALL_CARDS) {
  assert.ok(card.causes.length >= 2, `Card ${card.id} missing causes`);
  assert.ok(card.steps.length >= 3, `Card ${card.id} missing steps`);
  for (const rule of card.decisionTree) {
    if (rule.linkedCardId) {
      assert.ok(
        CARDS_BY_ID[rule.linkedCardId],
        `Card ${card.id} has broken decisionTree link: ${rule.linkedCardId}`
      );
    }
  }
}
assert.ok(ERROR_CODES.length >= 150, `Expected >= 150 error codes, got ${ERROR_CODES.length}`);
var coveredBrands = new Set(ERROR_CODES.map((e) => e.brand));
for (const b of BRAND_OPTIONS) {
  assert.ok(coveredBrands.has(b), `Missing brand in errorCodes: ${b}`);
}
var notDefectCount = ERROR_CODES.filter((e) => e.isNotADefect).length;
assert.ok(notDefectCount >= 10, `Expected >= 10 isNotADefect codes, got ${notDefectCount}`);
for (const e of ERROR_CODES) {
  assert.ok(
    CARDS_BY_ID[e.linkedCardId],
    `ErrorCode ${e.id} has broken linkedCardId: ${e.linkedCardId}`
  );
}
for (const [nodeId, node] of Object.entries(TRIAGE_NODES)) {
  for (const opt of node.options) {
    if (opt.nextNodeId) {
      assert.ok(TRIAGE_NODES[opt.nextNodeId], `Node ${nodeId} points to missing ${opt.nextNodeId}`);
    }
    if (opt.result) {
      for (const cid of opt.result.cardIds) {
        assert.ok(CARDS_BY_ID[cid], `Triage result at ${nodeId} has broken cardId ${cid}`);
      }
    }
  }
}
assert.equal(calcNtcResistance("10k-type2", 25), 10);
var r35 = calcNtcResistance("10k-type2", 35);
assert.ok(r35 >= 6.45 && r35 <= 6.55, `Expected 10k-type2 @35C ~6.49, got ${r35}`);
assert.ok(Math.abs(satTempToPressure("R-32", 4.4) - 121) <= 0.5);
assert.ok(Math.abs(satTempToPressure("R-410A", 4.4) - 118) <= 0.5);
assert.ok(Math.abs(satTempToPressure("R-22", 4.4) - 68.5) <= 0.5);
var idealCycle = analyzeCycle("R-32", 121, 10, 346, 34);
assert.equal(idealCycle.status, "NORMAL");
var undercharge = analyzeCycle("R-410A", 80, 15, 260, 28);
assert.equal(undercharge.status, "DEFEITO");
var pix = generatePixPayload({
  pixKey: "11999990000",
  merchantName: "ClimaDiag Assist\xEAncia T\xE9cnica",
  merchantCity: "S\xE3o Paulo",
  amount: 350.5,
  txid: "LAUDO1050"
});
assert.ok(pix.startsWith("000201"));
assert.ok(pix.includes("br.gov.bcb.pix"));
assert.ok(pix.includes("5303986"));
assert.ok(pix.includes("5406350.50"));
assert.ok(pix.includes("5802BR"));
var bodyWithoutCrc = pix.slice(0, -4);
var expectedCrc = crc16Ccitt(bodyWithoutCrc);
assert.equal(pix.slice(-4), expectedCrc);
console.log(
  `VERIFY_OK: ${ALL_CARDS.length} cards | ${ERROR_CODES.length} error codes (${notDefectCount} NAO_E_DEFEITO) | ${Object.keys(TRIAGE_NODES).length} triage nodes | 10k@35C=${r35}k | PixCRC=${expectedCrc}`
);
