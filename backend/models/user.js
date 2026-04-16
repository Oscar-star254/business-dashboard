const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  email: String,
  password: String,
  businesses: [
    {
      name: String,
      revenue: Number,
      expenses: Number
    }
  ]
});

module.exports = mongoose.model("User", UserSchema);
