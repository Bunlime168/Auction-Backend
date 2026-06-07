const user = require('../model/users')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const jwtConfig = require('../config/jwt')
const crypto = require('crypto')
const sendMailVerfication = require('./mailerService')

const register = async (body) => {

    if (!body.name || !body.email || !body.password) {
        throw new Error('Name, Email, Password is required')
    }

    let checkemail = await user.getByEmail(body.email)

    if (checkemail.length > 0) {
        throw new Error('Email already exist')
    }

    const hashPassword = await bcrypt.hash(body.password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificatoinExpires = new Date(Date.now() + 3 * 60 * 1000);

    const result = await user.create({
        name: body.name,
        email: body.email,
        password: hashPassword,
        verificationToken,
        verificatoinExpires
    })

    try {
        await sendMailVerfication.sendVerificationEmail(body.email, verificationToken)
    } catch (emailError) {
        console.error('Failed to send verification email:', emailError.message);
        // Registration succeeded but email failed — don't fail the whole request,
        // user can request a resend later.
    }

    const row = await user.findById(result)

    return row;
}

const login = async (body) => {
    if (!body.email || !body.password) {
        throw new Error('Email, Password is required')
    }

    let userInfo = await user.getByEmail(body.email)

    if (userInfo.length === 0) {
        throw new Error('Email or Password is invalid')
    }

    let isMatch = await bcrypt.compare(body.password, userInfo[0].password)
    if (!isMatch) {
        throw new Error('Email or Password is invalid')
    }

    if (!userInfo[0].is_verified) {
        throw new Error('Please verify your email before login')
    }

    let token = jwt.sign(
        {
            id: userInfo[0].id,
            email: userInfo[0].email
        },
        jwtConfig.secret,
        {
            expiresIn: jwtConfig.expireIn
        }
    )

    await user.addToken(token, userInfo[0].id)
    const row = await user.findById(userInfo[0].id)

    return row

}

const logout = async (id) => {
    const row = await user.deleteToken(id)

    return row
}

const getById = async (id) => {
    const row = await user.findById(id)

    return row
}

const verifyEmail = async (token) => {
    if (!token) {
        throw new Error("Token is required");
    }

    let userInfo = await user.findVerificationToken(token)

    if (userInfo.length === 0) {
        throw new Error("Invalid or expired verification token");
    }

    if (userInfo[0].is_verified) {
        throw new Error("Email is already verified");
    }

    if (!userInfo[0].verification_expires || new Date(userInfo[0].verification_expires) < new Date()) {
        throw new Error("Verification token has expired");
    }

    await user.verifyEmail(userInfo[0].id);

    return { message: 'Email verified successfully' }

}

const resendVerificationEmail = async (email) => {
    if (!email) {
        throw new Error("Email is required");
    }

    const userInfo = await user.getByEmail(email)

    if (userInfo.length === 0) {
        throw new Error("No account found with this email")
    }

    if (userInfo[0].is_verified) {
        throw new Error("Email is already verified")
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificatoinExpires = new Date(Date.now() + 3 * 60 * 1000);

    await user.resendVerificationEmail({
        verificationToken,
        verificatoinExpires,
        id: userInfo[0].id
    })

    try {
        await sendMailVerfication.sendVerificationEmail(email, verificationToken)
    } catch (emailError) {
        console.error('Failed to resend verification email:', emailError.message);
        throw new Error('Failed to send verification email. Please try again later.')
    }

    return { message: 'Verification email resent successfully' }
}

module.exports = {
    register,
    login,
    getById,
    logout,
    verifyEmail,
    resendVerificationEmail
}
