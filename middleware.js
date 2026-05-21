const jwt = require('jsonwebtoken');
const SECRET = 'clave_secreta_super_segura';

const verificarToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ error: 'Token requerido' });

    jwt.verify(token.split(' ')[1], SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: 'Token inválido' });
        req.usuario = decoded;
        next();
    });
};

const esAdmin = (req, res, next) => {
    if (req.usuario.rol !== 'admin') return res.status(403).json({ error: 'Acceso denegado' });
    next();
};

module.exports = { verificarToken, esAdmin, SECRET };