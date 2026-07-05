const { MongoClient,ServerApiVersion, ObjectId } = require("mongodb");
const cors = require('cors');
const express = require('express');
const app = express()
const port = 5000
require('dotenv').config()


app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello World! i am ovi from backend developer')
})

const uri = process.env.AUTH_DB_URI;
const dns = require("node:dns");
dns.setServers(["1.1.1.1", "1.0.0.1"]);

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

 async function run() {
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    const database = client.db('hireloop_db');
    const jobCollection = database.collection('jobs');

    app.get('/api/jobs', async (req, res) => {
      query = {};
      if(req.query.title){
        query.title = req.query.title;
      }
      const cursor = jobCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.post('/api/jobs', async (req, res) => {
      const job = req.body;
      const result = await jobCollection.insertOne(job);
      res.send(result);
    });

    app.delete('/api/jobs/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await jobCollection.deleteOne(query);
      res.send(result);
    });

    await client.db('admin').command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

    // app.post('/api/jobs', async (req, res) => {
    //   const job = req.body;
    //   const result = await jobCollection.insertOne(job);
    //   res.send(result);
    // });


  } catch (err) {
    console.error("Error occurred:", err);
  
  }
}
  run();


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})