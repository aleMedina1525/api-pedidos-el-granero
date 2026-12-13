import app from './src/app.js';
import config from './src/config.js';

app.listen(config.puerto, () => {
  console.log(`API de Pedidos El Granero en http://localhost:${config.puerto}`);
  console.log(`Documentación: http://localhost:${config.puerto}/api/docs`);
});
