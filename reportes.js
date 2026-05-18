const reportarConsultas = (req, res, next) => {
  console.log(`
  -----------------------------------
  Fecha: ${new Date()}
  Método: ${req.method}
  Ruta: ${req.url}
  -----------------------------------
  `);

  next();
};

module.exports = reportarConsultas;