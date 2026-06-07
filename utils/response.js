const success = (res, msg, data = []) => {
    return res.json({
        result: true,
        msg,
        data
    })
}

const error = (res, msg) => {
    return res.json({
        result: false,
        msg
    })
}

module.exports = { success, error }
