/*! qrcode, dijkstrajs, MIT license
The MIT License (MIT)

Copyright (c) 2012 Ryan Day

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```
Dijkstra path-finding functions. Adapted from the Dijkstar Python project.

Copyright (C) 2008
  Wyatt Baldwin <self@wyattbaldwin.com>
  All rights reserved

Licensed under the MIT license.

  http://www.opensource.org/licenses/mit-license.php

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
*/
(function(){
'use strict';
const modules={"alignment-pattern":function(module,exports,require){
/**
 * Alignment pattern are fixed reference pattern in defined positions
 * in a matrix symbology, which enables the decode software to re-synchronise
 * the coordinate mapping of the image modules in the event of moderate amounts
 * of distortion of the image.
 *
 * Alignment patterns are present only in QR Code symbols of version 2 or larger
 * and their number depends on the symbol version.
 */

const getSymbolSize = require('utils').getSymbolSize

/**
 * Calculate the row/column coordinates of the center module of each alignment pattern
 * for the specified QR Code version.
 *
 * The alignment patterns are positioned symmetrically on either side of the diagonal
 * running from the top left corner of the symbol to the bottom right corner.
 *
 * Since positions are simmetrical only half of the coordinates are returned.
 * Each item of the array will represent in turn the x and y coordinate.
 * @see {@link getPositions}
 *
 * @param  {Number} version QR Code version
 * @return {Array}          Array of coordinate
 */
exports.getRowColCoords = function getRowColCoords (version) {
  if (version === 1) return []

  const posCount = Math.floor(version / 7) + 2
  const size = getSymbolSize(version)
  const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2
  const positions = [size - 7] // Last coord is always (size - 7)

  for (let i = 1; i < posCount - 1; i++) {
    positions[i] = positions[i - 1] - intervals
  }

  positions.push(6) // First coord is always 6

  return positions.reverse()
}

/**
 * Returns an array containing the positions of each alignment pattern.
 * Each array's element represent the center point of the pattern as (x, y) coordinates
 *
 * Coordinates are calculated expanding the row/column coordinates returned by {@link getRowColCoords}
 * and filtering out the items that overlaps with finder pattern
 *
 * @example
 * For a Version 7 symbol {@link getRowColCoords} returns values 6, 22 and 38.
 * The alignment patterns, therefore, are to be centered on (row, column)
 * positions (6,22), (22,6), (22,22), (22,38), (38,22), (38,38).
 * Note that the coordinates (6,6), (6,38), (38,6) are occupied by finder patterns
 * and are not therefore used for alignment patterns.
 *
 * let pos = getPositions(7)
 * // [[6,22], [22,6], [22,22], [22,38], [38,22], [38,38]]
 *
 * @param  {Number} version QR Code version
 * @return {Array}          Array of coordinates
 */
exports.getPositions = function getPositions (version) {
  const coords = []
  const pos = exports.getRowColCoords(version)
  const posLength = pos.length

  for (let i = 0; i < posLength; i++) {
    for (let j = 0; j < posLength; j++) {
      // Skip if position is occupied by finder patterns
      if ((i === 0 && j === 0) || // top-left
          (i === 0 && j === posLength - 1) || // bottom-left
          (i === posLength - 1 && j === 0)) { // top-right
        continue
      }

      coords.push([pos[i], pos[j]])
    }
  }

  return coords
}
},
"alphanumeric-data":function(module,exports,require){
const Mode = require('mode')

/**
 * Array of characters available in alphanumeric mode
 *
 * As per QR Code specification, to each character
 * is assigned a value from 0 to 44 which in this case coincides
 * with the array index
 *
 * @type {Array}
 */
const ALPHA_NUM_CHARS = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  ' ', '$', '%', '*', '+', '-', '.', '/', ':'
]

function AlphanumericData (data) {
  this.mode = Mode.ALPHANUMERIC
  this.data = data
}

AlphanumericData.getBitsLength = function getBitsLength (length) {
  return 11 * Math.floor(length / 2) + 6 * (length % 2)
}

AlphanumericData.prototype.getLength = function getLength () {
  return this.data.length
}

AlphanumericData.prototype.getBitsLength = function getBitsLength () {
  return AlphanumericData.getBitsLength(this.data.length)
}

AlphanumericData.prototype.write = function write (bitBuffer) {
  let i

  // Input data characters are divided into groups of two characters
  // and encoded as 11-bit binary codes.
  for (i = 0; i + 2 <= this.data.length; i += 2) {
    // The character value of the first character is multiplied by 45
    let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45

    // The character value of the second digit is added to the product
    value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1])

    // The sum is then stored as 11-bit binary number
    bitBuffer.put(value, 11)
  }

  // If the number of input data characters is not a multiple of two,
  // the character value of the final character is encoded as a 6-bit binary number.
  if (this.data.length % 2) {
    bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6)
  }
}

module.exports = AlphanumericData
},
"bit-buffer":function(module,exports,require){
function BitBuffer () {
  this.buffer = []
  this.length = 0
}

BitBuffer.prototype = {

  get: function (index) {
    const bufIndex = Math.floor(index / 8)
    return ((this.buffer[bufIndex] >>> (7 - index % 8)) & 1) === 1
  },

  put: function (num, length) {
    for (let i = 0; i < length; i++) {
      this.putBit(((num >>> (length - i - 1)) & 1) === 1)
    }
  },

  getLengthInBits: function () {
    return this.length
  },

  putBit: function (bit) {
    const bufIndex = Math.floor(this.length / 8)
    if (this.buffer.length <= bufIndex) {
      this.buffer.push(0)
    }

    if (bit) {
      this.buffer[bufIndex] |= (0x80 >>> (this.length % 8))
    }

    this.length++
  }
}

module.exports = BitBuffer
},
"bit-matrix":function(module,exports,require){
/**
 * Helper class to handle QR Code symbol modules
 *
 * @param {Number} size Symbol size
 */
function BitMatrix (size) {
  if (!size || size < 1) {
    throw new Error('BitMatrix size must be defined and greater than 0')
  }

  this.size = size
  this.data = new Uint8Array(size * size)
  this.reservedBit = new Uint8Array(size * size)
}

/**
 * Set bit value at specified location
 * If reserved flag is set, this bit will be ignored during masking process
 *
 * @param {Number}  row
 * @param {Number}  col
 * @param {Boolean} value
 * @param {Boolean} reserved
 */
BitMatrix.prototype.set = function (row, col, value, reserved) {
  const index = row * this.size + col
  this.data[index] = value
  if (reserved) this.reservedBit[index] = true
}

/**
 * Returns bit value at specified location
 *
 * @param  {Number}  row
 * @param  {Number}  col
 * @return {Boolean}
 */
BitMatrix.prototype.get = function (row, col) {
  return this.data[row * this.size + col]
}

/**
 * Applies xor operator at specified location
 * (used during masking process)
 *
 * @param {Number}  row
 * @param {Number}  col
 * @param {Boolean} value
 */
BitMatrix.prototype.xor = function (row, col, value) {
  this.data[row * this.size + col] ^= value
}

/**
 * Check if bit at specified location is reserved
 *
 * @param {Number}   row
 * @param {Number}   col
 * @return {Boolean}
 */
BitMatrix.prototype.isReserved = function (row, col) {
  return this.reservedBit[row * this.size + col]
}

module.exports = BitMatrix
},
"byte-data":function(module,exports,require){
const Mode = require('mode')

function ByteData (data) {
  this.mode = Mode.BYTE
  if (typeof (data) === 'string') {
    this.data = new TextEncoder().encode(data)
  } else {
    this.data = new Uint8Array(data)
  }
}

ByteData.getBitsLength = function getBitsLength (length) {
  return length * 8
}

ByteData.prototype.getLength = function getLength () {
  return this.data.length
}

ByteData.prototype.getBitsLength = function getBitsLength () {
  return ByteData.getBitsLength(this.data.length)
}

ByteData.prototype.write = function (bitBuffer) {
  for (let i = 0, l = this.data.length; i < l; i++) {
    bitBuffer.put(this.data[i], 8)
  }
}

module.exports = ByteData
},
"error-correction-code":function(module,exports,require){
const ECLevel = require('error-correction-level')

const EC_BLOCKS_TABLE = [
// L  M  Q  H
  1, 1, 1, 1,
  1, 1, 1, 1,
  1, 1, 2, 2,
  1, 2, 2, 4,
  1, 2, 4, 4,
  2, 4, 4, 4,
  2, 4, 6, 5,
  2, 4, 6, 6,
  2, 5, 8, 8,
  4, 5, 8, 8,
  4, 5, 8, 11,
  4, 8, 10, 11,
  4, 9, 12, 16,
  4, 9, 16, 16,
  6, 10, 12, 18,
  6, 10, 17, 16,
  6, 11, 16, 19,
  6, 13, 18, 21,
  7, 14, 21, 25,
  8, 16, 20, 25,
  8, 17, 23, 25,
  9, 17, 23, 34,
  9, 18, 25, 30,
  10, 20, 27, 32,
  12, 21, 29, 35,
  12, 23, 34, 37,
  12, 25, 34, 40,
  13, 26, 35, 42,
  14, 28, 38, 45,
  15, 29, 40, 48,
  16, 31, 43, 51,
  17, 33, 45, 54,
  18, 35, 48, 57,
  19, 37, 51, 60,
  19, 38, 53, 63,
  20, 40, 56, 66,
  21, 43, 59, 70,
  22, 45, 62, 74,
  24, 47, 65, 77,
  25, 49, 68, 81
]

const EC_CODEWORDS_TABLE = [
// L  M  Q  H
  7, 10, 13, 17,
  10, 16, 22, 28,
  15, 26, 36, 44,
  20, 36, 52, 64,
  26, 48, 72, 88,
  36, 64, 96, 112,
  40, 72, 108, 130,
  48, 88, 132, 156,
  60, 110, 160, 192,
  72, 130, 192, 224,
  80, 150, 224, 264,
  96, 176, 260, 308,
  104, 198, 288, 352,
  120, 216, 320, 384,
  132, 240, 360, 432,
  144, 280, 408, 480,
  168, 308, 448, 532,
  180, 338, 504, 588,
  196, 364, 546, 650,
  224, 416, 600, 700,
  224, 442, 644, 750,
  252, 476, 690, 816,
  270, 504, 750, 900,
  300, 560, 810, 960,
  312, 588, 870, 1050,
  336, 644, 952, 1110,
  360, 700, 1020, 1200,
  390, 728, 1050, 1260,
  420, 784, 1140, 1350,
  450, 812, 1200, 1440,
  480, 868, 1290, 1530,
  510, 924, 1350, 1620,
  540, 980, 1440, 1710,
  570, 1036, 1530, 1800,
  570, 1064, 1590, 1890,
  600, 1120, 1680, 1980,
  630, 1204, 1770, 2100,
  660, 1260, 1860, 2220,
  720, 1316, 1950, 2310,
  750, 1372, 2040, 2430
]

/**
 * Returns the number of error correction block that the QR Code should contain
 * for the specified version and error correction level.
 *
 * @param  {Number} version              QR Code version
 * @param  {Number} errorCorrectionLevel Error correction level
 * @return {Number}                      Number of error correction blocks
 */
exports.getBlocksCount = function getBlocksCount (version, errorCorrectionLevel) {
  switch (errorCorrectionLevel) {
    case ECLevel.L:
      return EC_BLOCKS_TABLE[(version - 1) * 4 + 0]
    case ECLevel.M:
      return EC_BLOCKS_TABLE[(version - 1) * 4 + 1]
    case ECLevel.Q:
      return EC_BLOCKS_TABLE[(version - 1) * 4 + 2]
    case ECLevel.H:
      return EC_BLOCKS_TABLE[(version - 1) * 4 + 3]
    default:
      return undefined
  }
}

/**
 * Returns the number of error correction codewords to use for the specified
 * version and error correction level.
 *
 * @param  {Number} version              QR Code version
 * @param  {Number} errorCorrectionLevel Error correction level
 * @return {Number}                      Number of error correction codewords
 */
exports.getTotalCodewordsCount = function getTotalCodewordsCount (version, errorCorrectionLevel) {
  switch (errorCorrectionLevel) {
    case ECLevel.L:
      return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0]
    case ECLevel.M:
      return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1]
    case ECLevel.Q:
      return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2]
    case ECLevel.H:
      return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3]
    default:
      return undefined
  }
}
},
"error-correction-level":function(module,exports,require){
exports.L = { bit: 1 }
exports.M = { bit: 0 }
exports.Q = { bit: 3 }
exports.H = { bit: 2 }

function fromString (string) {
  if (typeof string !== 'string') {
    throw new Error('Param is not a string')
  }

  const lcStr = string.toLowerCase()

  switch (lcStr) {
    case 'l':
    case 'low':
      return exports.L

    case 'm':
    case 'medium':
      return exports.M

    case 'q':
    case 'quartile':
      return exports.Q

    case 'h':
    case 'high':
      return exports.H

    default:
      throw new Error('Unknown EC Level: ' + string)
  }
}

exports.isValid = function isValid (level) {
  return level && typeof level.bit !== 'undefined' &&
    level.bit >= 0 && level.bit < 4
}

exports.from = function from (value, defaultValue) {
  if (exports.isValid(value)) {
    return value
  }

  try {
    return fromString(value)
  } catch (e) {
    return defaultValue
  }
}
},
"finder-pattern":function(module,exports,require){
const getSymbolSize = require('utils').getSymbolSize
const FINDER_PATTERN_SIZE = 7

/**
 * Returns an array containing the positions of each finder pattern.
 * Each array's element represent the top-left point of the pattern as (x, y) coordinates
 *
 * @param  {Number} version QR Code version
 * @return {Array}          Array of coordinates
 */
exports.getPositions = function getPositions (version) {
  const size = getSymbolSize(version)

  return [
    // top-left
    [0, 0],
    // top-right
    [size - FINDER_PATTERN_SIZE, 0],
    // bottom-left
    [0, size - FINDER_PATTERN_SIZE]
  ]
}
},
"format-info":function(module,exports,require){
const Utils = require('utils')

const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0)
const G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1)
const G15_BCH = Utils.getBCHDigit(G15)

/**
 * Returns format information with relative error correction bits
 *
 * The format information is a 15-bit sequence containing 5 data bits,
 * with 10 error correction bits calculated using the (15, 5) BCH code.
 *
 * @param  {Number} errorCorrectionLevel Error correction level
 * @param  {Number} mask                 Mask pattern
 * @return {Number}                      Encoded format information bits
 */
exports.getEncodedBits = function getEncodedBits (errorCorrectionLevel, mask) {
  const data = ((errorCorrectionLevel.bit << 3) | mask)
  let d = data << 10

  while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
    d ^= (G15 << (Utils.getBCHDigit(d) - G15_BCH))
  }

  // xor final data with mask pattern in order to ensure that
  // no combination of Error Correction Level and data mask pattern
  // will result in an all-zero data string
  return ((data << 10) | d) ^ G15_MASK
}
},
"galois-field":function(module,exports,require){
const EXP_TABLE = new Uint8Array(512)
const LOG_TABLE = new Uint8Array(256)
/**
 * Precompute the log and anti-log tables for faster computation later
 *
 * For each possible value in the galois field 2^8, we will pre-compute
 * the logarithm and anti-logarithm (exponential) of this value
 *
 * ref {@link https://en.wikiversity.org/wiki/Reed%E2%80%93Solomon_codes_for_coders#Introduction_to_mathematical_fields}
 */
;(function initTables () {
  let x = 1
  for (let i = 0; i < 255; i++) {
    EXP_TABLE[i] = x
    LOG_TABLE[x] = i

    x <<= 1 // multiply by 2

    // The QR code specification says to use byte-wise modulo 100011101 arithmetic.
    // This means that when a number is 256 or larger, it should be XORed with 0x11D.
    if (x & 0x100) { // similar to x >= 256, but a lot faster (because 0x100 == 256)
      x ^= 0x11D
    }
  }

  // Optimization: double the size of the anti-log table so that we don't need to mod 255 to
  // stay inside the bounds (because we will mainly use this table for the multiplication of
  // two GF numbers, no more).
  // @see {@link mul}
  for (let i = 255; i < 512; i++) {
    EXP_TABLE[i] = EXP_TABLE[i - 255]
  }
}())

/**
 * Returns log value of n inside Galois Field
 *
 * @param  {Number} n
 * @return {Number}
 */
exports.log = function log (n) {
  if (n < 1) throw new Error('log(' + n + ')')
  return LOG_TABLE[n]
}

/**
 * Returns anti-log value of n inside Galois Field
 *
 * @param  {Number} n
 * @return {Number}
 */
exports.exp = function exp (n) {
  return EXP_TABLE[n]
}

/**
 * Multiplies two number inside Galois Field
 *
 * @param  {Number} x
 * @param  {Number} y
 * @return {Number}
 */
exports.mul = function mul (x, y) {
  if (x === 0 || y === 0) return 0

  // should be EXP_TABLE[(LOG_TABLE[x] + LOG_TABLE[y]) % 255] if EXP_TABLE wasn't oversized
  // @see {@link initTables}
  return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]]
}
},
"kanji-data":function(module,exports,require){
const Mode = require('mode')
const Utils = require('utils')

function KanjiData (data) {
  this.mode = Mode.KANJI
  this.data = data
}

KanjiData.getBitsLength = function getBitsLength (length) {
  return length * 13
}

KanjiData.prototype.getLength = function getLength () {
  return this.data.length
}

KanjiData.prototype.getBitsLength = function getBitsLength () {
  return KanjiData.getBitsLength(this.data.length)
}

KanjiData.prototype.write = function (bitBuffer) {
  let i

  // In the Shift JIS system, Kanji characters are represented by a two byte combination.
  // These byte values are shifted from the JIS X 0208 values.
  // JIS X 0208 gives details of the shift coded representation.
  for (i = 0; i < this.data.length; i++) {
    let value = Utils.toSJIS(this.data[i])

    // For characters with Shift JIS values from 0x8140 to 0x9FFC:
    if (value >= 0x8140 && value <= 0x9FFC) {
      // Subtract 0x8140 from Shift JIS value
      value -= 0x8140

    // For characters with Shift JIS values from 0xE040 to 0xEBBF
    } else if (value >= 0xE040 && value <= 0xEBBF) {
      // Subtract 0xC140 from Shift JIS value
      value -= 0xC140
    } else {
      throw new Error(
        'Invalid SJIS character: ' + this.data[i] + '\n' +
        'Make sure your charset is UTF-8')
    }

    // Multiply most significant byte of result by 0xC0
    // and add least significant byte to product
    value = (((value >>> 8) & 0xff) * 0xC0) + (value & 0xff)

    // Convert result to a 13-bit binary string
    bitBuffer.put(value, 13)
  }
}

module.exports = KanjiData
},
"mask-pattern":function(module,exports,require){
/**
 * Data mask pattern reference
 * @type {Object}
 */
exports.Patterns = {
  PATTERN000: 0,
  PATTERN001: 1,
  PATTERN010: 2,
  PATTERN011: 3,
  PATTERN100: 4,
  PATTERN101: 5,
  PATTERN110: 6,
  PATTERN111: 7
}

/**
 * Weighted penalty scores for the undesirable features
 * @type {Object}
 */
const PenaltyScores = {
  N1: 3,
  N2: 3,
  N3: 40,
  N4: 10
}

/**
 * Check if mask pattern value is valid
 *
 * @param  {Number}  mask    Mask pattern
 * @return {Boolean}         true if valid, false otherwise
 */
exports.isValid = function isValid (mask) {
  return mask != null && mask !== '' && !isNaN(mask) && mask >= 0 && mask <= 7
}

/**
 * Returns mask pattern from a value.
 * If value is not valid, returns undefined
 *
 * @param  {Number|String} value        Mask pattern value
 * @return {Number}                     Valid mask pattern or undefined
 */
exports.from = function from (value) {
  return exports.isValid(value) ? parseInt(value, 10) : undefined
}

/**
* Find adjacent modules in row/column with the same color
* and assign a penalty value.
*
* Points: N1 + i
* i is the amount by which the number of adjacent modules of the same color exceeds 5
*/
exports.getPenaltyN1 = function getPenaltyN1 (data) {
  const size = data.size
  let points = 0
  let sameCountCol = 0
  let sameCountRow = 0
  let lastCol = null
  let lastRow = null

  for (let row = 0; row < size; row++) {
    sameCountCol = sameCountRow = 0
    lastCol = lastRow = null

    for (let col = 0; col < size; col++) {
      let module = data.get(row, col)
      if (module === lastCol) {
        sameCountCol++
      } else {
        if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5)
        lastCol = module
        sameCountCol = 1
      }

      module = data.get(col, row)
      if (module === lastRow) {
        sameCountRow++
      } else {
        if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5)
        lastRow = module
        sameCountRow = 1
      }
    }

    if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5)
    if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5)
  }

  return points
}

/**
 * Find 2x2 blocks with the same color and assign a penalty value
 *
 * Points: N2 * (m - 1) * (n - 1)
 */
