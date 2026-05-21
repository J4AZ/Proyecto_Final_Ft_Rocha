const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    correo: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    rol: { type: String, default: 'cliente', enum: ['cliente', 'admin'] }
});

const productoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    descripcion: { type: String },
    precio: { type: Number, required: true },
    stock: { type: Number, required: true }
});

const pedidoSchema = new mongoose.Schema({
    id_usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    fecha: { type: Date, default: Date.now },
    total: { type: Number, required: true },
    detalles: [{
        id_producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto' },
        cantidad: { type: Number, required: true },
        precio_unitario: { type: Number, required: true }
    }]
});

module.exports = {
    Usuario: mongoose.model('Usuario', usuarioSchema),
    Producto: mongoose.model('Producto', productoSchema),
    Pedido: mongoose.model('Pedido', pedidoSchema)
};