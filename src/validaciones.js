import { peticionInvalida, ErrorApi } from './errores.js';

const esEnteroPositivo = (valor) => Number.isInteger(valor) && valor > 0;

// Para ids que llegan en la URL (vienen como texto).
const idDeRuta = (valor, nombre = 'id') => {
  const numero = Number(valor);
  if (!/^\d+$/.test(String(valor)) || !esEnteroPositivo(numero)) {
    throw new ErrorApi(400, 'ID_INVALIDO', `El ${nombre} debe ser un número entero positivo`);
  }
  return numero;
};

const cantidadValida = (valor) => {
  if (!esEnteroPositivo(valor)) {
    throw peticionInvalida('La cantidad debe ser un número entero mayor que 0');
  }
  if (valor > 1000) {
    throw peticionInvalida('La cantidad máxima por producto es 1000');
  }
  return valor;
};

const comentariosValidos = (valor) => {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== 'string' || valor.length > 250) {
    throw peticionInvalida('Los comentarios deben ser texto de máximo 250 caracteres');
  }
  return valor.trim() || null;
};

// ?pagina=2&limite=10 -> valores seguros con mínimos y máximos.
const paginacion = (consulta) => {
  const pagina = Math.max(1, Number.parseInt(consulta.pagina, 10) || 1);
  const limite = Math.min(50, Math.max(1, Number.parseInt(consulta.limite, 10) || 20));
  return { pagina, limite, desplazamiento: (pagina - 1) * limite };
};

export { esEnteroPositivo, idDeRuta, cantidadValida, comentariosValidos, paginacion };