exports.getPenaltyN2 = function getPenaltyN2 (data) {
  const size = data.size
  let points = 0

  for (let row = 0; row < size - 1; row++) {
    for (let col = 0; col < size - 1; col++) {
      const last = data.get(row, col) +
        data.get(row, col + 1) +
        data.get(row + 1, col) +
        data.get(row + 1, col + 1)

      if (last === 4 || last === 0) points++
    }
  }

  return points * PenaltyScores.N2
}

/**
 * Find 1:1:3:1:1 ratio (dark:light:dark:light:dark) pattern in row/column,
 * preceded or followed by light area 4 modules wide
 *
 * Points: N3 * number of pattern found
 */
exports.getPenaltyN3 = function getPenaltyN3 (data) {
  const size = data.size
  let points = 0
  let bitsCol = 0
  let bitsRow = 0

  for (let row = 0; row < size; row++) {
    bitsCol = bitsRow = 0
    for (let col = 0; col < size; col++) {
      bitsCol = ((bitsCol << 1) & 0x7FF) | data.get(row, col)
      if (col >= 10 && (bitsCol === 0x5D0 || bitsCol === 0x05D)) points++

      bitsRow = ((bitsRow << 1) & 0x7FF) | data.get(col, row)
      if (col >= 10 && (bitsRow === 0x5D0 || bitsRow === 0x05D)) points++
    }
  }

  return points * PenaltyScores.N3
}

/**
 * Calculate proportion of dark modules in entire symbol
 *
 * Points: N4 * k
 *
 * k is the rating of the deviation of the proportion of dark modules
 * in the symbol from 50% in steps of 5%
 */
exports.getPenaltyN4 = function getPenaltyN4 (data) {
  let darkCount = 0
  const modulesCount = data.data.length

  for (let i = 0; i < modulesCount; i++) darkCount += data.data[i]

  const k = Math.abs(Math.ceil((darkCount * 100 / modulesCount) / 5) - 10)

  return k * PenaltyScores.N4
}

/**
 * Return mask value at given position
 *
 * @param  {Number} maskPattern Pattern reference value
 * @param  {Number} i           Row
 * @param  {Number} j           Column
 * @return {Boolean}            Mask value
 */
function getMaskAt (maskPattern, i, j) {
  switch (maskPattern) {
    case exports.Patterns.PATTERN000: return (i + j) % 2 === 0
    case exports.Patterns.PATTERN001: return i % 2 === 0
    case exports.Patterns.PATTERN010: return j % 3 === 0
    case exports.Patterns.PATTERN011: return (i + j) % 3 === 0
    case exports.Patterns.PATTERN100: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0
    case exports.Patterns.PATTERN101: return (i * j) % 2 + (i * j) % 3 === 0
    case exports.Patterns.PATTERN110: return ((i * j) % 2 + (i * j) % 3) % 2 === 0
    case exports.Patterns.PATTERN111: return ((i * j) % 3 + (i + j) % 2) % 2 === 0

    default: throw new Error('bad maskPattern:' + maskPattern)
  }
}

/**
 * Apply a mask pattern to a BitMatrix
 *
 * @param  {Number}    pattern Pattern reference number
 * @param  {BitMatrix} data    BitMatrix data
 */
exports.applyMask = function applyMask (pattern, data) {
  const size = data.size

  for (let col = 0; col < size; col++) {
    for (let row = 0; row < size; row++) {
      if (data.isReserved(row, col)) continue
      data.xor(row, col, getMaskAt(pattern, row, col))
    }
  }
}

/**
 * Returns the best mask pattern for data
 *
 * @param  {BitMatrix} data
 * @return {Number} Mask pattern reference number
 */
exports.getBestMask = function getBestMask (data, setupFormatFunc) {
  const numPatterns = Object.keys(exports.Patterns).length
  let bestPattern = 0
  let lowerPenalty = Infinity

  for (let p = 0; p < numPatterns; p++) {
    setupFormatFunc(p)
    exports.applyMask(p, data)

    // Calculate penalty
    const penalty =
      exports.getPenaltyN1(data) +
      exports.getPenaltyN2(data) +
      exports.getPenaltyN3(data) +
      exports.getPenaltyN4(data)

    // Undo previously applied mask
    exports.applyMask(p, data)

    if (penalty < lowerPenalty) {
      lowerPenalty = penalty
      bestPattern = p
    }
  }

  return bestPattern
}
},
"mode":function(module,exports,require){
const VersionCheck = require('version-check')
const Regex = require('regex')

/**
 * Numeric mode encodes data from the decimal digit set (0 - 9)
 * (byte values 30HEX to 39HEX).
 * Normally, 3 data characters are represented by 10 bits.
 *
 * @type {Object}
 */
exports.NUMERIC = {
  id: 'Numeric',
  bit: 1 << 0,
  ccBits: [10, 12, 14]
}

/**
 * Alphanumeric mode encodes data from a set of 45 characters,
 * i.e. 10 numeric digits (0 - 9),
 *      26 alphabetic characters (A - Z),
 *   and 9 symbols (SP, $, %, *, +, -, ., /, :).
 * Normally, two input characters are represented by 11 bits.
 *
 * @type {Object}
 */
exports.ALPHANUMERIC = {
  id: 'Alphanumeric',
  bit: 1 << 1,
  ccBits: [9, 11, 13]
}

/**
 * In byte mode, data is encoded at 8 bits per character.
 *
 * @type {Object}
 */
exports.BYTE = {
  id: 'Byte',
  bit: 1 << 2,
  ccBits: [8, 16, 16]
}

/**
 * The Kanji mode efficiently encodes Kanji characters in accordance with
 * the Shift JIS system based on JIS X 0208.
 * The Shift JIS values are shifted from the JIS X 0208 values.
 * JIS X 0208 gives details of the shift coded representation.
 * Each two-byte character value is compacted to a 13-bit binary codeword.
 *
 * @type {Object}
 */
exports.KANJI = {
  id: 'Kanji',
  bit: 1 << 3,
  ccBits: [8, 10, 12]
}

/**
 * Mixed mode will contain a sequences of data in a combination of any of
 * the modes described above
 *
 * @type {Object}
 */
exports.MIXED = {
  bit: -1
}

/**
 * Returns the number of bits needed to store the data length
 * according to QR Code specifications.
 *
 * @param  {Mode}   mode    Data mode
 * @param  {Number} version QR Code version
 * @return {Number}         Number of bits
 */
exports.getCharCountIndicator = function getCharCountIndicator (mode, version) {
  if (!mode.ccBits) throw new Error('Invalid mode: ' + mode)

  if (!VersionCheck.isValid(version)) {
    throw new Error('Invalid version: ' + version)
  }

  if (version >= 1 && version < 10) return mode.ccBits[0]
  else if (version < 27) return mode.ccBits[1]
  return mode.ccBits[2]
}

/**
 * Returns the most efficient mode to store the specified data
 *
 * @param  {String} dataStr Input data string
 * @return {Mode}           Best mode
 */
exports.getBestModeForData = function getBestModeForData (dataStr) {
  if (Regex.testNumeric(dataStr)) return exports.NUMERIC
  else if (Regex.testAlphanumeric(dataStr)) return exports.ALPHANUMERIC
  else if (Regex.testKanji(dataStr)) return exports.KANJI
  else return exports.BYTE
}

/**
 * Return mode name as string
 *
 * @param {Mode} mode Mode object
 * @returns {String}  Mode name
 */
exports.toString = function toString (mode) {
  if (mode && mode.id) return mode.id
  throw new Error('Invalid mode')
}

/**
 * Check if input param is a valid mode object
 *
 * @param   {Mode}    mode Mode object
 * @returns {Boolean} True if valid mode, false otherwise
 */
exports.isValid = function isValid (mode) {
  return mode && mode.bit && mode.ccBits
}

/**
 * Get mode object from its name
 *
 * @param   {String} string Mode name
 * @returns {Mode}          Mode object
 */
function fromString (string) {
  if (typeof string !== 'string') {
    throw new Error('Param is not a string')
  }

  const lcStr = string.toLowerCase()

  switch (lcStr) {
    case 'numeric':
      return exports.NUMERIC
    case 'alphanumeric':
      return exports.ALPHANUMERIC
    case 'kanji':
      return exports.KANJI
    case 'byte':
      return exports.BYTE
    default:
      throw new Error('Unknown mode: ' + string)
  }
}

/**
 * Returns mode from a value.
 * If value is not a valid mode, returns defaultValue
 *
 * @param  {Mode|String} value        Encoding mode
 * @param  {Mode}        defaultValue Fallback value
 * @return {Mode}                     Encoding mode
 */
exports.from = function from (value, defaultValue) {
  if (exports.isValid(value)) {
    return value
  }

  try {
    return fromString(value)
  } catch (e) {
    return defaultValue
  }
}
},
"numeric-data":function(module,exports,require){
const Mode = require('mode')

function NumericData (data) {
  this.mode = Mode.NUMERIC
  this.data = data.toString()
}

NumericData.getBitsLength = function getBitsLength (length) {
  return 10 * Math.floor(length / 3) + ((length % 3) ? ((length % 3) * 3 + 1) : 0)
}

NumericData.prototype.getLength = function getLength () {
  return this.data.length
}

NumericData.prototype.getBitsLength = function getBitsLength () {
  return NumericData.getBitsLength(this.data.length)
}

NumericData.prototype.write = function write (bitBuffer) {
  let i, group, value

  // The input data string is divided into groups of three digits,
  // and each group is converted to its 10-bit binary equivalent.
  for (i = 0; i + 3 <= this.data.length; i += 3) {
    group = this.data.substr(i, 3)
    value = parseInt(group, 10)

    bitBuffer.put(value, 10)
  }

  // If the number of input digits is not an exact multiple of three,
  // the final one or two digits are converted to 4 or 7 bits respectively.
  const remainingNum = this.data.length - i
  if (remainingNum > 0) {
    group = this.data.substr(i)
    value = parseInt(group, 10)

    bitBuffer.put(value, remainingNum * 3 + 1)
  }
}

module.exports = NumericData
},
"polynomial":function(module,exports,require){
const GF = require('galois-field')

/**
 * Multiplies two polynomials inside Galois Field
 *
 * @param  {Uint8Array} p1 Polynomial
 * @param  {Uint8Array} p2 Polynomial
 * @return {Uint8Array}    Product of p1 and p2
 */
exports.mul = function mul (p1, p2) {
  const coeff = new Uint8Array(p1.length + p2.length - 1)

  for (let i = 0; i < p1.length; i++) {
    for (let j = 0; j < p2.length; j++) {
      coeff[i + j] ^= GF.mul(p1[i], p2[j])
    }
  }

  return coeff
}

/**
 * Calculate the remainder of polynomials division
 *
 * @param  {Uint8Array} divident Polynomial
 * @param  {Uint8Array} divisor  Polynomial
 * @return {Uint8Array}          Remainder
 */
exports.mod = function mod (divident, divisor) {
  let result = new Uint8Array(divident)

  while ((result.length - divisor.length) >= 0) {
    const coeff = result[0]

    for (let i = 0; i < divisor.length; i++) {
      result[i] ^= GF.mul(divisor[i], coeff)
    }

    // remove all zeros from buffer head
    let offset = 0
    while (offset < result.length && result[offset] === 0) offset++
    result = result.slice(offset)
  }

  return result
}

/**
 * Generate an irreducible generator polynomial of specified degree
 * (used by Reed-Solomon encoder)
 *
 * @param  {Number} degree Degree of the generator polynomial
 * @return {Uint8Array}    Buffer containing polynomial coefficients
 */
exports.generateECPolynomial = function generateECPolynomial (degree) {
  let poly = new Uint8Array([1])
  for (let i = 0; i < degree; i++) {
    poly = exports.mul(poly, new Uint8Array([1, GF.exp(i)]))
  }

  return poly
}
},
"qrcode":function(module,exports,require){
const Utils = require('utils')
const ECLevel = require('error-correction-level')
const BitBuffer = require('bit-buffer')
const BitMatrix = require('bit-matrix')
const AlignmentPattern = require('alignment-pattern')
const FinderPattern = require('finder-pattern')
const MaskPattern = require('mask-pattern')
const ECCode = require('error-correction-code')
const ReedSolomonEncoder = require('reed-solomon-encoder')
const Version = require('version')
const FormatInfo = require('format-info')
const Mode = require('mode')
const Segments = require('segments')

/**
 * QRCode for JavaScript
 *
 * modified by Ryan Day for nodejs support
 * Copyright (c) 2011 Ryan Day
 *
 * Licensed under the MIT license:
 *   http://www.opensource.org/licenses/mit-license.php
 *
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
*/

/**
 * Add finder patterns bits to matrix
 *
 * @param  {BitMatrix} matrix  Modules matrix
 * @param  {Number}    version QR Code version
 */
function setupFinderPattern (matrix, version) {
  const size = matrix.size
  const pos = FinderPattern.getPositions(version)

  for (let i = 0; i < pos.length; i++) {
    const row = pos[i][0]
    const col = pos[i][1]

    for (let r = -1; r <= 7; r++) {
      if (row + r <= -1 || size <= row + r) continue

      for (let c = -1; c <= 7; c++) {
        if (col + c <= -1 || size <= col + c) continue

        if ((r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
          (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)) {
          matrix.set(row + r, col + c, true, true)
        } else {
          matrix.set(row + r, col + c, false, true)
        }
      }
    }
  }
}

/**
 * Add timing pattern bits to matrix
 *
 * Note: this function must be called before {@link setupAlignmentPattern}
 *
 * @param  {BitMatrix} matrix Modules matrix
 */
function setupTimingPattern (matrix) {
  const size = matrix.size

  for (let r = 8; r < size - 8; r++) {
    const value = r % 2 === 0
    matrix.set(r, 6, value, true)
    matrix.set(6, r, value, true)
  }
}

/**
 * Add alignment patterns bits to matrix
 *
 * Note: this function must be called after {@link setupTimingPattern}
 *
 * @param  {BitMatrix} matrix  Modules matrix
 * @param  {Number}    version QR Code version
 */
function setupAlignmentPattern (matrix, version) {
  const pos = AlignmentPattern.getPositions(version)

  for (let i = 0; i < pos.length; i++) {
    const row = pos[i][0]
    const col = pos[i][1]

    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        if (r === -2 || r === 2 || c === -2 || c === 2 ||
          (r === 0 && c === 0)) {
          matrix.set(row + r, col + c, true, true)
        } else {
          matrix.set(row + r, col + c, false, true)
        }
      }
    }
  }
}

/**
 * Add version info bits to matrix
 *
 * @param  {BitMatrix} matrix  Modules matrix
 * @param  {Number}    version QR Code version
 */
function setupVersionInfo (matrix, version) {
  const size = matrix.size
  const bits = Version.getEncodedBits(version)
  let row, col, mod

  for (let i = 0; i < 18; i++) {
    row = Math.floor(i / 3)
    col = i % 3 + size - 8 - 3
    mod = ((bits >> i) & 1) === 1

    matrix.set(row, col, mod, true)
    matrix.set(col, row, mod, true)
  }
}

/**
 * Add format info bits to matrix
 *
 * @param  {BitMatrix} matrix               Modules matrix
 * @param  {ErrorCorrectionLevel}    errorCorrectionLevel Error correction level
 * @param  {Number}    maskPattern          Mask pattern reference value
 */
function setupFormatInfo (matrix, errorCorrectionLevel, maskPattern) {
  const size = matrix.size
  const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern)
  let i, mod

  for (i = 0; i < 15; i++) {
    mod = ((bits >> i) & 1) === 1

    // vertical
    if (i < 6) {
      matrix.set(i, 8, mod, true)
    } else if (i < 8) {
      matrix.set(i + 1, 8, mod, true)
    } else {
      matrix.set(size - 15 + i, 8, mod, true)
    }

    // horizontal
    if (i < 8) {
      matrix.set(8, size - i - 1, mod, true)
    } else if (i < 9) {
      matrix.set(8, 15 - i - 1 + 1, mod, true)
    } else {
      matrix.set(8, 15 - i - 1, mod, true)
    }
  }

  // fixed module
  matrix.set(size - 8, 8, 1, true)
}

/**
 * Add encoded data bits to matrix
 *
 * @param  {BitMatrix}  matrix Modules matrix
 * @param  {Uint8Array} data   Data codewords
 */
function setupData (matrix, data) {
  const size = matrix.size
  let inc = -1
  let row = size - 1
  let bitIndex = 7
  let byteIndex = 0

  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--

    while (true) {
      for (let c = 0; c < 2; c++) {
        if (!matrix.isReserved(row, col - c)) {
          let dark = false

          if (byteIndex < data.length) {
            dark = (((data[byteIndex] >>> bitIndex) & 1) === 1)
          }

          matrix.set(row, col - c, dark)
          bitIndex--

          if (bitIndex === -1) {
            byteIndex++
            bitIndex = 7
          }
        }
      }

      row += inc

      if (row < 0 || size <= row) {
        row -= inc
        inc = -inc
        break
      }
    }
  }
}

/**
 * Create encoded codewords from data input
 *
 * @param  {Number}   version              QR Code version
 * @param  {ErrorCorrectionLevel}   errorCorrectionLevel Error correction level
 * @param  {ByteData} data                 Data input
 * @return {Uint8Array}                    Buffer containing encoded codewords
 */
function createData (version, errorCorrectionLevel, segments) {
  // Prepare data buffer
  const buffer = new BitBuffer()

  segments.forEach(function (data) {
    // prefix data with mode indicator (4 bits)
    buffer.put(data.mode.bit, 4)

    // Prefix data with character count indicator.
    // The character count indicator is a string of bits that represents the
    // number of characters that are being encoded.
    // The character count indicator must be placed after the mode indicator
    // and must be a certain number of bits long, depending on the QR version
    // and data mode
    // @see {@link Mode.getCharCountIndicator}.
    buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version))

    // add binary data sequence to buffer
    data.write(buffer)
  })

  // Calculate required number of bits
  const totalCodewords = Utils.getSymbolTotalCodewords(version)
  const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel)
  const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8

  // Add a terminator.
  // If the bit string is shorter than the total number of required bits,
  // a terminator of up to four 0s must be added to the right side of the string.
  // If the bit string is more than four bits shorter than the required number of bits,
  // add four 0s to the end.
  if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
    buffer.put(0, 4)
  }

  // If the bit string is fewer than four bits shorter, add only the number of 0s that
  // are needed to reach the required number of bits.

  // After adding the terminator, if the number of bits in the string is not a multiple of 8,
  // pad the string on the right with 0s to make the string's length a multiple of 8.
  while (buffer.getLengthInBits() % 8 !== 0) {
    buffer.putBit(0)
  }

  // Add pad bytes if the string is still shorter than the total number of required bits.
  // Extend the buffer to fill the data capacity of the symbol corresponding to
  // the Version and Error Correction Level by adding the Pad Codewords 11101100 (0xEC)
  // and 00010001 (0x11) alternately.
  const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8
  for (let i = 0; i < remainingByte; i++) {
    buffer.put(i % 2 ? 0x11 : 0xEC, 8)
  }

  return createCodewords(buffer, version, errorCorrectionLevel)
}

/**
 * Encode input data with Reed-Solomon and return codewords with
 * relative error correction bits
 *
 * @param  {BitBuffer} bitBuffer            Data to encode
 * @param  {Number}    version              QR Code version
 * @param  {ErrorCorrectionLevel} errorCorrectionLevel Error correction level
 * @return {Uint8Array}                     Buffer containing encoded codewords
 */
function createCodewords (bitBuffer, version, errorCorrectionLevel) {
  // Total codewords for this QR code version (Data + Error correction)
  const totalCodewords = Utils.getSymbolTotalCodewords(version)

  // Total number of error correction codewords
  const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel)

  // Total number of data codewords
  const dataTotalCodewords = totalCodewords - ecTotalCodewords

  // Total number of blocks
  const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel)

  // Calculate how many blocks each group should contain
  const blocksInGroup2 = totalCodewords % ecTotalBlocks
  const blocksInGroup1 = ecTotalBlocks - blocksInGroup2

  const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks)

  const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks)
  const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1

  // Number of EC codewords is the same for both groups
  const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1

  // Initialize a Reed-Solomon encoder with a generator polynomial of degree ecCount
  const rs = new ReedSolomonEncoder(ecCount)

  let offset = 0
  const dcData = new Array(ecTotalBlocks)
  const ecData = new Array(ecTotalBlocks)
  let maxDataSize = 0
  const buffer = new Uint8Array(bitBuffer.buffer)

  // Divide the buffer into the required number of blocks
  for (let b = 0; b < ecTotalBlocks; b++) {
    const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2

    // extract a block of data from buffer
    dcData[b] = buffer.slice(offset, offset + dataSize)

    // Calculate EC codewords for this data block
    ecData[b] = rs.encode(dcData[b])

    offset += dataSize
    maxDataSize = Math.max(maxDataSize, dataSize)
  }

  // Create final data
  // Interleave the data and error correction codewords from each block
  const data = new Uint8Array(totalCodewords)
  let index = 0
  let i, r

  // Add data codewords
  for (i = 0; i < maxDataSize; i++) {
    for (r = 0; r < ecTotalBlocks; r++) {
      if (i < dcData[r].length) {
        data[index++] = dcData[r][i]
      }
    }
  }

  // Apped EC codewords
  for (i = 0; i < ecCount; i++) {
    for (r = 0; r < ecTotalBlocks; r++) {
      data[index++] = ecData[r][i]
    }
  }

  return data
}

