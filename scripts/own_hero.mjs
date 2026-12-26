// Encrypts a hero for the personal link: node scripts/own_hero.mjs hero.glb key.txt  → public/models/own.bin
// key.txt holds the key (made on the first run) and must never be committed. The same key for a new model keeps the old link working.
import fs from 'node:fs'
import crypto from 'node:crypto'
const [glb, keyFile] = process.argv.slice(2)
if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, crypto.randomBytes(32).toString('base64url'))
const key = Buffer.from(fs.readFileSync(keyFile, 'utf8').trim(), 'base64url'), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv)
fs.writeFileSync('public/models/own.bin', Buffer.concat([iv, c.update(fs.readFileSync(glb)), c.final(), c.getAuthTag()]))
console.log('public/models/own.bin')
