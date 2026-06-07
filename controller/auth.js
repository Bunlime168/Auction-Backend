const auth = require('../service/auth')
const asyncHandler = require('../utils/asyncHandler')
const { success } = require('../utils/response')

const register = asyncHandler(async (req, res) => {
    let result = await auth.register(req.validatedData)
    success(res, 'Register User Successfully', result)
})

const login = asyncHandler(async (req, res) => {
    let result = await auth.login(req.validatedData)
    success(res, 'Login User Successfully', result)
})

const getMe = asyncHandler(async (req, res) => {
    const row = await auth.getById(req.user.id)
    success(res, 'Get User Successfully', row[0])
})

const logout = asyncHandler(async (req, res) => {
    await auth.logout(req.user.id)
    success(res, 'Logout Successfully')
})

const verifyEmail = asyncHandler(async (req, res) => {
    let row = await auth.verifyEmail(req.query.token)
    success(res, row.message)
})

const resendVerificationEmail = asyncHandler(async (req, res) => {
    let row = await auth.resendVerificationEmail(req.validatedData.email)
    success(res, row.message)
})

module.exports = {
    register,
    login,
    getMe,
    logout,
    verifyEmail,
    resendVerificationEmail
}