/**
 * Build QR Code symbol
 *
 * @param  {String} data                 Input string
 * @param  {Number} version              QR Code version
 * @param  {ErrorCorretionLevel} errorCorrectionLevel Error level
 * @param  {MaskPattern} maskPattern     Mask pattern
 * @return {Object}                      Object containing symbol data
 */
function createSymbol (data, version, errorCorrectionLevel, maskPattern) {
  let segments

  if (Array.isArray(data)) {
    segments = Segments.fromArray(data)
  } else if (typeof data === 'string') {
    let estimatedVersion = version

    if (!estimatedVersion) {
      const rawSegments = Segments.rawSplit(data)

      // Estimate best version that can contain raw splitted segments
      estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel)
    }

    // Build optimized segments
    // If estimated version is undefined, try with the highest version
    segments = Segments.fromString(data, estimatedVersion || 40)
  } else {
    throw new Error('Invalid data')
  }

  // Get the min version that can contain data
  const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel)

  // If no version is found, data cannot be stored
  if (!bestVersion) {
    throw new Error('The amount of data is too big to be stored in a QR Code')
  }

  // If not specified, use min version as default
  if (!version) {
    version = bestVersion

  // Check if the specified version can contain the data
  } else if (version < bestVersion) {
    throw new Error('\n' +
      'The chosen QR Code version cannot contain this amount of data.\n' +
      'Minimum version required to store current data is: ' + bestVersion + '.\n'
    )
  }

  const dataBits = createData(version, errorCorrectionLevel, segments)

  // Allocate matrix buffer
  const moduleCount = Utils.getSymbolSize(version)
  const modules = new BitMatrix(moduleCount)

  // Add function modules
  setupFinderPattern(modules, version)
  setupTimingPattern(modules)
  setupAlignmentPattern(modules, version)

  // Add temporary dummy bits for format info just to set them as reserved.
  // This is needed to prevent these bits from being masked by {@link MaskPattern.applyMask}
  // since the masking operation must be performed only on the encoding region.
  // These blocks will be replaced with correct values later in code.
  setupFormatInfo(modules, errorCorrectionLevel, 0)

  if (version >= 7) {
    setupVersionInfo(modules, version)
  }

  // Add data codewords
  setupData(modules, dataBits)

  if (isNaN(maskPattern)) {
    // Find best mask pattern
    maskPattern = MaskPattern.getBestMask(modules,
      setupFormatInfo.bind(null, modules, errorCorrectionLevel))
  }

  // Apply mask pattern
  MaskPattern.applyMask(maskPattern, modules)

  // Replace format info bits with correct values
  setupFormatInfo(modules, errorCorrectionLevel, maskPattern)

  return {
    modules: modules,
    version: version,
    errorCorrectionLevel: errorCorrectionLevel,
    maskPattern: maskPattern,
    segments: segments
  }
}

/**
 * QR Code
 *
 * @param {String | Array} data                 Input data
 * @param {Object} options                      Optional configurations
 * @param {Number} options.version              QR Code version
 * @param {String} options.errorCorrectionLevel Error correction level
 * @param {Function} options.toSJISFunc         Helper func to convert utf8 to sjis
 */
exports.create = function create (data, options) {
  if (typeof data === 'undefined' || data === '') {
    throw new Error('No input text')
  }

  let errorCorrectionLevel = ECLevel.M
  let version
  let mask

  if (typeof options !== 'undefined') {
    // Use higher error correction level as default
    errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M)
    version = Version.from(options.version)
    mask = MaskPattern.from(options.maskPattern)

    if (options.toSJISFunc) {
      Utils.setToSJISFunction(options.toSJISFunc)
    }
  }

  return createSymbol(data, version, errorCorrectionLevel, mask)
}
},
"reed-solomon-encoder":function(module,exports,require){
const Polynomial = require('polynomial')

function ReedSolomonEncoder (degree) {
  this.genPoly = undefined
  this.degree = degree

  if (this.degree) this.initialize(this.degree)
}

/**
 * Initialize the encoder.
 * The input param should correspond to the number of error correction codewords.
 *
 * @param  {Number} degree
 */
ReedSolomonEncoder.prototype.initialize = function initialize (degree) {
  // create an irreducible generator polynomial
  this.degree = degree
  this.genPoly = Polynomial.generateECPolynomial(this.degree)
}

/**
 * Encodes a chunk of data
 *
 * @param  {Uint8Array} data Buffer containing input data
 * @return {Uint8Array}      Buffer containing encoded data
 */
ReedSolomonEncoder.prototype.encode = function encode (data) {
  if (!this.genPoly) {
    throw new Error('Encoder not initialized')
  }

  // Calculate EC for this data block
  // extends data size to data+genPoly size
  const paddedData = new Uint8Array(data.length + this.degree)
  paddedData.set(data)

  // The error correction codewords are the remainder after dividing the data codewords
  // by a generator polynomial
  const remainder = Polynomial.mod(paddedData, this.genPoly)

  // return EC data blocks (last n byte, where n is the degree of genPoly)
  // If coefficients number in remainder are less than genPoly degree,
  // pad with 0s to the left to reach the needed number of coefficients
  const start = this.degree - remainder.length
  if (start > 0) {
    const buff = new Uint8Array(this.degree)
    buff.set(remainder, start)

    return buff
  }

  return remainder
}

module.exports = ReedSolomonEncoder
},
"regex":function(module,exports,require){
const numeric = '[0-9]+'
const alphanumeric = '[A-Z $%*+\\-./:]+'
let kanji = '(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|' +
  '[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|' +
  '[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|' +
  '[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+'
kanji = kanji.replace(/u/g, '\\u')

const byte = '(?:(?![A-Z0-9 $%*+\\-./:]|' + kanji + ')(?:.|[\r\n]))+'

exports.KANJI = new RegExp(kanji, 'g')
exports.BYTE_KANJI = new RegExp('[^A-Z0-9 $%*+\\-./:]+', 'g')
exports.BYTE = new RegExp(byte, 'g')
exports.NUMERIC = new RegExp(numeric, 'g')
exports.ALPHANUMERIC = new RegExp(alphanumeric, 'g')

const TEST_KANJI = new RegExp('^' + kanji + '$')
const TEST_NUMERIC = new RegExp('^' + numeric + '$')
const TEST_ALPHANUMERIC = new RegExp('^[A-Z0-9 $%*+\\-./:]+$')

exports.testKanji = function testKanji (str) {
  return TEST_KANJI.test(str)
}

exports.testNumeric = function testNumeric (str) {
  return TEST_NUMERIC.test(str)
}

exports.testAlphanumeric = function testAlphanumeric (str) {
  return TEST_ALPHANUMERIC.test(str)
}
},
"segments":function(module,exports,require){
const Mode = require('mode')
const NumericData = require('numeric-data')
const AlphanumericData = require('alphanumeric-data')
const ByteData = require('byte-data')
const KanjiData = require('kanji-data')
const Regex = require('regex')
const Utils = require('utils')
const dijkstra = require('dijkstrajs')

/**
 * Returns UTF8 byte length
 *
 * @param  {String} str Input string
 * @return {Number}     Number of byte
 */
function getStringByteLength (str) {
  return unescape(encodeURIComponent(str)).length
}

/**
 * Get a list of segments of the specified mode
 * from a string
 *
 * @param  {Mode}   mode Segment mode
 * @param  {String} str  String to process
 * @return {Array}       Array of object with segments data
 */
function getSegments (regex, mode, str) {
  const segments = []
  let result

  while ((result = regex.exec(str)) !== null) {
    segments.push({
      data: result[0],
      index: result.index,
      mode: mode,
      length: result[0].length
    })
  }

  return segments
}

/**
 * Extracts a series of segments with the appropriate
 * modes from a string
 *
 * @param  {String} dataStr Input string
 * @return {Array}          Array of object with segments data
 */
function getSegmentsFromString (dataStr) {
  const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr)
  const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr)
  let byteSegs
  let kanjiSegs

  if (Utils.isKanjiModeEnabled()) {
    byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr)
    kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr)
  } else {
    byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr)
    kanjiSegs = []
  }

  const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs)

  return segs
    .sort(function (s1, s2) {
      return s1.index - s2.index
    })
    .map(function (obj) {
      return {
        data: obj.data,
        mode: obj.mode,
        length: obj.length
      }
    })
}

/**
 * Returns how many bits are needed to encode a string of
 * specified length with the specified mode
 *
 * @param  {Number} length String length
 * @param  {Mode} mode     Segment mode
 * @return {Number}        Bit length
 */
function getSegmentBitsLength (length, mode) {
  switch (mode) {
    case Mode.NUMERIC:
      return NumericData.getBitsLength(length)
    case Mode.ALPHANUMERIC:
      return AlphanumericData.getBitsLength(length)
    case Mode.KANJI:
      return KanjiData.getBitsLength(length)
    case Mode.BYTE:
      return ByteData.getBitsLength(length)
  }
}

/**
 * Merges adjacent segments which have the same mode
 *
 * @param  {Array} segs Array of object with segments data
 * @return {Array}      Array of object with segments data
 */
function mergeSegments (segs) {
  return segs.reduce(function (acc, curr) {
    const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null
    if (prevSeg && prevSeg.mode === curr.mode) {
      acc[acc.length - 1].data += curr.data
      return acc
    }

    acc.push(curr)
    return acc
  }, [])
}

/**
 * Generates a list of all possible nodes combination which
 * will be used to build a segments graph.
 *
 * Nodes are divided by groups. Each group will contain a list of all the modes
 * in which is possible to encode the given text.
 *
 * For example the text '12345' can be encoded as Numeric, Alphanumeric or Byte.
 * The group for '12345' will contain then 3 objects, one for each
 * possible encoding mode.
 *
 * Each node represents a possible segment.
 *
 * @param  {Array} segs Array of object with segments data
 * @return {Array}      Array of object with segments data
 */
function buildNodes (segs) {
  const nodes = []
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i]

    switch (seg.mode) {
      case Mode.NUMERIC:
        nodes.push([seg,
          { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
          { data: seg.data, mode: Mode.BYTE, length: seg.length }
        ])
        break
      case Mode.ALPHANUMERIC:
        nodes.push([seg,
          { data: seg.data, mode: Mode.BYTE, length: seg.length }
        ])
        break
      case Mode.KANJI:
        nodes.push([seg,
          { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
        ])
        break
      case Mode.BYTE:
        nodes.push([
          { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
        ])
    }
  }

  return nodes
}

/**
 * Builds a graph from a list of nodes.
 * All segments in each node group will be connected with all the segments of
 * the next group and so on.
 *
 * At each connection will be assigned a weight depending on the
 * segment's byte length.
 *
 * @param  {Array} nodes    Array of object with segments data
 * @param  {Number} version QR Code version
 * @return {Object}         Graph of all possible segments
 */
function buildGraph (nodes, version) {
  const table = {}
  const graph = { start: {} }
  let prevNodeIds = ['start']

  for (let i = 0; i < nodes.length; i++) {
    const nodeGroup = nodes[i]
    const currentNodeIds = []

    for (let j = 0; j < nodeGroup.length; j++) {
      const node = nodeGroup[j]
      const key = '' + i + j

      currentNodeIds.push(key)
      table[key] = { node: node, lastCount: 0 }
      graph[key] = {}

      for (let n = 0; n < prevNodeIds.length; n++) {
        const prevNodeId = prevNodeIds[n]

        if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
          graph[prevNodeId][key] =
            getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) -
            getSegmentBitsLength(table[prevNodeId].lastCount, node.mode)

          table[prevNodeId].lastCount += node.length
        } else {
          if (table[prevNodeId]) table[prevNodeId].lastCount = node.length

          graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) +
            4 + Mode.getCharCountIndicator(node.mode, version) // switch cost
        }
      }
    }

    prevNodeIds = currentNodeIds
  }

  for (let n = 0; n < prevNodeIds.length; n++) {
    graph[prevNodeIds[n]].end = 0
  }

  return { map: graph, table: table }
}

/**
 * Builds a segment from a specified data and mode.
 * If a mode is not specified, the more suitable will be used.
 *
 * @param  {String} data             Input data
 * @param  {Mode | String} modesHint Data mode
 * @return {Segment}                 Segment
 */
function buildSingleSegment (data, modesHint) {
  let mode
  const bestMode = Mode.getBestModeForData(data)

  mode = Mode.from(modesHint, bestMode)

  // Make sure data can be encoded
  if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
    throw new Error('"' + data + '"' +
      ' cannot be encoded with mode ' + Mode.toString(mode) +
      '.\n Suggested mode is: ' + Mode.toString(bestMode))
  }

  // Use Mode.BYTE if Kanji support is disabled
  if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
    mode = Mode.BYTE
  }

  switch (mode) {
    case Mode.NUMERIC:
      return new NumericData(data)

    case Mode.ALPHANUMERIC:
      return new AlphanumericData(data)

    case Mode.KANJI:
      return new KanjiData(data)

    case Mode.BYTE:
      return new ByteData(data)
  }
}

/**
 * Builds a list of segments from an array.
 * Array can contain Strings or Objects with segment's info.
 *
 * For each item which is a string, will be generated a segment with the given
 * string and the more appropriate encoding mode.
 *
 * For each item which is an object, will be generated a segment with the given
 * data and mode.
 * Objects must contain at least the property "data".
 * If property "mode" is not present, the more suitable mode will be used.
 *
 * @param  {Array} array Array of objects with segments data
 * @return {Array}       Array of Segments
 */
exports.fromArray = function fromArray (array) {
  return array.reduce(function (acc, seg) {
    if (typeof seg === 'string') {
      acc.push(buildSingleSegment(seg, null))
    } else if (seg.data) {
      acc.push(buildSingleSegment(seg.data, seg.mode))
    }

    return acc
  }, [])
}

/**
 * Builds an optimized sequence of segments from a string,
 * which will produce the shortest possible bitstream.
 *
 * @param  {String} data    Input string
 * @param  {Number} version QR Code version
 * @return {Array}          Array of segments
 */
exports.fromString = function fromString (data, version) {
  const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled())

  const nodes = buildNodes(segs)
  const graph = buildGraph(nodes, version)
  const path = dijkstra.find_path(graph.map, 'start', 'end')

  const optimizedSegs = []
  for (let i = 1; i < path.length - 1; i++) {
    optimizedSegs.push(graph.table[path[i]].node)
  }

  return exports.fromArray(mergeSegments(optimizedSegs))
}

/**
 * Splits a string in various segments with the modes which
 * best represent their content.
 * The produced segments are far from being optimized.
 * The output of this function is only used to estimate a QR Code version
 * which may contain the data.
 *
 * @param  {string} data Input string
 * @return {Array}       Array of segments
 */
exports.rawSplit = function rawSplit (data) {
  return exports.fromArray(
    getSegmentsFromString(data, Utils.isKanjiModeEnabled())
  )
}
},
"utils":function(module,exports,require){
let toSJISFunction
const CODEWORDS_COUNT = [
  0, // Not used
  26, 44, 70, 100, 134, 172, 196, 242, 292, 346,
  404, 466, 532, 581, 655, 733, 815, 901, 991, 1085,
  1156, 1258, 1364, 1474, 1588, 1706, 1828, 1921, 2051, 2185,
  2323, 2465, 2611, 2761, 2876, 3034, 3196, 3362, 3532, 3706
]

/**
 * Returns the QR Code size for the specified version
 *
 * @param  {Number} version QR Code version
 * @return {Number}         size of QR code
 */
exports.getSymbolSize = function getSymbolSize (version) {
  if (!version) throw new Error('"version" cannot be null or undefined')
  if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40')
  return version * 4 + 17
}

/**
 * Returns the total number of codewords used to store data and EC information.
 *
 * @param  {Number} version QR Code version
 * @return {Number}         Data length in bits
 */
exports.getSymbolTotalCodewords = function getSymbolTotalCodewords (version) {
  return CODEWORDS_COUNT[version]
}

/**
 * Encode data with Bose-Chaudhuri-Hocquenghem
 *
 * @param  {Number} data Value to encode
 * @return {Number}      Encoded value
 */
exports.getBCHDigit = function (data) {
  let digit = 0

  while (data !== 0) {
    digit++
    data >>>= 1
  }

  return digit
}

exports.setToSJISFunction = function setToSJISFunction (f) {
  if (typeof f !== 'function') {
    throw new Error('"toSJISFunc" is not a valid function.')
  }

  toSJISFunction = f
}

exports.isKanjiModeEnabled = function () {
  return typeof toSJISFunction !== 'undefined'
}

exports.toSJIS = function toSJIS (kanji) {
  return toSJISFunction(kanji)
}
},
"version-check":function(module,exports,require){
/**
 * Check if QR Code version is valid
 *
 * @param  {Number}  version QR Code version
 * @return {Boolean}         true if valid version, false otherwise
 */
exports.isValid = function isValid (version) {
  return !isNaN(version) && version >= 1 && version <= 40
}
},
"version":function(module,exports,require){
const Utils = require('utils')
const ECCode = require('error-correction-code')
const ECLevel = require('error-correction-level')
const Mode = require('mode')
const VersionCheck = require('version-check')

// Generator polynomial used to encode version information
const G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0)
const G18_BCH = Utils.getBCHDigit(G18)

function getBestVersionForDataLength (mode, length, errorCorrectionLevel) {
  for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
    if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
      return currentVersion
    }
  }

  return undefined
}

function getReservedBitsCount (mode, version) {
  // Character count indicator + mode indicator bits
  return Mode.getCharCountIndicator(mode, version) + 4
}

function getTotalBitsFromDataArray (segments, version) {
  let totalBits = 0

  segments.forEach(function (data) {
    const reservedBits = getReservedBitsCount(data.mode, version)
    totalBits += reservedBits + data.getBitsLength()
  })

  return totalBits
}

function getBestVersionForMixedData (segments, errorCorrectionLevel) {
  for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
    const length = getTotalBitsFromDataArray(segments, currentVersion)
    if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
      return currentVersion
    }
  }

  return undefined
}

/**
 * Returns version number from a value.
 * If value is not a valid version, returns defaultValue
 *
 * @param  {Number|String} value        QR Code version
 * @param  {Number}        defaultValue Fallback value
 * @return {Number}                     QR Code version number
 */
exports.from = function from (value, defaultValue) {
  if (VersionCheck.isValid(value)) {
    return parseInt(value, 10)
  }

  return defaultValue
}

/**
 * Returns how much data can be stored with the specified QR code version
 * and error correction level
 *
 * @param  {Number} version              QR Code version (1-40)
 * @param  {Number} errorCorrectionLevel Error correction level
 * @param  {Mode}   mode                 Data mode
 * @return {Number}                      Quantity of storable data
 */
exports.getCapacity = function getCapacity (version, errorCorrectionLevel, mode) {
  if (!VersionCheck.isValid(version)) {
    throw new Error('Invalid QR Code version')
  }

  // Use Byte mode as default
  if (typeof mode === 'undefined') mode = Mode.BYTE

  // Total codewords for this QR code version (Data + Error correction)
  const totalCodewords = Utils.getSymbolTotalCodewords(version)

  // Total number of error correction codewords
  const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel)

  // Total number of data codewords
  const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8

  if (mode === Mode.MIXED) return dataTotalCodewordsBits

  const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version)

  // Return max number of storable codewords
  switch (mode) {
    case Mode.NUMERIC:
      return Math.floor((usableBits / 10) * 3)

    case Mode.ALPHANUMERIC:
      return Math.floor((usableBits / 11) * 2)

    case Mode.KANJI:
      return Math.floor(usableBits / 13)

    case Mode.BYTE:
    default:
      return Math.floor(usableBits / 8)
  }
}

/**
 * Returns the minimum version needed to contain the amount of data
 *
 * @param  {Segment} data                    Segment of data
 * @param  {Number} [errorCorrectionLevel=H] Error correction level
 * @param  {Mode} mode                       Data mode
 * @return {Number}                          QR Code version
 */
exports.getBestVersionForData = function getBestVersionForData (data, errorCorrectionLevel) {
  let seg

  const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M)

  if (Array.isArray(data)) {
    if (data.length > 1) {
      return getBestVersionForMixedData(data, ecl)
    }

    if (data.length === 0) {
      return 1
    }

    seg = data[0]
  } else {
    seg = data
  }

  return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl)
}

