const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const validator = require("validator");
const { User } = require("../models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
require("dotenv").config();

router.post("/register", async (req, res) => {
  try {
    const { username, email, password, confirmedPassword } = req.body;

    if (!validator.isLength(username, { min: 3, max: 20 })) {
      return res
        .status(400)
        .json({ error: "Username needs to be between 3 and 20 characters" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ error: "Email not valid" });
    }

    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ error: "Email or username already exists" });
    }

    if (password !== confirmedPassword) {
      return res.status(400).json({ error: "Password not corresponding" });
    }

    if (!validator.isStrongPassword(password)) {
      return res.status(400).json({ error: "Password is too weak" });
    }

    await User.create({
      username,
      email,
      password,
    });

    try {
      await user.save();
      res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
      console.error("❌ Error registering user:", error);
      res.status(500).json({ error: "Failed to register user" });
    }
  } catch (error) {
    console.error("❌ Error registering user:", error);
    res.status(500).json({ error: "Failed to register user" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!validator.isEmail(email)) {
      return res.status(400).json({ error: "Email or password is invalid" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(400).json({ error: "Email or password is invalid" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ error: "Email or password is invalid" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_PRIVATE_KEY, {
      expiresIn: "10m",
    });

    console.log("✅ User Successfully Logged In");
    res.status(200).json({ message: "User logged in successfully", token });
  } catch (error) {
    console.error("❌ Error logging in user:", error);
    res.status(500).json({ error: "Failed to log in user" });
  }
});

module.exports = router;
