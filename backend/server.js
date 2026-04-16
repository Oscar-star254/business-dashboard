const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

mongodb+srv://aoraoscar06_db_user:<db_password>@business-tracker-cluste.6fn2lp8.mongodb.net/?appName=business-tracker-clustermongodb+srv://aoraoscar06_db_user:<db_password>@business-tracker-cluste.6fn2lp8.mongodb.net/?appName=business-tracker-clustermongoose.connect("mongodb+srv://aoraoscar06_db_user:<db_password>@business-tracker-cluste.6fn2lp8.mongodb.net/?appName=business-tracker-cluster");

const authRoutes = require("./routes/auth");
app.use("/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("API Running");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
const authRoutes = require("./routes/auth");
app.use("/auth", authRoutes);