/**
 * Returns version information with relative error correction bits
 *
 * The version information is included in QR Code symbols of version 7 or larger.
 * It consists of an 18-bit sequence containing 6 data bits,
 * with 12 error correction bits calculated using the (18, 6) Golay code.
 *
 * @param  {Number} version QR Code version
 * @return {Number}         Encoded version info bits
 */
exports.getEncodedBits = function getEncodedBits (version) {
  if (!VersionCheck.isValid(version) || version < 7) {
    throw new Error('Invalid QR Code version')
  }

  let d = version << 12

  while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
    d ^= (G18 << (Utils.getBCHDigit(d) - G18_BCH))
  }

  return (version << 12) | d
}
},
"dijkstrajs":function(module,exports,require){
'use strict';

/******************************************************************************
 * Created 2008-08-19.
 *
 * Dijkstra path-finding functions. Adapted from the Dijkstar Python project.
 *
 * Copyright (C) 2008
 *   Wyatt Baldwin <self@wyattbaldwin.com>
 *   All rights reserved
 *
 * Licensed under the MIT license.
 *
 *   http://www.opensource.org/licenses/mit-license.php
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 *****************************************************************************/
var dijkstra = {
  single_source_shortest_paths: function(graph, s, d) {
    // Predecessor map for each node that has been encountered.
    // node ID => predecessor node ID
    var predecessors = {};

    // Costs of shortest paths from s to all nodes encountered.
    // node ID => cost
    var costs = {};
    costs[s] = 0;

    // Costs of shortest paths from s to all nodes encountered; differs from
    // `costs` in that it provides easy access to the node that currently has
    // the known shortest path from s.
    // XXX: Do we actually need both `costs` and `open`?
    var open = dijkstra.PriorityQueue.make();
    open.push(s, 0);

    var closest,
        u, v,
        cost_of_s_to_u,
        adjacent_nodes,
        cost_of_e,
        cost_of_s_to_u_plus_cost_of_e,
        cost_of_s_to_v,
        first_visit;
    while (!open.empty()) {
      // In the nodes remaining in graph that have a known cost from s,
      // find the node, u, that currently has the shortest path from s.
      closest = open.pop();
      u = closest.value;
      cost_of_s_to_u = closest.cost;

      // Get nodes adjacent to u...
      adjacent_nodes = graph[u] || {};

      // ...and explore the edges that connect u to those nodes, updating
      // the cost of the shortest paths to any or all of those nodes as
      // necessary. v is the node across the current edge from u.
      for (v in adjacent_nodes) {
        if (adjacent_nodes.hasOwnProperty(v)) {
          // Get the cost of the edge running from u to v.
          cost_of_e = adjacent_nodes[v];

          // Cost of s to u plus the cost of u to v across e--this is *a*
          // cost from s to v that may or may not be less than the current
          // known cost to v.
          cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;

          // If we haven't visited v yet OR if the current known cost from s to
          // v is greater than the new cost we just found (cost of s to u plus
          // cost of u to v across e), update v's cost in the cost list and
          // update v's predecessor in the predecessor list (it's now u).
          cost_of_s_to_v = costs[v];
          first_visit = (typeof costs[v] === 'undefined');
          if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
            costs[v] = cost_of_s_to_u_plus_cost_of_e;
            open.push(v, cost_of_s_to_u_plus_cost_of_e);
            predecessors[v] = u;
          }
        }
      }
    }

    if (typeof d !== 'undefined' && typeof costs[d] === 'undefined') {
      var msg = ['Could not find a path from ', s, ' to ', d, '.'].join('');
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
      predecessors, d);
  },

  /**
   * A very naive priority queue implementation.
   */
  PriorityQueue: {
    make: function (opts) {
      var T = dijkstra.PriorityQueue,
          t = {},
          key;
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

    default_sorter: function (a, b) {
      return a.cost - b.cost;
    },

    /**
     * Add a new item to the queue and ensure the highest priority element
     * is at the front of the queue.
     */
    push: function (value, cost) {
      var item = {value: value, cost: cost};
      this.queue.push(item);
      this.queue.sort(this.sorter);
    },

    /**
     * Return the highest priority element in the queue.
     */
    pop: function () {
      return this.queue.shift();
    },

    empty: function () {
      return this.queue.length === 0;
    }
  }
};


// node.js module exports
if (typeof module !== 'undefined') {
  module.exports = dijkstra;
}
}};
const cache=Object.create(null);
function require(key){
 if(cache[key])return cache[key].exports;
 const record={exports:{}};
 cache[key]=record;
 modules[key](record,record.exports,require);
 return record.exports;
}
window.makeLocalQR=function(url){
 const q=require('qrcode').create([{data:url,mode:'byte'}],{errorCorrectionLevel:'M'}).modules;
 const len=q.size+8;
 return Array.from({length:len},(_,y)=>Array.from({length:len},(_,x)=>y>=4&&x>=4&&y<len-4&&x<len-4&&q.get(y-4,x-4)?1:0).join(''));
};
})();

;
'use strict';
(function(root){
 const colors=[
  ['Terrakotta','#d38056','#4a2014'],['Sand','#f1cb8b','#57351c'],
  ['Salbei','#99af95','#133c32'],['Petrol','#265852','#fff0cf'],
  ['Rosé','#c97569','#521f1f']
 ];
 const signs=['Sonne','Blatt','Stern','Haus','Pfote'];
 const symbols=[
  'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5M17.2 12A5.2 5.2 0 1 1 6.8 12A5.2 5.2 0 1 1 17.2 12Z',
  'M4.6 17.5C-.5 6 13 6 20.5 2.8C21.7 16 15 22 7.3 18.3M3.3 21.3L15.2 9.4',
  'M12 2L15.2 8.6L22 9.4L17 14.5L18.3 21.5L12 18.2L5.7 21.5L7 14.5L2 9.4L8.8 8.6Z',
  'M2 11L12 2.5L22 11M5 9V21H10V15H14V21H19V9',
  'M12 11C14 11 15 13 18 16C21.5 20 18 23 14.3 21L12 20.2L9.7 21C6 23 2.5 20 6 16C9 13 10 11 12 11ZM5.7 10.1A1.8 2.4 0 1 1 2.1 10.1A1.8 2.4 0 1 1 5.7 10.1M10.9 5.1A1.8 2.5 0 1 1 7.3 5.1A1.8 2.5 0 1 1 10.9 5.1M16.7 5.1A1.8 2.5 0 1 1 13.1 5.1A1.8 2.5 0 1 1 16.7 5.1M21.9 10.1A1.8 2.4 0 1 1 18.3 10.1A1.8 2.4 0 1 1 21.9 10.1'
 ];
 const family={name:'Emily',tone:0,mark:0};
 const stamp=p=>String.fromCharCode(97+p.tone*5+p.mark);
 const decode=c=>({tone:Math.floor((c.charCodeAt(0)-97)/5),mark:(c.charCodeAt(0)-97)%5});
 const clean=s=>s.trim().replace(/ +/g,' ').normalize('NFC');
 const valid=s=>s.length<=16 && (!s||/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’'\-]*$/u.test(s));
 const fonts='Fraunces,Georgia,serif';
 const body='DM,Arial,sans-serif';
 function painter(texture,PathType){
  function box(c,x,y,w,h,r){
   c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
   c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);
   c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
  }
  function grad(c,x,y,x1,y1,stops){
   const f=c.createLinearGradient(x,y,x1,y1);
   stops.forEach(([a,b])=>f.addColorStop(a,b));return f;
  }
  function center(c,s,x,y,width,px,color,prefix='400 ',face=fonts){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
   c.font=prefix+px+'px '+face;
   const tw=c.measureText(s).width;
   if(tw>width)c.font=prefix+Math.max(px*.5,px*width/tw)+'px '+face;
   c.fillText(s,x,y,width);
  }
  function symbol(c,i,x,y,size,ink){
   if(!PathType||!symbols[i])return;
   c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24);
   c.lineWidth=1.7;c.lineJoin=c.lineCap='round';c.strokeStyle=ink;
   c.stroke(new PathType(symbols[i]));c.restore();
  }
  function grit(c,x,y,w,h,k){
   if(!texture||!texture.width)return;
   c.save();c.globalAlpha=.52;c.globalCompositeOperation='luminosity';
   c.drawImage(texture,(k*53)%110,(k*89)%185,642,312,x,y,w,h);c.restore();
  }
  // Ein Stein hat Oberkante, Schattenfuge und eine in die Oberfläche geprägte Schrift.
  function block(c,x,y,w,h,p,k=1,raised=false,shift=0){
   const ink=colors[p.tone][2],f=colors[p.tone][1],r=w*.026,top=raised?h*.097:0;
   c.save();c.translate(x,y);
   if(raised){
    c.fillStyle='rgba(6,14,9,.55)';c.shadowColor='#080c09ae';c.shadowBlur=h*.21;c.shadowOffsetY=h*.11;
    box(c,0,h*.07,w,h,r);c.fill();c.shadowColor='transparent';c.shadowOffsetY=0;
    c.fillStyle=f;c.beginPath();c.moveTo(1,r);c.lineTo(w*.032,-top);c.lineTo(w*.97,-top);
    c.lineTo(w-1,r);c.closePath();c.fill();
    c.save();c.clip();grit(c,0,-top,w,top+r,k+1);c.fillStyle='#ffedbd74';c.fillRect(0,-top,w,top+r);c.restore();
   }
   box(c,0,0,w,h,r);c.fillStyle=f;c.fill();c.clip();
   grit(c,0,0,w,h,k);
   c.fillStyle=grad(c,0,0,w*.35,h*1.65,[[0,'#ffecbd40'],[.46,'#ffde9908'],[1,'#2d110a4c']]);c.fillRect(0,0,w,h);
   c.lineWidth=h*.034;c.strokeStyle='#4b261549';c.stroke();
   c.strokeStyle='#ffebbf98';c.lineWidth=h*.018;
   c.beginPath();c.moveTo(w*.005,h*.82);c.lineTo(1,r);c.quadraticCurveTo(1,1,r,1);c.lineTo(w*.984,1);c.stroke();
   c.fillStyle=grad(c,0,h*.914,0,h,[[0,'#331a1000'],[1,'#27140b5e']]);c.fillRect(0,h*.914,w,h*.086);
   const cx=w*(.5+shift);
   if(p.name){
    const small=typeof p.mark!=='number';
    const y=small?h*.51:h*.617;
    const px=small?h*.338:h*.365;
    c.shadowColor=p.tone===3?'#071d1c':'#fff4cd9e';c.shadowBlur=0;c.shadowOffsetY=h*.011;
    if(!small)symbol(c,p.mark,cx,h*.243,h*.215,ink);
    center(c,p.name,cx,y,w*.744,px,ink);
   }else if(!isNaN(p.mark)){
    symbol(c,p.mark,cx,h*.5,h*.34,ink+'8a');
   }
   c.restore();
  }
  function heart(c,x,y,r,on,pulse){
   function shape(){
    c.beginPath();c.moveTo(0,.84);
    c.bezierCurveTo(-.25,.62,-1,.17,-1,-.38);
    c.bezierCurveTo(-1,-1.03,-.33,-1.15,0,-.63);
    c.bezierCurveTo(.33,-1.15,1,-1.03,1,-.38);
    c.bezierCurveTo(1,.17,.25,.62,0,.84);c.closePath();
   }
   c.save();c.translate(x,y);const scale=r*(1+pulse*.26);c.scale(scale,scale);
   if(on){
    const g=c.createRadialGradient(0,0,0,0,0,2.7);g.addColorStop(0,'#ffe7a4');g.addColorStop(.4,'#ffb54588');g.addColorStop(1,'#ffb54500');
    c.fillStyle=g;c.fillRect(-3,-3,6,6);
   }
   c.lineWidth=.085;c.strokeStyle=on?'#fde79e':'#ffdfa1';c.setLineDash(on?[]:[.19,.13]);
   shape();c.stroke();c.setLineDash([]);
   if(!on){c.beginPath();c.rect(-1.5,-1.5,1.49,3);c.clip()}
   shape();c.fillStyle=grad(c,0,-1,.32,1,[[0,'#ffefa9'],[.43,'#fff5bc'],[1,'#eda63c']]);
   c.shadowColor=on?'#ffcd59':'#572d12';c.shadowBlur=on?r*.47:r*.07;c.fill();c.restore();
   if(pulse>0){
    c.save();c.strokeStyle='#fff9cd';c.lineWidth=2.8;c.globalAlpha=pulse;
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4+.2,v=Math.cos(a)*r,u=Math.sin(a)*r;
     c.beginPath();c.moveTo(x+v*1.54,y+u*1.54);c.lineTo(x+v*2.35,y+u*2.35);c.stroke();
    }
    c.restore();
   }
  }
  function pair(c,left,right,{on=false,sink=0,pulse=0,label='Dein Stein'}={}){
   c.save();
   block(c,35,46,497,193,left,1,true,-.035);
   if(right){
    if(sink===0||sink<.996){
     c.save();c.globalAlpha=1-Math.max(0,sink)*.9;
     block(c,548,46-185*sink,497,193,right,5,true,.035);c.restore();
    }
   }else{
    c.fillStyle='#0a2922b5';box(c,549,44,495,195,14);c.fill();
    c.setLineDash([13,10]);c.strokeStyle='#ffda9d';c.lineWidth=4;c.stroke();c.setLineDash([]);
    center(c,label,835,145,302,52,'#fff9e9','700 ',body);
    c.strokeStyle='#ffd38e';c.lineWidth=6;c.lineCap='round';
    c.beginPath();c.moveTo(634,142);c.lineTo(672,142);c.moveTo(653,123);c.lineTo(653,161);c.stroke();
   }
   heart(c,540,146,49,on,pulse);c.restore();
  }
  function scene(c,left,right,row,options){
   c.save();c.fillStyle='#463125';c.fillRect(0,0,1360,800);
   const bricks=[0,1,0,4,0,1,4,1,0,4,0,1];
   const previous=row.slice(0,-1).slice(-3);
   for(let j=0;j<3;j++){
    const y=30+j*252;
    for(let i=-1;i<4;i++){
     const x=680+(j===1?i-1:i-1.5)*602+7;
     const k=1+(i+1)+j*5;
     const p={tone:bricks[k%bricks.length]};
     if(j===0&&i>=0&&i<=2&&previous.length&&i<previous.length)Object.assign(p,decode(previous[i]));
     if(!row&&j===0&&i===1)p.name='Bernhard & Ela';
     if(j===2&&i===1)p.mark=4;
     if(j===1&&(i===0||i===1)){
      box(c,x,y,588,237,14);c.fillStyle='#42291f';c.fill();
      continue;
     }
     block(c,x,y,588,237,p,k);
    }
   }
   c.fillStyle=grad(c,0,0,0,800,[[0,'#23180868'],[.23,'#572a1644'],[.49,'#28130969'],[1,'#210f0abf']]);c.fillRect(0,0,1360,800);
   const vignette=c.createRadialGradient(680,365,286,680,365,777);
   vignette.addColorStop(0,'#2f150500');vignette.addColorStop(1,'#1c0c07aa');c.fillStyle=vignette;c.fillRect(0,0,1360,800);
   c.translate(32,228);c.scale(1.2,1.2);
   pair(c,left,right,options);c.restore();
  }
  function poster(c,photo,me,qr){
   c.save();c.fillStyle='#0b322a';c.fillRect(0,0,1080,1920);
   c.drawImage(photo,0,0,1080,600);
   c.fillStyle=grad(c,0,324,0,600,[[0,'#0b322a00'],[1,'#0b322a']]);c.fillRect(0,324,1080,279);
   center(c,'E I N   H A U S    ·    V I E L E   N A M E N',540,615,915,29,'#ffc980','700 ',body);
   center(c,'Neben mir ist noch',540,742,970,100,'#fffbed');
   center(c,'Platz für dich.',540,860,938,123,'#ffc886','italic ');
   c.save();c.translate(0,956);pair(c,me,null,{label:'Und du?'});c.restore();
   center(c,'Baust du mit?',540,1328,970,76,'#fffbed');
   center(c,'Mit 1 € hilfst du Bernhard und Ela bei der',540,1426,960,42,'#fffbed','400 ',body);
   center(c,'Anzahlung für ein Zuhause für Emily.',540,1482,960,42,'#fffbed','400 ',body);
   const side=qr.length,scale=Math.floor(294/side),pos=(1080-side*scale)/2,offset=1679-side*scale/2+.5;
   c.fillStyle='#fff';c.fillRect(pos,offset,side*scale,side*scale);c.fillStyle='#0b322a';
   qr.forEach((v,y)=>{for(let x=0;x<side;x++)if(v[x]==='1')c.fillRect(pos+x*scale,offset+y*scale,scale,scale)});
   center(c,document.body.dataset.phase==='live'?location.hostname:'Privater Test · kein Geldfluss',540,1861,900,34,'#fffbed','700 ',body);
   c.restore();
  }
  return {pair,scene,poster,block};
 }
 root.Ton={colors,signs,symbols,clean,valid,family,painter};
})(window);

