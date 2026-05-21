const mongoose = require('mongoose');

const conectarDB = async () => {
    try {
        const uri = 'mongodb+srv://jorgealfaro394_db_user:8kjBcMwaWuTAieH7@cluster0.kyjmm0o.mongodb.net/?appName=Cluster0';
        await mongoose.connect(uri);
        console.log('Conexión a MongoDB establecida exitosamente');
    } catch (error) {
        console.error('Error al conectar a MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = conectarDB;