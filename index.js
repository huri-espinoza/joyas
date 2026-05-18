require("dotenv").config();

const express = require("express");
const cors = require("cors");

const {
  obtenerJoyas,
  obtenerJoyasFiltros,
} = require("./consultas");

const reportarConsultas = require("./reportes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(reportarConsultas);

const prepararHATEOAS = (joyas) => {
  const results = joyas.map((joya) => {
    return {
      name: joya.nombre,
      href: `/joyas/joya/${joya.id}`,
    };
  });

  const total = joyas.length;

  return {
    total,
    results,
  };
};

app.get("/", (req, res) => {
  res.send("API Tienda de Joyas funcionando");
});

app.get("/joyas", async (req, res) => {
  try {
    const queryStrings = req.query;

    const joyas = await obtenerJoyas(queryStrings);

    const HATEOAS = prepararHATEOAS(joyas);

    res.status(200).json(HATEOAS);

  } catch (error) {
    console.error("Error GET /joyas:", error);

    res.status(error.code || 500).send(error.message || "Error interno del servidor");
  }
});

app.get("/joyas/filtros", async (req, res) => {
  try {
    const queryStrings = req.query;

    const joyas = await obtenerJoyasFiltros(queryStrings);

    res.status(200).json(joyas);

  } catch (error) {
    console.error("Error GET /joyas/filtros:", error);

    res.status(error.code || 500).send(error.message || "Error interno del servidor");
  }
});

app.use((req, res) => {
  res.status(404).send("Ruta no encontrada");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor encendido en puerto ${PORT}`);
});