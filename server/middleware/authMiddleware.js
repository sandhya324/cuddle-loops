const jwt = require('jsonwebtoken');

const protect = (req, res, next) =>{

    try{

        //Get token from request header
        const authHeader = req.headers.authorization;


        //Check whether token exists 
        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({
                message: 'Not authorized. Please login.'
            });
        }

        //Extract token 
        const token = authHeader.split(" ")[1];


        //Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        //Attach user information to request object
        req.user = {
            id: decoded.id
        }
        
        //continue to the next middleware or route handler
        next();
    }
    catch(error){

        return res.status(401).json({
            message: "Invalid or expired token. Please login again.",
        });
    }
};

module.exports = protect;