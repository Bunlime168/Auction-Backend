const auth = require('../service/auth')


const register = async (req, res) => {

    try {
        let result = await auth.register(req.validatedData);

        res.status(201).json({
            result: true,
            msg: 'Register User Successfully',
            data: result
        })

    } catch (error) {
        console.error('Register error:', error.message);

        const statusCode = error.statusCode || 400;
        res.status(statusCode).json({
            result: false,
            msg: error.message,
        })
    }
}

const login = async (req, res) => {
    try {
        let result = await auth.login(req.validatedData)

        res.json({
            result: true,
            msg: 'Login User Successfully',
            data: result
        })

    } catch (error) {
        console.error('Login error:', error.message);

        const statusCode = error.statusCode || 401;
        res.status(statusCode).json({
            result: false,
            msg: error.message,
        })
    }

}

const getMe = async (req, res) => {
    try {
        const row = await auth.getById(req.user.id)

        if (!row || row.length === 0) {
            return res.status(404).json({
                result: false,
                msg: 'User not found'
            })
        }

        res.json({
            result: true,
            msg: 'Get User Successfully',
            data: row[0]
        })

    } catch (error) {
        console.error('GetMe error:', error.message);

        res.status(500).json({
            result: false,
            msg: 'Failed to retrieve user information',
        })
    }

}


const logout = async (req, res) => {
    try {
        await auth.logout(req.user.id)

        res.json({
            result: true,
            msg: 'Logout Successfully',
            data: []
        })

    } catch (error) {
        console.error('Logout error:', error.message);
        res.status(500).json({
            result: false,
            msg: "Logout failed due to server error"
        })
    }
}

const verifyEmail = async (req, res) => {
    try {
        let row = await auth.verifyEmail(req.query.token)
        res.json({
            result: true,
            msg: row.message,
            data: []
        })

    } catch (error) {
        console.error('VerifyEmail error:', error.message);

        const statusCode = error.statusCode || 400;
        res.status(statusCode).json({
            result: false,
            msg: error.message
        })
    }
}

const resendVerificationEmail = async (req, res) => {
    try {
        let row = await auth.resendVerificationEmail(req.validatedData.email)
        res.json({
            result: true,
            msg: row.message,
            data: []
        })
    } catch (error) {
        console.error('ResendVerificationEmail error:', error.message);

        const statusCode = error.statusCode || 400;
        res.status(statusCode).json({
            result: false,
            msg: error.message
        })
    }
}

module.exports = {
    register,
    login,
    getMe,
    logout,
    verifyEmail,
    resendVerificationEmail

}
