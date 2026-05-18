require("dotenv").config();

const { Pool } = require("pg");
const format = require("pg-format");

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  port: process.env.DB_PORT,
  allowExitOnIdle: true,
});

const obtenerJoyas = async ({
  limits = 10,
  page = 1,
  order_by = "id_ASC",
}) => {
  limits = Number(limits);
  page = Number(page);

  const [campo, direccion] = order_by.split("_");

  const camposPermitidos = [
    "id",
    "nombre",
    "categoria",
    "metal",
    "precio",
    "stock",
  ];

  const direccionesPermitidas = ["ASC", "DESC"];

  if (!camposPermitidos.includes(campo)) {
    throw { code: 400, message: "Campo inválido para ordenar" };
  }

  if (!direccionesPermitidas.includes(direccion)) {
    throw { code: 400, message: "Dirección inválida" };
  }

  if (limits < 1 || page < 1) {
    throw {
      code: 400,
      message: "Limits y page deben ser mayores a 0",
    };
  }

  const offset = (page - 1) * limits;

  const formattedQuery = format(
    `
    SELECT *
    FROM inventario
    ORDER BY %s %s
    LIMIT %s
    OFFSET %s
    `,
    campo,
    direccion,
    limits,
    offset
  );

  const { rows: joyas } = await pool.query(formattedQuery);

  return joyas;
};

const obtenerJoyasFiltros = async ({
  precio_min,
  precio_max,
  categoria,
  metal,
}) => {
  let filtros = [];
  let values = [];

  const agregarFiltro = (campo, comparador, valor) => {
    values.push(valor);

    const posicion = filtros.length + 1;

    filtros.push(`${campo} ${comparador} $${posicion}`);
  };

  if (precio_min) {
    agregarFiltro("precio", ">=", precio_min);
  }

  if (precio_max) {
    agregarFiltro("precio", "<=", precio_max);
  }

  if (categoria) {
    agregarFiltro("categoria", "=", categoria);
  }

  if (metal) {
    agregarFiltro("metal", "=", metal);
  }

  let consulta = "SELECT * FROM inventario";

  if (filtros.length > 0) {
    filtros = filtros.join(" AND ");
    consulta += ` WHERE ${filtros}`;
  }

  const { rows: joyas } = await pool.query(consulta, values);

  return joyas;
};

module.exports = {
  obtenerJoyas,
  obtenerJoyasFiltros,
};