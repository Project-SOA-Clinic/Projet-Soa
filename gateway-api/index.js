const express = require("express");
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();

app.use(express.json());

const PORT = 3000;



const PROTO_PATH = path.join(__dirname, "../protos/patient.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH);

const patientProto = grpc.loadPackageDefinition(packageDefinition).patient;

const patientClient = new patientProto.PatientService(
  "localhost:50051",
  grpc.credentials.createInsecure()
);



app.get("/", (req, res) => {
  res.send("Gateway API running ");
});


app.get("/patients/:id", (req, res) => {
  patientClient.GetPatient(
    { id: parseInt(req.params.id) },
    (err, response) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json(response);
    }
  );
});



const schema = buildSchema(`
  type Query {
    hello: String
  }
`);

const root = {
  hello: () => "Hello GraphQL ",
};

app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true,
  })
);


app.listen(PORT, () => {
  console.log(`Gateway running on http://localhost:${PORT}`);
});