;
'use strict';
// Die Vorführung hat weder Netzwerkzugriff noch einen Schreibpfad zum Projektmosaik.
(function(scope){
 const duration=14500, stops={one:1400,ten:3650,names:6770,full:duration};
 const unit=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=unit(x);return x*x*(3-2*x)};
 const fmt=n=>n.toLocaleString('de-DE');
 const xy=id=>[(id-1)%1000,Math.floor((id-1)/1000)];
 const columns=50,rows=40,groupW=1000/columns,groupH=1000/rows;
 // Ein Feld in der Fernansicht bündelt 20 × 25 Steine. Alle vier Ränder gehören zum Bild.
 function makeWave(named,origin){
   const start=origin?xy(origin):null;
   const mx=start?(start[0]+.5)/1000:.623,my=start?(start[1]+.5)/1000:.447;
   const parts=[];
   for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
     const x=(i+.5)/columns-mx,y=(j+.5)/rows-my;
     const center=start&&i===Math.floor(start[0]/groupW)&&j===Math.floor(start[1]/groupH);
     const stagger=center?-1:Math.sin(i*31.7+j*19.4)*.042+Math.cos(i*13.4-j*7.1)*.025;
     parts.push({i,j,d:Math.hypot(x*1.1,y)+stagger,size:groupW*groupH});
   }
   for(const id of named){
     const [x,y]=xy(id);
     parts[Math.floor(y/groupH)*columns+Math.floor(x/groupW)].size--;
   }
   parts.sort((a,b)=>a.d-b.d);
   let count=named.size;
   for(const tile of parts){count+=tile.size;tile.total=count}
   return parts;
 }
 function state(t){
   // Langsame Nahaufnahme, dann der Blick auf alle 1.000 Reihen.
   const one=unit((t-145)/480);
   const count=t<145?0:t<1880?1:t<3160?1+Math.ceil(9*(t-1880)/1280):
     t<4230?10:t<6220?10+Math.ceil(110*(t-4230)/1990):120;
   const near=ease((t-1650)/1310),mid=ease((t-3850)/2100),far=ease((t-6970)/1560);
   const span=(1.87+3.33*near+6.8*mid)*Math.pow(1000/12,far);
   const wave=unit((t-7970)/6230);
   // Zuerst wachsen einzelne Gruppen, dann läuft die Welle bis in die Ecken aus.
   const filled=Math.floor(columns*rows*(wave*.28+ease(wave)*.72));
   return {one,count,span,near,mid,far,filled,polish:ease((t-13780)/720)};
 }
 // Fünf mal zwei Steine um den ersten Namen, anschließend alle zwölf mal zehn.
 function order(values){
   return values.map((value,k)=>{
     const x=k%12,y=Math.floor(k/12);
     const rank=x>=3&&x<=7&&y>=4&&y<=5?0:10;
     return {value,x,y,rank:rank+Math.hypot(x-5,y-4)+((k*17)%11)/14};
   }).sort((a,b)=>a.rank-b.rank);
 }
 if(typeof module!=='undefined'&&module.exports){
   module.exports={duration,stops,state,makeWave,order,columns,rows};return;
 }
 scope.HausFilm=function({photo,art,samples,placed,reframe}){
   const $=id=>document.getElementById(id);
   const section=$('demo-steine'),story=$('demo-story'),workshop=$('demo-workshop');
   const screen=$('film-screen'),canvas=$('film-canvas'),c=canvas.getContext('2d',{alpha:false});
   const W=canvas.width,H=canvas.height,slider=$('film-time'),play=$('film-play');
   const note=$('film-note'),countLabel=$('film-count'),phase=$('film-state');
   const markers=[...story.querySelectorAll('[data-film]')];
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const actors=order([...samples.values()]);
   const display=(elem,str)=>{if(elem.textContent!==str)elem.textContent=str};
   let trial=null,featured=null,group=[],tiles=null,stage=null,image=null,names=null,last=-1,previous='';
   let hits=[];
   let t=stops.one,running=false,seen=false,resume=false,inView=false,raf=0,from=0,stamp=-100;
   const ready=()=>photo.complete&&photo.naturalWidth>0;
   function offscreen(w,h){
     const layer=document.createElement('canvas');
     layer.width=w;layer.height=h;return layer.getContext('2d',{alpha:false});
   }
   // Textur, Schrift und Zeichen für jede Einstellung nur einmal zeichnen.
   function plates(){
     if(names)return;
     names=offscreen(2160,1200);
     const brush=art();
     names.fillStyle='#192e26';names.fillRect(0,0,2160,1200);
     for(const a of actors)brush.block(names,a.x*180+2,a.y*120+2,176,116,a.value,a.value.seat%19);
   }
   function closeup(s){
     const w=W/s.span,h=H*1.2/s.span;
     const cx=5.5+.5*s.mid,cy=4.5+.5*s.near;
     const origin=trial?.seat||featured?.seat;
     const [u,v]=origin?scope.Ort.unit(origin):[.623,.447];
     const left=Math.round(W/2-cx*w+(u-.5)*W*s.far);
     const top=Math.round(H/2-cy*h+(v-.5)*H*s.far);
     c.save();
     if(s.far>0)c.globalAlpha=1-ease((s.far-.62)/.38);
     if(!s.far){
       const g=c.createLinearGradient(0,0,W,H);
       g.addColorStop(0,'#274f43');g.addColorStop(1,'#0d3029');c.fillStyle=g;c.fillRect(0,0,W,H);
       c.fillStyle='#102f26aa';
       const gap=Math.min(11,.025*w);
       for(let i=0;i<12;i++)for(let j=0;j<10;j++){
         const x=left+i*w,y=top+j*h;
         if(x>W||x+w<0||y>H||y+h<0)continue;
         c.beginPath();c.roundRect(x+gap/2,y+gap/2,w-gap,h-gap,Math.min(18,.045*w));c.fill();
         c.fillStyle='#d3e2d934';
         c.fillRect(x+.46*w,y+h*.5-w*.004,.08*w,w*.008);
         c.fillRect(x+.496*w,y+h*.5-w*.04,.008*w,w*.08);
         c.fillStyle='#102f26aa';
       }
     }
     if(s.count===120){
       c.drawImage(names.canvas,left,top,12*w,10*h);
       if(s.far===0)hits=actors.map(a=>({l:left+a.x*w,u:top+a.y*h,w,h,id:a.value.seat}));
     }else{
       for(let k=0;k<s.count;k++){
         const a=actors[k],x=left+a.x*w,y=top+a.y*h;
         if(x>W||y>H||x+w<0||y+h<0)continue;
         const own=trial?(k===0?trial:null):group[k],fade=ease(s.mid*2);
         if(s.one===1 && (s.near===0||s.near===1) && s.mid===0){
           if(!trial||k!==0)hits.push({l:x,u:y,w,h,id:own?.seat||a.value.seat});
         }
         if(k===0&&s.near<1){
           const v=trial||featured||a.value,fall=(1-ease(s.one))**2*h*.73;
           c.save();c.globalAlpha=s.one;
           art().block(c,x+w*.014,y+h*.045-fall,w*.972,h*.933,v,v.seat%19,true);
           c.restore();

         }else{
           const start=k<10?1880+1280*(k-1)/9:4230+1990*(k-10)/110;
           const drop=(1-ease((t-start)/(k<10?220:128)))*h*.42;
           if(own&&fade<1)art().block(c,x+2,y-drop+2,w-4,h-4,own,own.seat%19);
           if(!own||fade>0){
             c.save();c.globalAlpha=own?fade:1;
             c.drawImage(names.canvas,a.x*180,a.y*120,180,120,x,y-drop,w,h);c.restore();
           }
         }
       }
     }
     c.restore();
   }
   // Nur neue Gruppen zeichnen. Beim Zurückspulen denselben Zustand wiederherstellen.
   function faraway(s){
     if(!tiles){
       const occupied=new Set([...samples.keys(),...placed.keys()]);
       if(trial?.seat)occupied.add(trial.seat);
       tiles=makeWave(occupied,trial?.seat||featured?.seat);
     }
     if(!stage)stage=offscreen(W,H);
     // srcset kann die CSS-Bildgröße ändern. Erst auf die feste Leinwand skalieren,
     // dann alle Ausschnitte in exakt demselben Koordinatensystem aufdecken.
     if(!image){image=offscreen(W,H);image.drawImage(photo,0,0,W,H)}
     const m=stage,x=i=>Math.round(i*W/columns),y=j=>Math.round(j*H/rows);
     if(last<0||s.filled<last){
       m.drawImage(image.canvas,0,0);
       m.fillStyle='#103a31da';m.fillRect(0,0,W,H);
       m.fillStyle='#fef4d723';
       for(let i=0;i<columns;i++)m.fillRect(x(i),0,1,H);
       for(let j=0;j<rows;j++)m.fillRect(0,y(j),W,1);
       last=0;
     }
     for(;last<s.filled;last++){
       const {i,j}=tiles[last],l=x(i),u=y(j),w=x(i+1)-l,h=y(j+1)-u;
       m.drawImage(image.canvas,l,u,w,h,l,u,w,h);
       m.fillStyle='#11231d72';m.fillRect(l,u+h-2,w,2);m.fillRect(l+w-1,u,1,h);
       m.fillStyle='#fff9cf60';m.fillRect(l,u,w,1);
     }
     c.drawImage(m.canvas,0,0);
     // Warmes Streiflicht an der Vorderkante der wachsenden Steine.
     const band=Math.min(s.filled,62);
     for(let k=0;k<band;k++){
       const {i,j}=tiles[s.filled-k-1];
       c.fillStyle='rgba(255,209,125,'+(.82*(1-k/band)*(1-s.polish))+')';
       c.fillRect(x(i),y(j),x(i+1)-x(i),y(j+1)-y(j));
     }
     if(s.polish>0){
       c.save();c.globalAlpha=s.polish;c.drawImage(image.canvas,0,0);c.restore();
     }
     return s.filled?tiles[s.filled-1].total:tiles[0].total-tiles[0].size;
   }
   const mark=$('film-pin'),tag=mark.querySelector('span');
   function finishMarker(stone,finished){
     mark.hidden=!finished||!stone?.seat;
     if(mark.hidden){if(mark.dataset.seat){delete mark.dataset.seat;delete mark.dataset.label}return}
     mark.dataset.seat=String(stone.seat);
     mark.dataset.label=stone.placeholder?'':stone.name;
     const [u,v]=scope.Ort.unit(stone.seat);
     mark.style.left=(100*u)+'%';mark.style.top=(100*v)+'%';
     mark.classList.toggle('below',v<.48);
     tag.textContent=stone.name||'Dein Stein';
     const x=screen.clientWidth*u;
     tag.style.left=(4+Math.max(8-x,Math.min(-tag.offsetWidth/2,screen.clientWidth-x-tag.offsetWidth-8)))+'px';
   }
   function render(){
     if(!ready()||!c||story.hidden)return;
     const s=state(t);let amount=s.count;hits=[];
     if(s.far>0)amount=faraway(s);
     if(s.far<1){plates();closeup(s)}
     finishMarker(trial||featured,t===duration);
     const first=!!(trial||featured)&&s.count===1;
     const step=t===duration?'full':s.far>0?'wide':s.count===120?'names':s.count>10?'more':s.count>1?'ten':s.count===1?'one':'empty';
     const title={empty:'Der Anfang',one:first?'Dein Teststein':'Der erste Stein',ten:'Platz für mehr',more:'Noch mehr Namen',names:'120 Beispielnamen',wide:'Demo im Zeitraffer',full:'Demo komplett'}[step];
     const caption={
       empty:'Das ist ein Beispiel. Die Demo ist kostenlos.',
       one:trial?.placeholder?'Dein Stein eröffnet die kostenlose Vorschau auf Platz '+fmt(trial.seat)+'.':trial?'„'+trial.name+'“ eröffnet deine Vorschau. Dein Name bleibt auf diesem Gerät.':first?'Dein Teststein auf Platz '+fmt(featured.seat)+'. Nur du siehst ihn.':'Hier beginnt die kostenlose Demo. Auf dem ersten Stein steht „'+actors[0].value.name+'“.',
       ten:'Zehn Steine, zehn Plätze. In der Demo kannst du sie einzeln oder nebeneinander ausprobieren.',
       more:'Zu jedem Stein gehören eine Farbe und ein Zeichen. Ob ein Name darauf steht, entscheidest du.',
       names:'Tippe auf einen der 120 Beispielnamen. So siehst du seinen Stein und die freien Plätze daneben.',
       wide:'Aus der Nähe erkennst du die Namen. Aus der Ferne siehst du uns drei vor unserem Wunschhaus.',
       full:trial?.seat?'Hier ist dein Platz Nr. '+fmt(trial.seat)+'. Wen hättest du gern neben dir?':trial?'Eine Million Plätze. Für wen wäre der Platz neben dir?':featured?'Das Bild ist voll. Dein Teststein auf Platz '+fmt(featured.seat)+' bleibt nur in dieser Demo.':'Alle 1.000 Reihen mit je 1.000 Plätzen sind voll. Der Zähler zeigt nur die kostenlose Demo.'
     }[step];
     const amountText=fmt(amount)+(amount===1?' Stein':' Steine');
     display(countLabel,amountText);display(phase,title);display(note,caption);
     const canOpen=hits.length>0&&!(trial&&s.count<120);
     if(canOpen!==screen.classList.contains('has-names')){
       screen.classList.toggle('has-names',canOpen);controls();
     }
     if(step!==previous){
       previous=step;
       $('film-after').hidden=step!=='full';
       for(const b of markers)b.setAttribute('aria-pressed',String(step===b.dataset.film));
     }
     slider.value=String(t);slider.style.setProperty('--value',100*t/duration+'%');
     slider.setAttribute('aria-valuetext',title+', '+amountText+' in der Demo');
   }
   function controls(){
     const done=t===duration;
     const label=reduced.matches?(done?'Ersten Stein zeigen':'Ganzes Bild zeigen'):running?'Zeitraffer pausieren':done?'Erneut abspielen':t?'Zeitraffer fortsetzen':'Zeitraffer abspielen';
     play.querySelector('use').setAttribute('href',running?'#pause':'#play');
     for(const btn of [screen,play]){btn.setAttribute('aria-label',label);btn.title=label}
     if(hits.length&&!(trial&&state(t).count<120)){
       screen.setAttribute('aria-label','Namensstein vergrößern');screen.title='Namensstein vergrößern';
     }
     $('film-still').hidden=running||t>0;
     $('film-again').hidden=reduced.matches;
   }
   function stop(){
     running=false;resume=false;cancelAnimationFrame(raf);controls();
   }
   function frame(now){
     if(!running)return;
     if(now-stamp>=1000/30||now-from>=duration){
       stamp=now;t=Math.min(duration,Math.max(0,now-from));render();
       if(t>=duration){stop();return}
     }
     raf=requestAnimationFrame(frame);
   }
   function seek(ms){
     seen=true;stop();t=ms;render();controls();
   }
   function run(restart=false){
     if(!ready()||!c)return;
     seen=true;stop();
     if(reduced.matches){seek(restart||t===duration?stops.one:duration);return}
     if(restart||t===duration)t=0;
     running=true;from=performance.now()-t;stamp=-100;controls();render();
     raf=requestAnimationFrame(frame);
   }
   function visible(){
     if(document.hidden||story.hidden||!inView){
       if(running){stop();resume=true}return;
     }
     if((!seen||resume)&&ready()&&!reduced.matches)run(!seen);
     else if(!seen&&ready()&&reduced.matches)seek(stops.one);
   }
   const toggle=()=>running?stop():run();
   play.onclick=toggle;
   screen.onclick=e=>{
     const r=screen.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
     const hit=e.detail?hits.find(v=>x>=v.l&&x<v.l+v.w&&y>=v.u&&y<v.u+v.h):trial&&state(t).count<120?null:hits[0];
     if(hit){stop();seen=true;jump(true,hit.id)}
     else toggle();
   };
   $('film-again').onclick=()=>seek(0);
   slider.oninput=()=>seek(+slider.value);
   slider.onpointerdown=()=>{seen=true;stop()};
   for(const b of markers)b.onclick=()=>seek(stops[b.dataset.film]);
   document.addEventListener('visibilitychange',visible);
   reduced.addEventListener?.('change',()=>{if(reduced.matches){stop();if(!t)seek(stops.one)}});
   function jump(edit,id){
     story.hidden=edit;workshop.hidden=!edit;
     $(edit?'take-edit':'take-film').append($('demo-take'));
     section.setAttribute('aria-labelledby',edit?'practice-title':'sample-title');
     if(edit)reframe(id);
     section.scrollIntoView({block:'start',behavior:'instant'});
     $(edit?'practice-title':'sample-title').focus({preventScroll:true});
   }
   $('try-demo').onclick=()=>{stop();seen=true;jump(true)};
   $('demo-back').onclick=()=>{jump(false);render();controls()};
   $('again-short').onclick=()=>{play.focus({preventScroll:true});run(true)};
   $('demo-watch').onclick=()=>{trial=null;tiles=null;last=-1;jump(false);run(true)};
   scope.addEventListener('resize',()=>{if(!mark.hidden)finishMarker(trial||featured,t===duration)});
   function refresh(){
     names=null;image=null;last=-1;
     if(ready()){render();visible()}
   }
   if('IntersectionObserver' in scope){
     new IntersectionObserver(entries=>{
       const entry=entries.at(-1);
       if(entry.intersectionRatio>=.6)inView=true;
       else if(entry.intersectionRatio<.12)inView=false;
       visible();
     },{threshold:[0,.12,.6]}).observe(screen);
   }
   function failed(){
     if(ready()&&c)return;
     stop();screen.hidden=true;slider.parentElement.hidden=true;markers[0].parentElement.hidden=true;
     display(phase,'');display(countLabel,'Das Bild konnte nicht geladen werden.');
     display(note,'Du kannst weiterhin kostenlos Plätze über ihre Nummer auswählen.');
   }
   photo.addEventListener('error',failed);
   if(!c||photo.complete&&!ready())failed();
   // Auch bei direktem Sprung zur Demo und asynchronem Seitenaufbau den Start prüfen.
   function initialVisibility(){
     if(seen||story.hidden||!ready())return;
     const r=screen.getBoundingClientRect();
     if(r.height>0&&Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>=.6*r.height){
       inView=true;visible();
     }
   }
   scope.addEventListener('pageshow',initialVisibility);
   scope.addEventListener('scroll',initialVisibility,{passive:true});
   photo.addEventListener('load',initialVisibility);
   controls();
   if(ready())refresh();else photo.addEventListener('load',refresh);
   return {
     refresh,
     showName(label,seat=0){
       // A transient opening frame, never a placement or a reserved number.
       trial=label||seat?{name:label||'Dein Stein',placeholder:!label,tone:1,mark:2,seat}:null;
       tiles=null;last=-1;
       jump(false);stop();t=0;
       if(ready())run(true);
       else {seen=false;visible()}
     },
     openMap(){stop();seen=true;jump(true)},
     personal(stones){
       trial=null;
       group=stones.slice(0,10);
       const stone=group[0];featured=stone;tiles=null;last=-1;
       $('demo-watch').hidden=!stone;
       $('demo-watch').querySelector('span').textContent=placed.size>1?'Mit meinen Steinen abspielen':'Mit meinem Stein abspielen';
       if(!stone){t=stops.one;render();controls()}
     }
   };
 };
})(typeof window==='undefined'?globalThis:window);

;
'use strict';
(function(root){
 const stages=[
  [100,'Der Grundstein','Die ersten hundert Steine passen in ein Feld aus zehn mal zehn Plätzen.'],
  [1000,'Die erste Reihe','Tausend Steine würden eine ganze Reihe unseres Bildes füllen.'],
  [10000,'Das Bild wächst','Zehntausend Steine ergeben ein Hundertstel des Familienbildes.'],
  [100000,'Ein Zehntel','Jeder zehnte Platz im Bild hätte jetzt einen Stein.'],
  [500000,'Halbzeit','Eine halbe Million Steine füllen die Hälfte des Bildes.'],
  [1000000,'Das ganze Bild','Eine Million Steine ergeben unser vollständiges Familienbild.']
 ];
 const fmt=n=>n.toLocaleString('de-DE');
 const get=id=>document.getElementById(id);
 // Nur Vorschläge. Der Server prüft die endgültige Auswahl bei der Reservierung erneut.
 async function suggest(original,blocked,row,lookup){
   const bad=new Set(blocked),kept=original.filter(n=>!bad.has(n));
   const count=original.length-kept.length;
   if(!count)return kept;
   const together=row&&!kept.length;
   let start=original.at(-1)%1000000+1;
   if(together&&(start-1)%1000+count>1000)start=(Math.ceil(start/1000)*1000)%1000000+1;
   const window=Array.from({length:1000},(_,i)=>(start-1+i)%1000000+1);
   const reserved=new Set([...original,...await lookup(window)]);
   const add=[];
   for(const n of window){
     if(together&&(reserved.has(n)||n%1000===1))add.length=0;
     if(reserved.has(n))continue;
     add.push(n);
     if(add.length===count)return kept.concat(add);
   }
   return null;
 }
 function unpack(rows){
   const bits=new Uint8Array(125000);
   for(const {block,cells} of rows){
     for(let i=0;i<cells.length;i+=5){
       bits[block*512+parseInt(cells.slice(i,i+3),16)]=parseInt(cells.slice(i+3,i+5),16);
     }
   }
   return bits;
 }
 const occupied=(bits,n)=>!!(bits[(n-1)>>3]&(1<<((n-1)&7)));
 function coordinate(x,y,w,h,ratio,px,py){
   const width=Math.max(w,h*ratio),height=width/ratio;
   const cell=(at,len)=>Math.max(0,Math.min(999,Math.floor(at/len*1000)));
   return cell(y+(height-h)*py,height)*1000+cell(x+(width-w)*px,width)+1;
 }
 // Kurzer öffentlicher Verweis auf die bestätigte Gruppe. Der private Beleg bleibt lokal.
 function shortLink(id,n){
   const code=btoa(String.fromCharCode(...id.match(/../g).map(v=>parseInt(v,16))))
     .replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
   return '#n-'+code+'.'+n.toString(36);
 }
 function parseLink(hash){
   const old=/^#neben-([\da-f]{32})(?:-([1-9]\d{0,6}))?$/.exec(hash);
   if(old)return {id:old[1],n:old[2]?+old[2]:undefined};
   const m=/^#n-([\w-]{22})\.([0-9a-z]{1,4})$/.exec(hash);
   if(!m)return null;
   const id=Array.from(atob(m[1].replaceAll('-','+').replaceAll('_','/')+'=='),v=>v.charCodeAt(0).toString(16).padStart(2,'0')).join('');
   const n=parseInt(m[2],36);
   return n>=1&&n<=1000000&&shortLink(id,n)===hash?{id,n}:null;
 }
 function titleImage(call,open){
   const canvas=get('pixel-mask'),surface=get('explore'),photo=surface.querySelector('img');
   let bits=new Uint8Array(125000),small=[],version=0;
   const mask=document.createElement('canvas');
   mask.width=mask.height=1000;
   const c=mask.getContext('2d');
   const overlay=canvas.getContext('2d');
   function paint(){
     if(!c||!overlay)return;
     const image=c.createImageData(1000,1000),data=new Uint32Array(image.data.buffer);
     data.fill(0x431d2714);
     small=[];
     for(let i=0;i<bits.length;i++)if(bits[i]){
       for(let bit=0;bit<8;bit++)if(bits[i]&(1<<bit)){
         const index=i*8+bit;data[index]=0;
         if(small.length<=160)small.push(index);
       }
     }
     c.putImageData(image,0,0);
     if(small.length<=160)for(const k of small){
       const x=k%1000+.5,y=Math.floor(k/1000)+.5;
       c.beginPath();c.ellipse(x,y,2.1,3.8,0,0,Math.PI*2);
       c.strokeStyle='#ffcf79';c.lineWidth=1.6;c.stroke();
     }
     overlay.clearRect(0,0,canvas.width,canvas.height);
     overlay.drawImage(mask,0,0,canvas.width,canvas.height);
   }
   surface.onclick=e=>{
     if(e.detail===0){get('try-name').focus();return}
     const r=surface.getBoundingClientRect();
     const [px,py]=getComputedStyle(photo).objectPosition.split(' ').map(v=>parseFloat(v)/100);
     const n=coordinate(e.clientX-r.left,e.clientY-r.top,r.width,r.height,photo.naturalWidth/photo.naturalHeight||1.8,px,py);
     open(n);
   };
   paint();
   return {
     async refresh(){
       const run=++version;
       try{
         const r=await call('bild');if(run!==version)return;
         bits=unpack(r.rows);paint();get('hero-map').lastChild.textContent='Bild erkunden';
       }catch{if(run===version)get('hero-map').lastChild.textContent='Stand erneut laden'}
     },
     draw(ctx,w,h){ctx.drawImage(canvas,0,0,w,h)}
   };
 }
 const stepIndex=total=>{const i=stages.findIndex(([n])=>n>total);return i<0?stages.length-1:i};
 function progress(total,live,exportStep){
   const index=stepIndex(total),[goal,name]=stages[index];
   const level=Math.min(100,total*100/goal)+'%';
   get('fill').style.width=get('hero-fill').style.width=level;
   get('hero-stage').textContent=(live?'':'Test · ')+name;
   get('hero-total').textContent=fmt(total)+' von '+fmt(goal)+' Steinen';
   const diff=goal-total;
   get('step-summary').textContent=diff?'Noch '+fmt(diff)+(diff===1?' Stein':' Steine')+' bis zur Marke von '+fmt(goal)+'.':'Alle Plätze sind belegt.';
   const marks=get('marks'),art=get('step-art');
   const icons=['stein','raster','stift','dach','herz','licht'];
   function choose(i){
     const [n,label,desc]=stages[i],done=total>=n;
     get('step-status').textContent=(live?'':'Test · ')+(done?'Erreicht':i===index?'Nächstes Ziel':'Ausblick')+' · '+fmt(n);
     get('step-name').textContent=label;get('step-text').textContent=desc;
     get('step-preview').hidden=false;
     get('step-card').textContent=done?'Erinnerung an diese Etappe':'Zielkarte erstellen';
     get('step-card').onclick=()=>exportStep({n,label,done,total});
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
     const use=document.createElementNS(svg.namespaceURI,'use');use.setAttribute('href','#'+icons[i]);svg.append(use);svg.setAttribute('class','ic');
     art.replaceChildren(svg);
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
       const frames=[
         [{transform:'translateY(-18px)'},{transform:'translateY(3px)'},{transform:'none'}],
         [{transform:'translateX(-22px)'},{transform:'none'}],
         [{transform:'rotate(-28deg)'},{transform:'rotate(8deg)'},{transform:'none'}],
         [{transform:'scaleY(.25)'},{transform:'none'}],
         [{transform:'scale(.7)'},{transform:'scale(1.16)'},{transform:'none'}],
         [{transform:'scale(.7)',opacity:0},{transform:'scale(1.16)',opacity:1},{transform:'none'}]
       ];
       svg.animate(frames[i],{duration:650,easing:'ease-out'});
     }
     [...marks.children].forEach((li,k)=>li.firstChild.setAttribute('aria-pressed',String(i===k)));
   }
   marks.replaceChildren(...stages.map(([n,title],i)=>{
     const li=document.createElement('li'),b=document.createElement('button');
     b.type='button';b.textContent=n===1000000?'1 Mio.':fmt(n);b.setAttribute('aria-label',fmt(n)+' Steine · '+title);
     b.onclick=()=>choose(i);li.className=n<=total?'passed':'';li.append(b);return li;
   }));
   choose(index);
   return choose;
 }
 async function picture({item,step,url,artist,live}){
   const photo=document.querySelector('.photograph img');
   await Promise.all([photo.decode(),document.fonts.ready]);
   const sheet=document.createElement('canvas');sheet.width=1080;sheet.height=1350;
   const c=sheet.getContext('2d'),cream='#fff9eb',gold='#ffd296';
   const label=(str,y,font,ink=cream)=>{c.fillStyle=ink;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,540,y,972)};
   c.fillStyle='#0c332b';c.fillRect(0,0,1080,1350);c.drawImage(photo,0,0,1080,600);
   const v=c.createLinearGradient(0,292,0,601);v.addColorStop(0,'#0c332b00');v.addColorStop(1,'#0c332b');c.fillStyle=v;c.fillRect(0,292,1080,311);
   label('E I N   H A U S    ·    V I E L E   N A M E N',536,'700 29px DM',gold);
   if(item){
     label('Ich bin Stein Nr. '+fmt(item.seat),623,'74px Fraunces');
     artist.block(c,288,711,504,189,{...item,name:item.name||'Von Herzen'},item.seat%19,true);
     label('Wer baut neben mir für Emily?',956,'italic 56px Fraunces',gold);
   }else{
     label(step.label,636,'italic 88px Fraunces',gold);
     label((step.done?'Erreicht · ':'Unser Ziel · ')+fmt(step.n)+' Steine',765,'64px Fraunces');
     label('Aktueller Stand · '+fmt(step.total)+(live?(step.total===1?' bestätigter Stein':' bestätigte Steine'):(step.total===1?' Teststein':' Teststeine')),866,'700 34px DM');
     label('Ein Zuhause für Emily',949,'italic 58px Fraunces',gold);
   }
   const qr=root.makeLocalQR(url),cell=Math.floor(260/qr.length),side=cell*qr.length;
   const l=Math.round((1080-side)/2),u=Math.round(1135-side/2);
   c.fillStyle='#fff';c.fillRect(l,u,side,side);c.fillStyle='#0c332b';
   qr.forEach((v,y)=>[...v].forEach((bit,x)=>{if(bit==='1')c.fillRect(l+x*cell,u+y*cell,cell,cell)}));
   label(live?location.hostname:'Private Vorschau · Testkarte · kein Geldfluss',1301,'700 28px DM');
   const blob=await new Promise(r=>sheet.toBlob(r,'image/png'));
   if(!blob)throw Error('Die Karte konnte nicht erstellt werden.');
   const name=item?'Stein-'+item.seat:'Etappe-'+step.n;
   showPicture(URL.createObjectURL(blob),name+'.png',live?(item?'Deine Erinnerung':'Unsere Etappe'):'Deine Testkarte',name+' für Emily mit QR-Code',blob);
   if(!live)get('native-picture').hidden=true;
 }
 root.Zuhause={stages,progress,stepIndex,picture,shortLink,parseLink,titleImage,unpack,occupied,coordinate,suggest};
})(typeof window==='undefined'?globalThis:window);

