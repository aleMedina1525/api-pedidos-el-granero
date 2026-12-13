// Error con código HTTP para que el middleware de errores sepa qué responder.
class ErrorApi extends Error {
  constructor(estado, codigo, mensaje, detalles) {
    super(mensaje);
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

const peticionInvalida = (mensaje, detalles) => new ErrorApi(400, 'PETICION_INVALIDA', mensaje, detalles);
const noEncontrado = (codigo, mensaje) => new ErrorApi(404, codigo, mensaje);

export { ErrorApi, peticionInvalida, noEncontrado };
