import express from "express";
import cluster from "cluster";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const PROTO_PATH = "./geometry.proto";
const geometryProto = grpc.loadPackageDefinition(packageDefinition).geometry;

// Client gRPC
const client = new geometryProto.Geometry(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

const app = express();
app.use(express.json());

// Endpoint utama
app.post("/geometry", (req, res) => {
  const { bentuk, parameter } = req.body;

  if (!bentuk || !parameter) {
    return res.status(400).json({ error: "Bentuk dan parameter harus diisi" });
  }

  switch (bentuk.toLowerCase()) {
    case "persegi":
      client.Persegi(parameter, (err, response) => res.json(response));
      break;
    case "persegi_panjang":
      client.PersegiPanjang(parameter, (err, response) => res.json(response));
      break;
    case "segitiga":
      client.Segitiga(parameter, (err, response) => res.json(response));
      break;
    case "lingkaran":
      client.Lingkaran(parameter, (err, response) => res.json(response));
      break;
    default:
      res.status(400).json({ error: "Bentuk tidak dikenali" });
  }
});

// Jalankan dengan 4 worker
const numCPUs = 4;
if (cluster.isPrimary) {
  console.log(`Master PID: ${process.pid}`);
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  const PORT = 3000;
  app.listen(PORT, () =>
    console.log(`Worker ${process.pid} ✅ API berjalan di port ${PORT}`)
  );
}
