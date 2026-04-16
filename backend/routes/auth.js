const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

router.post("/register", async (req, res) => {
  const hashedPassword = await bcrypt.hash(req.body.password, 10);

  const user = new User({
    email: req.body.email,
    password: hashedPassword,
    businesses: []
  });

  await user.save();
  res.json(user);
});

module.exports = router;
const jwt = require("jsonwebtoken");

router.post("/login", async (req, res) => {

  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return res.status(400).json("User not found");
  }

  const validPassword = await bcrypt.compare(
    req.body.password,
    user.password
  );

  if (!validPassword) {
    return res.status(400).json("Wrong password");
  }

  const token = jwt.sign({ id: user._id }, "secretkey");

  res.json({
    token,
    user
  });

});
