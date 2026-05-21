const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Usuario, Producto, Pedido } = require('./models');
const { verificarToken, esAdmin, SECRET } = require('./middleware');

const router = express.Router();

router.post('/registro', async (req, res) => {
    try {
        const { nombre, correo, password } = req.body;
        const hash = await bcrypt.hash(password, 10);

        const nuevoUsuario = new Usuario({ nombre, correo, password: hash, rol: 'cliente' });
        await nuevoUsuario.save();

        res.status(201).json({ mensaje: 'Usuario registrado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al registrar usuario. Verifica que el correo no exista.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { correo, password } = req.body;
        const user = await Usuario.findOne({ correo });
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

        const valido = await bcrypt.compare(password, user.password);
        if (!valido) return res.status(401).json({ error: 'Contraseña incorrecta' });

        const token = jwt.sign({ id: user._id, rol: user.rol }, SECRET, { expiresIn: '2h' });
        res.json({ token, rol: user.rol });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/productos', verificarToken, async (req, res) => {
    const productos = await Producto.find({ stock: { $gt: 0 } });
    res.json(productos);
});

router.get('/productos/buscar', verificarToken, async (req, res) => {
    const { q } = req.query;
    const productos = await Producto.find({
        nombre: { $regex: q, $options: 'i' },
        stock: { $gt: 0 }
    });
    res.json(productos);
});

router.get('/mis-pedidos', verificarToken, async (req, res) => {
    const pedidos = await Pedido.find({ id_usuario: req.usuario.id }).populate('detalles.id_producto', 'nombre');
    res.json(pedidos);
});

router.post('/pedidos', verificarToken, async (req, res) => {
    try {
        const { productos, total } = req.body;

        const nuevoPedido = new Pedido({
            id_usuario: req.usuario.id,
            total,
            detalles: productos
        });
        await nuevoPedido.save();

        for (let prod of productos) {
            await Producto.findByIdAndUpdate(prod.id_producto, {
                $inc: { stock: -prod.cantidad }
            });
        }

        res.status(201).json({ mensaje: 'Pedido creado exitosamente', id_pedido: nuevoPedido._id });
    } catch (error) {
        res.status(500).json({ error: 'Error al procesar el pedido' });
    }
});

router.get('/admin/clientes', [verificarToken, esAdmin], async (req, res) => {
    const clientes = await Usuario.find({ rol: 'cliente' }).select('-password');
    res.json(clientes);
});

router.get('/admin/productos', [verificarToken, esAdmin], async (req, res) => {
    const productos = await Producto.find();
    res.json(productos);
});

router.post('/admin/productos', [verificarToken, esAdmin], async (req, res) => {
    try {
        const nuevoProducto = new Producto(req.body);
        await nuevoProducto.save();
        res.status(201).json({ mensaje: 'Producto agregado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/admin/pedidos', [verificarToken, esAdmin], async (req, res) => {
    const pedidos = await Pedido.find()
        .populate('id_usuario', 'nombre correo')
        .populate('detalles.id_producto', 'nombre');
    res.json(pedidos);
});

router.put('/admin/productos/:id', [verificarToken, esAdmin], async (req, res) => {
    try {
        await Producto.findByIdAndUpdate(req.params.id, req.body);
        res.json({ mensaje: 'Producto actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;