;
'use strict';
(function(root){
 const {colors,signs,symbols,clean,valid,family,painter}=root.Ton;
 const $=s=>document.getElementById(s),fmt=n=>n.toLocaleString('de-DE');
 const examples=(
 'Mia Ben Lina Emil Nora Leo Ida Finn Mila Noah Lea Paul '+
 'Mika Eva Leni Max Lia Ole Anna Till Ella Karl Jule Theo '+
 'Lara Nico Emma Tim Sina Lars Lotte Jan Sara Oskar Pia Nils '+
 'Ada Mats Mara Luis Merle Erik Ines Arno Anni Marit Linus Kira '+
 'Jona Timo Ella-Marie Jakob Cleo Anton Luisa Felix Alva Lio Maya Tom '+
 'Emilija Liam Matilda Elia Paulina Karlotta Klara Jonas Nele Amelie Lasse Alex '+
 'Hanna Hugo Greta Rudi Alma Mio Sofia Moritz Frida Carl Elsa Bruno '+
 'Lucie Peter Julia Lorenz Lilli Armin Svea David Zoe Henry Mira Sven '+
 'June Leif Aylin Cem Amira Luca Elif Deniz Selma Sami Juri Finnja '+
 'Rosa Lou Marie Kian Leonie Theo-Paul Ava Joel Dora Nicolette Bella Olea'
 ).split(' ');
 const sampleStart=442618;
 const newButton=(label,fn)=>{const a=document.createElement('button');a.type='button';a.textContent=label;a.onclick=fn;return a};
 const money=cents=>(cents/100).toLocaleString('de-DE',{minimumFractionDigits:cents%100?2:0})+' €';
 const coordinate=(x,y)=>y*1000+x+1;
 const xOf=n=>(n-1)%1000,yOf=n=>Math.floor((n-1)/1000);
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const parse=s=>{const m=/^(\d{1,4})(?:[,.](\d{1,2}))?$/.exec(s.trim());if(!m)return 0;const n=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));return n<=100000?n:0};
 function icon(i){
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   path.setAttribute('d',symbols[i]);svg.append(path);return svg;
 }
 function start({call,inspect,transfer}){
  const photo=document.querySelector('.photograph img'),texture=new Image();
  const art=()=>painter(texture.naturalWidth?texture:null,root.Path2D);
  function showPair(id,a,b,on){
    const c=$(id).getContext('2d');if(!c)return;
    c.clearRect(0,0,1080,274);art().pair(c,a,b,{on});
  }
  const intro=root.Auftakt.start({art,photo,examples,showFilm:(label,n)=>test.showFilm(label,n)});
  const choose=n=>{
    const seat=test.freeNear(n);
    if(!seat)return;
    intro.pin.choose(seat,seat!==n);
  };
  const pixels=root.Zuhause.titleImage(call,choose);
  $('explore').onkeydown=e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return;
    e.preventDefault();choose(root.Ort.move(intro.pin.seat(),e.key,e.shiftKey?10:1));
  };
  function board(demo){
   const prefix=demo?'demo':'real',figure=$(prefix+'-figure'),options=$(prefix+'-options');
   const name=demo?'demo':'stone',input=$(name+'-name');
   const get=k=>$(prefix+'-'+k),put=(k,v)=>{get(k).textContent=v};
   const finish=demo?null:$('stone-finish'),form=demo?$('demo-form'):$('personal-stone');
   const samples=new Map(),placed=new Map(),visible=new Map();
   let movie,trialLabel='';
   let prev=null,active=null,cent=100,qty=1,linked=true,chosen=[],focus=1,zoom=0,grid=null,seq=0,tone=3,mark=1;
   const bound=(n,title)=>'<button type="button" class="view-key" data-z="'+n+'" aria-pressed="false">'+title+'</button>';
   figure.innerHTML='<div class="zoom-row" role="group" aria-label="Zoom">'+bound(0,'Gesamtbild')+bound(1,'Ausschnitt')+bound(2,'Namen')+'</div>'+
    '<div class="map-box"><canvas id="'+prefix+'-canvas" width="1600" height="960" tabindex="0" role="application" aria-label="Familienmosaik. Mit Pfeiltasten bewegen, mit Eingabe wählen. Alternativ die Platznummer eingeben."></canvas></div>'+
    '<div class="tile-keys"><div class="arrows"></div><button type="button" class="plain" id="'+prefix+'-center">Zur Auswahl</button></div>'+
    '<div class="tile-message"><span id="'+prefix+'-tip" role="status"></span> <button type="button" class="plain" id="'+prefix+'-see" hidden>Stein öffnen</button></div>'+
    '<div class="legend"><span>Frei</span><span>'+(demo?'Beispiel':'Bestätigt')+'</span><span>Deine Auswahl</span></div>';
   options.innerHTML='<div class="amount-label"><strong>'+(demo?'Anzahl der Teststeine':'Dein Beitrag')+'</strong><span id="'+prefix+'-equiv"></span></div>'+
    '<div class="money-choices"><div class="quick-values"></div><label class="money-other"><input id="'+prefix+'-amount" aria-label="'+(demo?'Anzahl der Teststeine':'Eigener Betrag in Euro')+'" type="text" inputmode="'+(demo?'numeric':'decimal')+'" maxlength="7" value="1"><span>'+(demo?'Stk.':'€')+'</span></label></div>'+
    '<div class="set-type"><button type="button" id="'+prefix+'-row">Nebeneinander</button><button type="button" id="'+prefix+'-single">Einzeln</button></div>'+
    '<form class="number-entry" id="'+prefix+'-jump"><label for="'+prefix+'-position">Platz-Nr.</label><input id="'+prefix+'-position" type="number" inputmode="numeric" min="1" max="1000000" required><button class="btn">Wählen</button></form>'+
    '<div class="selection-line"><span id="'+prefix+'-summary" aria-live="polite"></span><button type="button" id="'+prefix+'-clear" class="plain">Leeren</button></div>'+
    '<div id="'+prefix+'-list" class="seat-list"></div><p role="alert" class="board-error" id="'+prefix+'-error"></p>';
   const canvas=get('canvas'),ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
   const own=()=>({tone,mark,name:valid(clean(input.value))?clean(input.value):''});
   const busy=n=>placed.get(n)||samples.get(n)||visible.get(n);
   const detail=a=>a.held?'Vorläufig reserviert':a.name||'Von Herzen';
   const nav=figure.querySelector('.arrows');
   const widths=()=>zoom===0?[1000,1000]:zoom===1?[24,14]:figure.getBoundingClientRect().width<465?[3,3]:[5,4];
   const status=(text,isError=false)=>{put('tip',text);get('tip').classList.toggle('warn',isError)};
   const suggest=newButton('',null);
   suggest.className='btn';suggest.hidden=true;
   if(!demo)options.append(suggest);
   const announce=text=>{put('error',text);suggest.hidden=true;suggest.onclick=null};
   function draw(){
    if(!ctx)return;
    const [w,h]=widths(),x=clamp(xOf(focus)-Math.floor(w/2),0,1000-w),y=clamp(yOf(focus)-Math.floor(h/2),0,1000-h);
    const cw=W/w,ch=H/h;grid={x,y,w,h};
    const available=photo.complete&&photo.naturalWidth;
    ctx.fillStyle='#153e32';ctx.fillRect(0,0,W,H);
    if(available)ctx.drawImage(photo,0,0,W,H);
    if(zoom===0){
      if(!demo)pixels.draw(ctx,W,H);
      ctx.beginPath();
      for(let i=0;i<1000;i+=4){ctx.moveTo(i*cw,0);ctx.lineTo(i*cw,H);ctx.moveTo(0,i*ch);ctx.lineTo(W,i*ch)}
      ctx.lineWidth=.85;ctx.strokeStyle='#ffeed132';ctx.stroke();
      const dot=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()};

      for(const s of [...samples.values(),...placed.values()])dot(xOf(s.seat)*cw,yOf(s.seat)*ch,4,colors[s.tone][1]);
      for(const n of chosen)dot((xOf(n)+.5)*cw,(yOf(n)+.5)*ch,6,'#ffe899');
      const cx=clamp((xOf(focus)+.5)*cw,25,W-25),cy=clamp((yOf(focus)+.5)*ch,25,H-25);
      const label=demo&&samples.has(focus)?'120 Beispiele':'Nr. '+fmt(focus);
      ctx.font='700 41px DM, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
      const textW=ctx.measureText(label).width+66,tx=clamp(cx,textW/2+20,W-textW/2-20),ty=cy>H*.5?cy-91:cy+91;
      ctx.fillStyle='#0a322a';ctx.strokeStyle='#ffda8b';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(tx-textW/2,ty-38,textW,76,38);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff7e2';ctx.fillText(label,tx,ty+1);dot(cx,cy,26,'#123b31');dot(cx,cy,19,'#ffdf98');dot(cx,cy,10,'#b2542b');
      return;
    }
    const a=art(),picks=new Set(chosen);
    ctx.fillStyle='#142d24d5';ctx.fillRect(0,0,W,H);
    for(let i=0;i<w;i++)for(let j=0;j<h;j++){
     const n=coordinate(x+i,y+j),s=busy(n),has=picks.has(n),here=n===focus;
     const l=i*cw,t=j*ch,space=zoom===2?6:2;
     if(s&&!s.held||has){
       const value=s&&!s.held?s:{...own(),name:own().name||'Dein Stein'};
       if(zoom===2){
        ctx.save();a.block(ctx,l+space,t+space,cw-space*2,ch-space*2,{...value,name:value.name||'Von Herzen'},n%19);ctx.restore();
        ctx.font='700 '+Math.round(ch*.121)+'px DM,sans-serif';ctx.fillStyle=colors[value.tone][2];ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(fmt(n),l+cw*.5,t+ch*.83,cw*.87);
       }else{
        ctx.fillStyle=colors[value.tone][1];ctx.fillRect(l+space,t+space,cw-space*2,ch-space*2);
        ctx.fillStyle='#fff5cd70';ctx.fillRect(l+3,t+3,cw-6,5);
       }
     }else{
       ctx.fillStyle=s?'#413f36':'#e7eee2';ctx.globalAlpha=s?1:.9;
       ctx.fillRect(l+space,t+space,cw-space*2,ch-space*2);ctx.globalAlpha=1;
       ctx.fillStyle=s?'#f8eaca':'#154537';ctx.textAlign='center';ctx.textBaseline='middle';
       ctx.font='400 '+(zoom===2?ch*.31:ch*.5)+'px DM,sans-serif';ctx.fillText(s?'–':'+',l+cw/2,t+ch*(zoom===2?.37:.5));
       if(zoom===2){ctx.font='700 '+ch*.16+'px DM,sans-serif';ctx.fillText(fmt(n),l+cw/2,t+ch*.65,cw*.82)}
     }
     if(has||here){
      ctx.strokeStyle=has?'#ffcd66':'#bc5825';ctx.lineWidth=zoom===2?12:6;ctx.strokeRect(l+space+4,t+space+4,cw-space*2-8,ch-space*2-8);
      if(has&&zoom===2){ctx.font='700 '+Math.round(ch*.15)+'px sans-serif';ctx.textAlign='right';ctx.fillStyle='#ffcf79';ctx.fillText('✓',l+cw-29,t+ch*.18)}
     }
    }
   }
   function redraw(){
    draw();const serial=++seq;
    figure.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.z)===zoom)));
    nav.querySelectorAll('button').forEach(b=>b.disabled=zoom===0);
    if(demo||!grid||zoom===0)return;
    const {x,y,w,h}=grid;
    call('feld?x='+x+'&y='+y+'&w='+w+'&h='+h).then(r=>{
     if(serial!==seq)return;

     if(r.items){visible.clear();for(const t of r.items)visible.set(t.seat,t)}
     draw();
     if(zoom===2&&visible.has(focus))describe(visible.get(focus));
    }).catch(()=>status('Belegung konnte nicht geladen werden. Die Auswahl wird beim Reservieren geprüft.',true));
   }
   function hint(){
    get('see').hidden=true;
    status(zoom===0?'Tippe ins Familienbild, um dort hineinzuzoomen.':zoom===1?'Tippe zum Vergrößern auf einen Stein.':'Tippe auf ein Plus zum Auswählen oder auf einen Namen zum Lesen.');
   }
   function camera(n,level){focus=clamp(n,1,1000000);zoom=level;hint();redraw()}
   function pan(dx,dy,small=false){
     const [w,h]=widths(),stepX=small?1:Math.max(1,w-1),stepY=small?1:Math.max(1,h-1);
     camera(coordinate(clamp(xOf(focus)+dx*stepX,0,999),clamp(yOf(focus)+dy*stepY,0,999)),zoom||2);
   }
   for(const [arrow,dx,dy,title] of [['←',-1,0,'Links'],['↑',0,-1,'Oben'],['↓',0,1,'Unten'],['→',1,0,'Rechts']]){
    const b=newButton(arrow,()=>pan(dx,dy));b.setAttribute('aria-label',title);nav.append(b);
   }
   figure.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>camera(focus,Number(b.dataset.z)));
   function find(n){
     camera(n,2);const s=busy(n);if(s)describe(s);
   }
   function describe(s){
     status('Nr. '+fmt(s.seat)+' · '+detail(s)+(demo?(s.sample?' · Beispielname':' · Dein Teststein'):''));get('see').hidden=demo||!!s.held;
     get('see').onclick=()=>inspect(s.seat);
   }
   function moveSelection(){
     if(chosen.length)camera(chosen[0],chosen.length>5?1:2);
     else if(demo&&Number(get('position').value)>0)camera(Number(get('position').value),2);
     else camera(focus,2);
   }
   get('center').onclick=moveSelection;
   function update(){
     const ok=qty>0&&chosen.length===qty;
     put('equiv',!qty?'':demo?'kostenlos':fmt(qty)+(qty===1?' Stein':' Steine'));
     get('row').setAttribute('aria-pressed',String(linked));get('single').setAttribute('aria-pressed',String(!linked));
     options.querySelectorAll('[data-count]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.count*100===cent)));
     if(demo)get('center').textContent=chosen.length?'Zur Auswahl':'Zur Platznummer';
     put('summary',fmt(chosen.length)+' von '+fmt(qty)+' gewählt');
     get('list').replaceChildren();
     if(!chosen.length)get('list').textContent=linked&&qty>1?'Wähle die erste Nummer einer freien Reihe.':'Tippe auf ein Plus oder gib eine freie Nummer ein.';
     else{
      const block=chosen.length>1&&chosen.every((v,i)=>v===chosen[0]+i);
      const buttons=block?[chosen[0]]:chosen.slice(0,16);
      for(const n of buttons){
       const label='Nr. '+fmt(n)+(block?' – '+fmt(chosen.at(-1)):'');
       const b=newButton(label,()=>find(n));get('list').append(b);
      }
      if(!block&&chosen.length>buttons.length)get('list').append(' + '+(chosen.length-buttons.length));
     }
     if(demo){
       $('demo-add').disabled=!ok;$('demo-add').textContent=qty===1?'1 Teststein setzen':fmt(qty)+' Teststeine setzen';
     }else{
       $('set-brick').disabled=!ok||!!active;
       $('reserve-text').textContent=ok?(qty===1?'Platz '+fmt(chosen[0])+' wählen':fmt(qty)+' Steine für '+money(cent)+' wählen'):'Bitte Plätze auswählen';
       $('brick-kicker').textContent=(document.body.dataset.phase==='live'?'Eine Million Plätze':'Privater Probelauf')+' · '+(chosen.length?('Nr. '+fmt(chosen[0])+(chosen.length>1?' + '+fmt(chosen.length-1):'')):'Freie Wahl');
     }
     draw();if(!demo&&prev&&!active)pair();
   }
   function select(n,fromCanvas=false){
    announce('');get('see').hidden=true;
    if(active){find(n);return}
    if(!qty){announce('Bitte wähle zuerst eine gültige Anzahl.');return}
    if(!Number.isInteger(n)||n<1||n>1000000){announce('Bitte wähle eine Nummer von 1 bis 1.000.000.');return}
    get('position').value=n;
    const old=busy(n);
    if(old){find(n);describe(old);announce('Nr. '+fmt(n)+' ist belegt. Deine bisherige Auswahl bleibt erhalten.');return}
    if(linked||qty===1){
      if(xOf(n)+qty>1000){announce('Die Reihe endet vor dem letzten Stein. Wähle eine kleinere Startnummer in dieser Reihe oder „Einzeln“.');return}
      const list=Array.from({length:qty},(_,i)=>n+i);
      const taken=list.find(k=>busy(k));
      if(taken){find(taken);announce('Nr. '+fmt(taken)+' ist belegt. Bitte wähle eine freie Reihe.');return}
      chosen=list;
    }else if(chosen.includes(n)){chosen=chosen.filter(k=>k!==n)}
    else if(chosen.length<qty)chosen.push(n);
    else{announce('Alle Plätze gewählt. Tippe auf eine gewählte Nummer im Bild, um sie freizugeben.');return}
    if(demo&&movie)$('practice-note').textContent='Du kannst deine Auswahl noch ändern. Wähle eine Farbe und ein Zeichen. Wenn du magst, schreib deinen Namen dazu.';
    if(!fromCanvas)camera(n,linked&&qty>5?1:2);
    else{focus=n;hint()}
    update();
   }
   get('jump').onsubmit=e=>{e.preventDefault();select(Number(get('position').value))};
   canvas.onclick=e=>{
    if(!grid)return;const rect=canvas.getBoundingClientRect(),{x,y,w,h}=grid;
    const n=coordinate(x+clamp(Math.floor((e.clientX-rect.left)*w/rect.width),0,w-1),y+clamp(Math.floor((e.clientY-rect.top)*h/rect.height),0,h-1));
    if(zoom!==2){camera(n,zoom+1);if(zoom===2&&busy(n))describe(busy(n));return}
    select(n,true);
   };
   canvas.onkeydown=e=>{
     const dx={ArrowLeft:-1,ArrowRight:1},dy={ArrowUp:-1,ArrowDown:1};
     if(dx[e.key]||dy[e.key]){e.preventDefault();pan(dx[e.key]||0,dy[e.key]||0,true);status('Platz '+fmt(focus))}
     if(e.key==='Enter'||e.key===' '){e.preventDefault();select(focus,true)}
   };
   function count(){
    cent=demo?(/^\d{1,4}$/.test(get('amount').value)?Number(get('amount').value)*100:0):parse(get('amount').value);
    qty=cent<=100000?Math.floor(cent/100):0;
    announce('');const n=chosen[0]||Number(get('position').value)||focus;
    if(!qty){chosen=[];announce(demo?'Bitte 1 bis 1.000 Steine wählen.':'Bitte einen Betrag von 1 € bis 1.000 € wählen.');update();return}
    if(linked){chosen=[];select(n);update()}else{chosen=chosen.slice(0,qty);update()}
   }
   get('amount').oninput=count;
   for(const n of [1,5,10,25]){
    const b=newButton(n+(demo?'':' €'),()=>{get('amount').value=n;count()});b.dataset.count=n;
    options.querySelector('.quick-values').append(b);
   }
   get('single').onclick=()=>{if(linked){linked=false;chosen=[];announce('');camera(focus,2);update()}};
   get('row').onclick=()=>{linked=true;count()};
   get('clear').onclick=()=>{chosen=[];announce('');update()};
   function swatches(){
    for(const [id,values,key] of [['shades',colors.map(c=>c[0]),tone],['marks',signs,mark]]){
     const list=$(name+'-'+id);
     if(!list.children.length)values.forEach((value,i)=>{
       const b=newButton('',()=>{if(id==='marks')mark=i;else tone=i;swatches();draw();if(!demo)pair()});
       b.title=value;b.setAttribute('aria-label',value);
       if(id==='marks')b.append(icon(i));else b.style.setProperty('--swatch',colors[i][1]);
       list.append(b);
     });
     [...list.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(key===i)));
    }
   }
   function pair(){
    if(demo)return;
    const a=prev?{...prev,name:prev.name||'Nr. '+fmt(prev.seat)}:family;
    const b=active?{...active,name:active.name||'Von Herzen'}:null;
    const welcome=!!prev&&!active;
    $('welcome').hidden=!welcome;
    if(welcome){
      const me=own(),seat=chosen[0];
      showPair('welcome-pair',a,{...me,name:me.name||'Dein Stein'},!!seat);
      $('welcome-start').textContent=chosen.length<qty?'Freie Plätze wählen':qty===1&&seat?'Platz '+fmt(seat)+' gestalten':'Auswahl gestalten';
      $('welcome-hint').textContent=seat?'Für dich ausgewählt · Nr. '+fmt(seat)+(chosen.length>1?' und '+fmt(chosen.length-1)+' weitere':'')+'. Du kannst frei wählen.':'Wähle einen freien Platz im Bild.';
    }
    intro.renderPair(active?family:a);
    if(b)showPair('result-pair',a,b,true);

   }
   function set(n,parent=null,item=null){
    prev=parent;active=item;input.value=item?.name||'';tone=item?.tone??(parent?.tone===3?1:3);mark=item?.mark??((parent?.mark??0)+1)%5;
    linked=true;chosen=n?[n]:[];cent=100;qty=1;get('amount').value=1;get('position').value=n||'';
    if(!demo){$('from-demo').hidden=true;form.hidden=options.hidden=!!active;finish.hidden=!active;$('stone-again').hidden=!active;pair()}
    visible.clear();announce('');swatches();
    camera(n||1,item||parent?2:demo?1:0);update();
   }
   const draft=()=>({...own(),seat:chosen[0],seats:[...chosen],cents:cent,parent:prev?.id||null,via:prev?.seat||null});
   function validInput(){return valid(clean(input.value))&&qty>0&&chosen.length===qty}
   input.addEventListener('input',()=>{announce('');draw();if(!demo&&prev&&!active)pair()});
   root.addEventListener('resize',()=>{const [w,h]=widths();if(grid&&(grid.w!==w||grid.h!==h))redraw()});
   if(demo){
    const start=sampleStart+12;
    examples.forEach((label,i)=>{
     const n=sampleStart+Math.floor(i/12)*1000+i%12;
     samples.set(n,{seat:n,name:label,tone:(i*3+Math.floor(i/12))%5,mark:i%5,sample:true});
     const b=newButton(label,()=>{showExample(n);$('demo-steine').scrollIntoView({block:'start',behavior:'instant'});$('practice-title').focus({preventScroll:true})});
     b.title='Nr. '+fmt(n);$('names-list').append(b);
    });
    function showExample(id){
      find(id);
      $('practice-note').textContent='Hier steht „'+detail(busy(id))+'“ auf Platz '+fmt(id)+'. Tippe auf „'+get('center').textContent+'“ oder gib direkt eine freie Nummer ein.';
    }
    movie=root.HausFilm({photo,art,samples,placed,reframe:id=>id?showExample(id):draw()});
    let last=null;
    $('take-choice').onclick=async()=>{
      if(!last)return;
      const btn=$('take-choice');btn.disabled=true;$('take-error').textContent='';
      try{await transfer(last)}catch(err){$('take-error').textContent=err.message}finally{btn.disabled=false}
    };
    function reset(){
     $('demo-take').hidden=true;last=null;
     placed.clear();set(start);camera(sampleStart+5006,1);
     movie.personal([]);
     $('practice-note').textContent='Ein Teststein ist für dich vorausgewählt. Tippe auf „Namen“, um einzelne Steine zu lesen. Wähle ein Plus für einen anderen Platz.';
     $('demo-label').textContent='120 Beispielsteine · 0 eigene Teststeine';
    }
    reset();
    $('demo-reset').onclick=()=>{
      reset();$('examples-list').open=false;
      $('demo-steine').scrollIntoView({block:'start',behavior:'instant'});
      $('practice-title').focus({preventScroll:true});
    };
    form.onsubmit=e=>{
     e.preventDefault();if(!validInput()){announce('Bitte prüfe Auswahl und Namen.');return}
     if(chosen.some(n=>busy(n))){announce('Bitte wähle nur freie Steine.');return}
     const numbers=[...chosen],total=numbers.length;
     last={...draft(),linked};$('demo-take').hidden=false;$('take-error').textContent='';
     $('take-choice').textContent='Auswahl übernehmen · '+money(cent);
     $('take-info').textContent='Für '+fmt(total)+(total===1?' Platz. ':' Plätze. ')+(document.body.dataset.phase==='live'?'Die Zahlung bestätigst du später.':'Privater Test ohne Abbuchung.')+' Wir prüfen nur, ob die Nummern frei sind.';
     for(const seat of numbers)placed.set(seat,{...own(),seat,name:own().name||'Dein Test',placeholder:!own().name});
     const first=numbers[0];
     let n=numbers.at(-1)%1000000+1;
     while(busy(n)&&n!==first)n=n%1000000+1;
     chosen=[];get('position').value=n;input.value='';camera(first,2);update();
     $('demo-label').textContent='120 Beispielsteine · '+fmt(placed.size)+(placed.size===1?' eigener Teststein':' eigene Teststeine');
     movie.personal(numbers.map(seat=>placed.get(seat)));
     $('practice-note').textContent=(total===1?'Dein Teststein sitzt.':'Alle '+fmt(total)+' Teststeine sitzen.')+' Dein Stein auf Platz '+fmt(first)+' eröffnet jetzt den Zeitraffer. Nur du siehst ihn.';
     status('Deine Teststeine verschwinden, wenn du die Seite neu lädst.');
     $('demo-steine').scrollIntoView({block:'start',behavior:'instant'});
     $('demo-watch').focus({preventScroll:true});
    };
   }
   return {set,own,pair,redraw,draw,draft,valid:validInput,
    freeNear(n){
     for(let i=0;i<1000000;i++){
       const here=(n-1+i)%1000000+1;
       if(!busy(here))return here;
     }
     return 0;
    },
    previewSeat(label,n){
     if(!demo)return;
     if(n&&busy(n)){
       const free=this.freeNear(n);
       if(free)intro.pin.choose(free,true);
       n=free;
     }
     if(n&&!placed.size&&qty===1&&linked){
       chosen=[n];get('position').value=n;camera(n,2);update();
     }
     if(!placed.size&&(!input.value||input.value===trialLabel)){
       input.value=trialLabel=label;
       if(label){tone=1;mark=2;swatches()}
       update();
     }
     return n;
    },
    showFilm(label,n){
     if(!demo)return;
     n=this.previewSeat(label,n);
     if(location.hash!=='#demo-steine')history.pushState(null,'','#demo-steine');
     movie.showName(label,n);
    },
    openMap(n){
     if(!demo)return;
     if(location.hash!=='#demo-steine')history.pushState(null,'','#demo-steine');
     if(n)n=this.previewSeat(intro.value(),n);
     movie.openMap();
     if(n){camera(n,2);status(chosen.includes(n)?'Deine Auswahl · Platz '+fmt(n):'Demo · Platz '+fmt(n)+' im Mittelpunkt. Tippe auf ein Plus, um ihn auszuwählen.')}
     else camera(focus,0);
    },
    refreshMovie:()=>movie?.refresh(),
    explore(n){
     camera(n,2);
     if(!active)status('Platz '+fmt(n)+' im Mittelpunkt. Tippe auf ein Plus, um einen Platz auszuwählen.');
    },
    parent(){return active?null:prev},
    adopt(d){
     cent=d.cents;qty=d.seats.length;chosen=[...d.seats];linked=d.linked;
     tone=d.tone;mark=d.mark;input.value=d.name;
     get('amount').value=String(cent/100).replace('.',',');get('position').value=chosen[0];
     swatches();camera(chosen[0],linked&&qty>5?1:2);update();
    },
    check(){if(!validInput())return;return call('auswahl',{seats:chosen})},
    reject(nums){
     const original=chosen.slice(),bad=new Set(nums);
     chosen=original.filter(n=>!bad.has(n));linked=linked&&!chosen.length;
     const missing=original.length-chosen.length;
     get('position').value=chosen[0]||'';
     camera(nums[0]||focus,2);update();
     if(!missing)return;
     const hint=missing===1?'Nr. '+fmt(nums[0])+' ist schon belegt.':chosen.length?fmt(missing)+' deiner Plätze sind schon belegt.':'Alle '+fmt(missing)+' gewählten Plätze sind schon belegt.';
     announce(hint+(chosen.length?' Die freien Plätze bleiben ausgewählt.':'')+' Du kannst selbst neu wählen oder dir helfen lassen.');
     suggest.hidden=false;suggest.disabled=false;
     suggest.textContent=missing===1?'Freien Platz suchen':linked?'Freie Reihe suchen':fmt(missing)+' freie Plätze suchen';
     const findFree=async()=>{
       suggest.disabled=true;
       try{
         const next=await root.Zuhause.suggest(original,nums,linked,async seats=>(await call('auswahl',{seats})).items.map(item=>item.seat));
         if(suggest.onclick!==findFree)return;
         if(!next){announce('Hier sind zu wenige passende Plätze frei. Wähle einen anderen Bereich oder einzelne Plätze.');return}
         chosen=next;get('position').value=chosen[0];
         announce('');camera(chosen[0],linked&&qty>5?1:2);update();
         $('from-demo').hidden=false;
         $('from-demo').textContent='Dein neuer Vorschlag ist ausgewählt. Prüfe die Nummern in Ruhe. Noch ist nichts reserviert.';
         get('position').focus({preventScroll:true});
       }catch{
         if(suggest.onclick===findFree){put('error','Die Suche ist gerade nicht möglich. Bitte versuche es noch einmal.');suggest.disabled=false}
       }
     };
     suggest.onclick=findFree;
    },
    heading(a,b){const em=document.createElement('em');em.textContent=b;$('brick-title').replaceChildren(a+' ',em)},
    camera(){$('dein-stein').dataset.view='choose';camera(focus,0)},
    go(){
     $('dein-stein').dataset.view=active?'thanks':'choose';
     redraw();$('dein-stein').scrollIntoView({block:'start',behavior:'instant'});$('brick-title').focus({preventScroll:true})},
    animate(){if(!root.matchMedia('(prefers-reduced-motion: reduce)').matches)$('result-pair').animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:420})},
   };
  }
  const main=board(false),test=board(true);
  function repaint(){main.pair();main.draw();test.draw();test.refreshMovie()}
  photo.addEventListener('load',repaint);texture.onload=repaint;texture.src='mosaik-ton.webp';
  document.fonts?.ready.then(repaint);
  $('hero-map').hidden=false;$('first-stone').hidden=false;
  $('phone-map').onclick=$('hero-map').onclick=e=>{e.preventDefault();test.openMap(intro.pin.has()?intro.pin.seat():null)};
  return {...main,parse,trialName:intro.value,clearTrial:intro.clear,artist:art,refreshImage:async()=>{await pixels.refresh();main.draw()},icon,showPair,poster:(canvas,item,qr)=>art().poster(canvas.getContext('2d'),photo,item,qr)};
 }
 root.Nachbarn={start,colors,signs,money};
})(window);


