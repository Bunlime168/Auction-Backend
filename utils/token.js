const crypto = require('crypto')

const VERIFICATION_TOKEN_BYTES = 32
const VERIFICATION_EXPIRY_MS = 3 * 60 * 1000

const generateVerificationToken = () => {
    const token = crypto.randomBytes(VERIFICATION_TOKEN_BYTES).toString('hex')
    const expires = new Date(Date.now() + VERIFICATION_EXPIRY_MS)
    return { token, expires }
}

module.exports = { generateVerificationToken }
