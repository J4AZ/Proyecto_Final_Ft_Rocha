const express = require('express');
const cors = require('cors');
const conectarDB = require('./db');
const rutas = require('./routes');

const app = express();

conectarDB();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.use('/api', rutas);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});