;
'use strict';
const byId=id=>document.getElementById(id);
const menu=byId('menu-toggle'), links=byId('nav-links');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');
}
menu.hidden=false;
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
});
document.addEventListener('click',event=>{if(!menu.contains(event.target)) setMenu(false)});
document.addEventListener('focusin',event=>{if(!event.target.closest('.navigation')) setMenu(false)});
function updateLocation(){
  for(const a of links.children){
    if(location.hash===a.hash) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  const dest=byId(location.hash.slice(1));
  if(!dest) return;
  if(dest.tagName==='DETAILS') dest.open=true;
  const container=dest.closest('details');
  if(container) container.open=true;
}
window.addEventListener('hashchange',updateLocation);
updateLocation();
function saveFile(blob,name){
 showPicture(URL.createObjectURL(blob),name,'Deine Wunschkarte','Dein Wunsch für Emily',blob);
}

const $=byId;
const preview=document.body.dataset.phase!=='live';
const CONFIG={projectUrl:preview?'https://einhaus-vielenamen.github.io/':location.origin+'/'};
const pending=$('display-name'),wish=$('wish');
const modal=$('info-dialog'),shareSheet=$('share-sheet'),pictures=$('picture-sheet');
const normalise=value=>value.trim().replace(/\s+/gu,' ');
function openSheet(sheet){
 if(sheet.open)return;
 if(typeof sheet.showModal==='function')sheet.showModal();else sheet.setAttribute('open','');
 document.documentElement.classList.add('overlay');
 sheet.scrollTop=0;
}
function closeSheet(sheet){
 if(!sheet.open)return;
 if(typeof sheet.close==='function')sheet.close();else{sheet.removeAttribute('open');sheet.dispatchEvent(new Event('close'))}
}
for(const sheet of [modal,shareSheet,pictures,$('hello-sheet'),$('euro-sheet'),$('story-sheet')]){
 sheet.querySelector('[data-close]').onclick=()=>closeSheet(sheet);
 sheet.addEventListener('close',()=>{
  if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('overlay');
  if(sheet===pictures&&!pictures.open){
   const image=$('exported');
   if(image.src.startsWith('blob:'))URL.revokeObjectURL(image.src);
   $('native-picture').hidden=true;$('native-picture').onclick=null;
   image.onload=null;image.removeAttribute('src');$('download-image').removeAttribute('href');
  }
 });
 sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet(sheet);
 });
}
function previewCard(){
 $('name-preview').textContent=normalise(pending.value)||'Von Herzen';
 $('wish-preview').textContent=normalise(wish.value)||'Ein Zuhause voller Lachen und eine Tür, die dir immer offen steht.';
 $('remaining').textContent='· '+wish.value.length+' von 140 Zeichen';
 $('wish-feedback').textContent='';wish.setCustomValidity('');
}
wish.oninput=previewCard;pending.oninput=previewCard;
$('preview-form').onsubmit=e=>e.preventDefault();

previewCard();
$('project-url').value=CONFIG.projectUrl;
if(!preview)$('general-tip').textContent='Der allgemeine Link enthält keine persönlichen Angaben.';
function showPicture(url,name,title,description,blob){
 if(modal.open||shareSheet.open||pictures.open)return;
 $('picture-title').textContent=title;
 $('exported').src=url;$('exported').alt=description;
 $('download-image').href=url;$('download-image').download=name;
 const send=$('native-picture');
 send.hidden=true;send.onclick=null;
 function offerFile(fileBlob){
  if(preview&&name.startsWith('Einladung-'))return;
  if(!fileBlob||$('exported').getAttribute('src')!==url||!navigator.share||!navigator.canShare||typeof File!=='function')return;
  try{
   const file=new File([fileBlob],name,{type:fileBlob.type});
   if(navigator.canShare({files:[file]})){
    send.hidden=false;
    send.onclick=async()=>{
     try{await navigator.share({files:[file]})}
     catch(err){if(err.name!=='AbortError')send.hidden=true}
    };
   }
  }catch{}
 }
 const img=$('exported');
 if(blob)offerFile(blob);
 else if(navigator.share&&navigator.canShare){
  const prepare=()=>{
   if(img.getAttribute('src')!==url||!img.naturalWidth)return;
   try{
    const sheet=document.createElement('canvas');
    sheet.width=img.naturalWidth;sheet.height=img.naturalHeight;
    sheet.getContext('2d').drawImage(img,0,0);
    sheet.toBlob(offerFile,'image/jpeg',.95);
   }catch{}
  };
  if(img.complete)prepare();else img.onload=prepare;
 }
 openSheet(pictures);
}
$('share-comic').onclick=()=>showPicture('bilder/familiencomic-story.jpg','Familiencomic-Story.jpg','Comic für deine Story','Familiencomic am Türrahmen, mit QR-Code für die öffentliche Projektseite.');
$('share-image').onclick=()=>showPicture('bilder/ein-zuhause-hausprojekt.jpg','Ein-Zuhause-fuer-Emily.jpg','Bild zum Teilen','Wunschbild, Projektadresse und Hinweis zum Mithelfen.');

