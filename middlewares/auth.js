const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt')
const user = require('../model/users')

const login = async (req, res, next) => {

    try {
        let authheader = req.headers.authorization
        if (!authheader) {
            return res.status(401).json({
                result: false,
                msg: "Authentication required"
            })
        }

        let parts = authheader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(401).json({
                result: false,
                msg: "Invalid token format"
            })
        }

        let token = parts[1];
        let decode = jwt.verify(token, jwtConfig.secret);

        let userInfo = await user.findByToken(token)

        if (userInfo.length === 0) {
            return res.status(401).json({
                result: false,
                msg: "Token has been revoked or is invalid"
            })
        }

        req.user = decode
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                result: false,
                msg: "Token has expired"
            })
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                result: false,
                msg: "Invalid token"
            })
        }
        console.error('Auth middleware error:', error.message);
        return res.status(500).json({
            result: false,
            msg: "Authentication failed due to server error"
        })
    }

}

module.exports = {
    login
}
