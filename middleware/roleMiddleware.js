const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.redirect('/login');
        }
        
        if (allowedRoles.includes(req.user.role)) {
            next();
        } else {
            res.status(403).render('error', {
                title: 'Access Denied',
                message: 'You do not have permission to access this resource.'
            });
        }
    };
};

module.exports = roleMiddleware;