// Immer die bestehende Projektadresse teilen. Keine Eingaben, URL-Parameter oder Zahlungsdaten.
const shareData={title:'Ein Zuhause für Emily',text:'Wo wäre dein Platz? Tippe ins Bild und schau zu, wie aus einer Million Steinen ein Zuhause für Emily entsteht.',url:CONFIG.projectUrl};
if($('whatsapp')){
 const body=encodeURIComponent(shareData.text+'\n'+shareData.url);
 $('whatsapp').href='https://wa.me/?text='+body;
 $('email-share').href='mailto:?subject='+encodeURIComponent(shareData.title)+'&body='+body;
}
let toast;
function notify(msg){
 clearTimeout(toast);$('share-status').textContent=msg;
 toast=setTimeout(()=>$('share-status').textContent='',2900);
}
function options(){
 $('copy-result').textContent='';
 openSheet(shareSheet);
}
async function shareProject(){
 if(typeof navigator.share==='function'){
  try{await navigator.share(shareData);return}
  catch(e){if(e.name==='AbortError')return}
 }
 options();
}
async function copyProject(){
 try{
  await navigator.clipboard.writeText(CONFIG.projectUrl);
  if(shareSheet.open)$('copy-result').textContent='Link zur Projektseite kopiert.';
  else notify('Link zur Projektseite kopiert.');
 }catch{
  options();$('project-url').focus();$('project-url').select();
  $('copy-result').textContent='Kopiere den markierten Link.';
 }
}
for(const b of document.querySelectorAll('[data-share]'))b.onclick=options;
$('share-native').hidden=typeof navigator.share!=='function';
$('share-native').onclick=shareProject;
for(const b of document.querySelectorAll('[data-copy]'))b.onclick=copyProject;
const choices=$('first-choice'),dock=$('dock');
const localOptions=Array.from(document.querySelectorAll('main .actions:not(#first-choice),.wish-buttons,#set-brick'));
const navPay=document.querySelector('.nav-actions [data-open-paypal]');
function updateDock(){
 const scrolled=choices.getBoundingClientRect().bottom<(window.innerWidth>760?document.querySelector('.mast').offsetHeight:0);
 const space=window.innerHeight;
 const stage=byId('demo-workshop').getBoundingClientRect();
 const demo=byId('demo-steine').getBoundingClientRect();
 const hasChoice=(demo.top<space*.8&&demo.bottom>20)||(stage.top<space*0.7&&stage.bottom>space*0.3)||localOptions.some(group=>{
  const box=group.getBoundingClientRect();
  return box.height>0&&box.bottom>12&&box.top<space-24;
 });
 const typing=document.activeElement?.matches('input:not([type=range]), textarea');
 dock.hidden=!scrolled||hasChoice||typing;
 navPay.hidden=!scrolled;
}
updateDock();
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(updateDock);
 for(const target of [choices,...localOptions])watch.observe(target);
}
for(const type of ['scroll','resize','focusin','focusout','pageshow'])window.addEventListener(type,updateDock,{passive:true});

// Das Kartenmotiv und die Eingaben erst beim gezielten Erstellen zusammenführen.
$('download-wish').onclick=async()=>{
 const message=normalise(wish.value),author=normalise(pending.value)||'Von Herzen';
 if(!message){
  wish.setCustomValidity('Schreib zuerst deinen Wunsch für Emily oder wähle einen Vorschlag.');
  wish.focus();wish.reportValidity();return;
 }
 const status=$('wish-feedback'),button=$('download-wish');
 const motif=$('card-art').dataset.motif||'messen';
 button.disabled=true;status.textContent='Deine Karte entsteht …';
 try{
  const painting=new Image();
  const pictureReady=src=>new Promise((resolve,reject)=>{
    painting.onload=resolve;painting.onerror=reject;painting.src=src;
  });
  await Promise.all([pictureReady('bilder/album/'+motif+'-1425.webp').catch(()=>pictureReady('bilder/album/'+motif+'-750.webp')),document.fonts.ready]);
  const canvas=document.createElement('canvas');
  canvas.width=1200;canvas.height=1500;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffcf5';ctx.fillRect(0,0,1200,1500);
  ctx.strokeStyle='#cbbd9e';ctx.lineWidth=2;ctx.strokeRect(26,26,1148,1448);
  ctx.drawImage(painting,54,54,1092,728);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='italic 400 74px Fraunces,Georgia,serif';ctx.fillStyle='#10392f';
  ctx.fillText('Für dich, Emily.',600,875);
  function block(text,mid,size,family,maxHeight){
   const parts=typeof Intl.Segmenter==='function'?new Intl.Segmenter('de',{granularity:'grapheme'}):null;
   const letters=word=>parts?[...parts.segment(word)].map(x=>x.segment):Array.from(word);
   let lines=[];
   for(;size>=20;size-=2){
    ctx.font=family.replace('{}',size);lines=[];let line='';
    for(const word of text.split(' ')){
     if(line&&ctx.measureText(line+' '+word).width>1004){lines.push(line);line=''}
     if(line)line+=' ';
     for(const letter of letters(word)){
      if(line&&ctx.measureText(line+letter).width>1004){lines.push(line);line=''}
      line+=letter;
     }
    }
    if(line)lines.push(line);
    if(lines.length*size*1.3<maxHeight)break;
   }
   lines.forEach((s,i)=>ctx.fillText(s,600,mid+(i-(lines.length-1)/2)*size*1.3,1008));
  }
  ctx.fillStyle='#193c32';block(message,1082,52,'400 {}px DM,system-ui,sans-serif',280);
  ctx.fillStyle='#99451f';block(author,1304,58,'italic 400 {}px Fraunces,serif',144);
  ctx.fillStyle='#50665b';ctx.font='700 27px DM,sans-serif';ctx.fillText('Ein Haus – viele Namen    ·    einhaus-vielenamen.github.io',600,1415);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error();
  if(normalise(wish.value)!==message||(normalise(pending.value)||'Von Herzen')!==author||($('card-art').dataset.motif||'messen')!==motif){
   status.textContent='Du hast deine Karte verändert. Erstelle sie noch einmal.';return;
  }
  if(document.querySelector('dialog[open]')){status.textContent='Tippe noch einmal auf „Karte erstellen“.';return}
  saveFile(blob,'Ein-Wunsch-fuer-Emily.png');status.textContent='Deine Karte ist fertig. Sie bleibt privat, bis du sie teilst.';
 }catch{status.textContent='Deine Karte konnte nicht erstellt werden. Prüfe deine Verbindung oder speichere die Vorschau als Screenshot.'}
 finally{button.disabled=false}
};

;
'use strict';
// Blättern, vormerken und gestalten läuft auf dem Gerät. Kein Serverzustand.
(()=>{
 const get=id=>document.getElementById(id);
 const strip=get('album').querySelector('.chapters');
 const chapters=[...strip.querySelectorAll('button')];
 const pictures=get('comic-pictures');
 const panels=[...pictures.querySelectorAll('[data-panel]')];
 const captions=[...get('comic-caption').querySelectorAll('article')];
 const artButtons=[...document.querySelectorAll('[data-motif]')], art=get('card-art');
 const examples=[...document.querySelectorAll('[data-example]')];
 const text=get('wish');
 let page=0,down=null;
 function chooseArt(name){
  if(!artButtons.some(b=>b.dataset.motif===name))return;
  artButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.motif===name)));
  art.dataset.motif=name;art.src='bilder/album/'+name+'-750.webp';
  get('wish-feedback').textContent='';
 }
 function select(i,focus){
  page=(i+chapters.length)%chapters.length;
  const name=chapters[page].dataset.page;
  chapters.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===page)));
  panels.forEach(f=>{f.hidden=f.dataset.panel!==name});
  captions.forEach(c=>{c.hidden=c.dataset.caption!==name});
  if(focus)chapters[page].focus({preventScroll:true});
  if(!panels[page].hidden)panels[page].querySelector('img').loading='eager';
 }
 chapters.forEach((button,k)=>{
  button.onclick=()=>select(k,false);
  button.onkeydown=e=>{
   const keys={ArrowRight:k+1,ArrowLeft:k-1,Home:0,End:chapters.length-1};
   if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key],true)}
  };
 });
 pictures.addEventListener('touchstart',e=>{
  down=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
 },{passive:true});
 pictures.addEventListener('touchcancel',()=>{down=null},{passive:true});
 pictures.addEventListener('touchend',e=>{
  if(!down||!e.changedTouches.length)return;
  const t=e.changedTouches[0],x=t.clientX-down[0],y=t.clientY-down[1];
  down=null;
  if(Math.abs(x)>40 && Math.abs(x)>1.5*Math.abs(y))select(page+(x<0?1:-1),false);
 },{passive:true});
 get('album-to-card').addEventListener('click',()=>chooseArt(chapters[page].dataset.page));
 strip.hidden=false;
 for(const b of artButtons)b.onclick=()=>chooseArt(b.dataset.motif);
 get('card-art').dataset.motif='messen';
 document.querySelector('.art-picker').hidden=false;
 const updateExamples=()=>examples.forEach(b=>b.setAttribute('aria-pressed',String(text.value===b.dataset.example)));
 for(const b of examples)b.onclick=()=>{
  text.value=b.dataset.example;
  text.dispatchEvent(new Event('input',{bubbles:true}));
 };
 text.addEventListener('input',updateExamples);
 document.querySelector('.inspiration').hidden=false;
 // Bei ausgeschaltetem JavaScript bleibt der vollständige Brief als Aufklappelement lesbar.
 const letter=get('letter-sheet'),trigger=get('open-letter');
 if(typeof letter.showModal==='function'){
  const source=get('fuer-emily');
  get('handwriting').append(source.querySelector('article').cloneNode(true));
  const readLetter=()=>{
   if(!letter.open&&!document.querySelector('dialog[open]')){
    letter.showModal();document.documentElement.classList.add('overlay');letter.scrollTop=0;
   }
  };
  trigger.hidden=false;trigger.onclick=readLetter;
  get('family-letter').hidden=true;
  letter.querySelector('[data-close]').onclick=()=>letter.close();
  letter.addEventListener('click',e=>{
   if(e.target!==letter)return;
   const box=letter.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)letter.close();
  });
  letter.addEventListener('close',()=>{
   if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('overlay');
   if(location.hash==='#fuer-emily')history.replaceState(null,'','#unsere-geschichte');
  });
  const deepLink=()=>{if(location.hash==='#fuer-emily'){
   get('unsere-geschichte').scrollIntoView({block:'start'});readLetter();
  }};
  window.addEventListener('hashchange',deepLink);deepLink();
  window.addEventListener('pageshow',e=>{if(e.persisted&&letter.open)letter.close()});
 }
 const navItems=[...get('nav-links').querySelectorAll('a[href^="#"]')];
 const sections=navItems.map(a=>get(a.hash.slice(1)));
 const highlight=()=>{
  const edge=Math.min(196,window.innerHeight*.26);
  let current=sections.findIndex(el=>{const r=el.getBoundingClientRect();return r.top<=edge&&r.bottom>edge});
  navItems.forEach((a,i)=>{
   if(i===current)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
 };
 if('IntersectionObserver' in window){
  let pending=false;
  const request=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;highlight()})}};
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});
  addEventListener('hashchange',request);request();
 }
})();

;
'use strict';
// Die Namensprobe und der Kartengruß arbeiten ausschließlich mit lokalen Eingaben.
(function(root){
 const clamp=v=>Math.min(1,Math.max(0,v));
 const ease=v=>.5-.5*Math.cos(Math.PI*clamp(v));
 const duration=3520;
 function view(ms){
   const zoom=ease((ms-310)/2560);
   return {span:2.55*Math.pow(12/2.55,zoom),reveal:clamp((ms-1300)/2220)};
 }
 function grid(labels,name){
   const cells=[];
   for(let j=0;j<8;j++)for(let i=0;i<15;i++){
     const k=j*15+i,featured=i===7&&j===3;
     const delay=.74*Math.hypot((i-7)/7,(j-3)/4)/Math.SQRT2+.05*(.5+.5*Math.sin(k*79));
     cells.push({i,j,featured,delay,name:featured?name||'Emily':labels[k],
       tone:featured?(name?1:0):[0,3,2,1,3,4,0,2,3,1,2][(i+j*4)%11],mark:featured?(name?2:0):(i*3+j)%5});
   }
   return cells;
 }
 function start({art,photo,examples,showFilm}){
   const get=id=>document.getElementById(id);
   const name=get('try-name');
   const {clean,valid}=root.Ton;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const value=()=>valid(clean(name.value))?clean(name.value):'';
   const canvas=get('name-film'),button=get('replay-names'),ctx=canvas.getContext('2d');
   const pin=root.Ort.start(photo,name,value);
   let raf=0,atlas=null;
   function renderPair(){
     const bad=!valid(clean(name.value));
     name.setAttribute('aria-invalid',String(bad));
     name.style.fontSize=Math.max(16,Math.min(25,182/Math.max(1,name.value.length*.65)))+'px';
     get('try-warning').hidden=!bad;
     get('try-warning').textContent=bad?'Bitte gib einen kurzen Namen ein, zum Beispiel „Mia“.':'';
     pin.position();
   }
   function state(on){
     button.setAttribute('aria-label',on?'Namensanimation überspringen':'Namensanimation wiederholen');
     button.querySelector('use').setAttribute('href',on?'#pause':'#zurueck');
     get('cover-label').textContent=on?'Namensdemo · KI':'Demo · KI-Wunschbild';
     get('first-stone').style.visibility=on?'hidden':'visible';
     canvas.hidden=!on;
   }
   function end(){
     if(!atlas)return;
     cancelAnimationFrame(raf);raf=0;state(false);
     atlas.width=atlas.height=1;atlas=null;canvas.width=canvas.height=1;
   }
   function play(){
     if(!ctx||!photo.complete||!photo.naturalWidth)return;
     if(atlas)end();
     const rect=get('explore').getBoundingClientRect();
     if(!rect.width||!rect.height)return;
     const ratio=Math.min(2,root.devicePixelRatio||1,1440/rect.width,1200/rect.height);
     const W=canvas.width=Math.ceil(rect.width*ratio),H=canvas.height=Math.ceil(rect.height*ratio);
     const cells=grid(examples,value()),sw=204,sh=118;
     atlas=document.createElement('canvas');atlas.width=15*sw;atlas.height=8*sh;
     const g=atlas.getContext('2d'),brush=art();
     for(const cell of cells)brush.block(g,cell.i*sw+1,cell.j*sh+1,sw-2,sh-2,cell,cell.j+cell.i);
     // A high-resolution central stone keeps the engraved name legible up close.
     const face=document.createElement('canvas');face.width=720;face.height=416;
     brush.block(face.getContext('2d'),5,6,710,405,cells[52],10);
     state(true);
     let startAt,previous=-60;
     function tick(now){
       if(!atlas)return;
       if(startAt==null)startAt=now;
       const t=now-startAt;
       if(t>=duration||document.hidden){end();return}
       raf=requestAnimationFrame(tick);
       if(t-previous<31)return;
       previous=t;
       const {span,reveal}=view(t);
       const w=Math.max(W/span,H/(7*sh/sw)),h=w*sh/sw;
       ctx.clearRect(0,0,W,H);
       ctx.fillStyle='rgba(15,48,41,'+(1-ease(reveal/.25))+')';
       ctx.fillRect(0,0,W,H);
       for(const cell of cells){
         const x=W/2+(cell.i-7.5)*w,y=H*.415+(cell.j-3.5)*h;
         if(x>W||y>H||x+w<0||y+h<0)continue;
         const turn=ease((reveal-cell.delay)/.21);
         if(turn>=1)continue;
         const bh=Math.cos(turn*Math.PI/2)*h;
         const top=y+(h-bh)*.55;
         ctx.globalAlpha=1-turn*turn;
         if(cell.featured)ctx.drawImage(face,x,top,w,bh);
         else ctx.drawImage(atlas,cell.i*sw,cell.j*sh,sw,sh,x,top,w,bh);
         if(turn>0){
           ctx.fillStyle='#ffcf91';ctx.fillRect(x+2,top+bh-1,w-4,Math.min(5,h*.07)*Math.sin(turn*Math.PI));
         }
       }
       ctx.globalAlpha=1;
     }
     raf=requestAnimationFrame(tick);
   }
   button.hidden=!ctx;button.onclick=()=>atlas?end():play();
   name.onfocus=end;
   name.oninput=()=>{end();renderPair()};
   function toFilm(){
     if(!valid(clean(name.value))){name.focus();return}
     end();name.blur();showFilm(value(),pin.has()?pin.seat():0);
   }
   name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();toFilm()}};
   for(const anchor of document.querySelectorAll('a[href="#demo-steine"]:not(#phone-map):not(#hero-map)')){
     anchor.onclick=e=>{
       if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
       e.preventDefault();toFilm();
     };
   }
   for(const event of ['pointerdown','keydown'])document.addEventListener(event,e=>{
     if(!button.contains(e.target))end();
   },{capture:true,passive:true});
   document.addEventListener('visibilitychange',()=>{if(document.hidden)end()});
   root.addEventListener('scroll',()=>{if(root.scrollY>64)end()},{passive:true});
   reduced.addEventListener?.('change',end);
   renderPair();
   const ready=Promise.all([document.fonts.ready,photo.decode()]);
   ready.then(()=>renderPair()).catch(()=>end());

   const euro=get('euro-sheet'),hello=get('hello-sheet');
   get('one-euro').onclick=()=>openSheet(euro);
   get('more-euro').onclick=()=>closeSheet(euro);
   const from=get('hello-from'),to=get('hello-to'),card=get('hello-picture'),make=get('make-hello');
   let qr;
   function drawCard(){
     const a=clean(from.value),b=clean(to.value),error=get('hello-error');
     make.disabled=true;
     card.hidden=!valid(a)||!valid(b);
     if(card.hidden){error.textContent='Bitte nutze kurze Namen ohne Sonderzeichen.';return}
     if(!photo.naturalWidth){error.textContent='Das Bild wird noch geladen.';return}
     error.textContent='';
     const c=card.getContext('2d'),ink='#103e34',rust='#a64927';
     const label=(str,y,font,fill=ink,w=960)=>{
       c.font=font;c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.fillText(str,540,y,w);
     };
     c.fillStyle='#fff9ed';c.fillRect(0,0,1080,1350);
     c.drawImage(photo,0,0,1080,600);
     const shade=c.createLinearGradient(0,375,0,600);
     shade.addColorStop(0,'#062d2600');shade.addColorStop(1,'#062d26bb');
     c.fillStyle=shade;c.fillRect(0,370,1080,230);
     c.save();c.translate(45,458);c.scale(990/1080,990/1080);
     art().pair(c,{name:a||'Ich',tone:0,mark:0},{name:b||'Du',tone:3,mark:2},{on:true});
     c.restore();
     label('Wenn ich an Zuhause denke,',788,'66px Fraunces');
     label('denke ich an dich.',890,'italic 91px Fraunces',rust);
     c.strokeStyle='#e5905b';c.lineWidth=5;c.beginPath();c.moveTo(310,962);c.quadraticCurveTo(600,930,762,955);c.stroke();
     qr??=root.makeLocalQR(CONFIG.projectUrl);
     const step=Math.floor(232/qr.length),side=step*qr.length,left=Math.floor((1080-side)/2);
     c.fillStyle='#fff';c.fillRect(left,1000,side,side);c.fillStyle=ink;
     qr.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')c.fillRect(left+step*x,1000+y*step,step,step)}));
     label('E I N  H A U S    ·    V I E L E  N A M E N',1256,'700 27px DM');
     label('Kostenloser Gruß für dich  ·  KI-Wunschbild',1300,'29px DM','#516b5c');
     card.setAttribute('aria-label','Grußkarte mit den Namen „'+(a||'Ich')+'“ und „'+(b||'Du')+'“. Wenn ich an Zuhause denke, denke ich an dich.');
     make.disabled=false;
   }
   get('greet').onclick=async()=>{
     if(get('share-sheet').open)closeSheet(get('share-sheet'));
     from.value=value();to.value='';make.disabled=true;openSheet(hello);
     try{await ready;drawCard()}catch{get('hello-error').textContent='Das Bild konnte nicht geladen werden. Bitte lade die Seite neu.'}
   };
   from.oninput=to.oninput=drawCard;
   hello.addEventListener('close',()=>{to.value='';from.value='';card.getContext('2d').clearRect(0,0,1080,1350)});
   make.onclick=async()=>{
     make.disabled=true;
     try{
       const file=await new Promise(resolve=>card.toBlob(resolve,'image/png'));
       if(!file)throw Error();
       if(!hello.open)return;
       const description=card.getAttribute('aria-label');
       closeSheet(hello);
       showPicture(URL.createObjectURL(file),'Zuhause-mit-dir.png','Deine Grußkarte',description,file);
     }catch{get('hello-error').textContent='Bitte versuche es noch einmal.'}
     finally{make.disabled=false}
   };
   return {renderPair,value,pin,clear(){name.value='';pin.reset();renderPair()}};
 }
 root.Auftakt={start,grid,view,duration};
})(typeof window==='undefined'?globalThis:window);

;(()=>{
 const id=s=>document.getElementById(s);
 window.Nachbarn.start({call:async()=>({items:[],rows:[]}),inspect:()=>{},transfer:async()=>{}});

})();
