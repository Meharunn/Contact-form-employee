const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

/* =============================
   MongoDB Connection
============================= */

mongoose.connect("mongodb+srv://shaik:shaik123@cluster0.4zkuawn.mongodb.net/employeesDB")
//mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch(err => console.log("MongoDB Error:", err));
/* =============================
   Schema & Model
============================= */

const employeeSchema = new mongoose.Schema({
  empname: String,
  empid: String,
  companyName: String,
  companyOwner: String,
  noOfEmployees: Number,
  description: String,
  tags: [String]
});

const Employee = mongoose.model("Employee", employeeSchema);

/* =============================
   API ROUTES
============================= */

// CREATE
app.post("/add", async (req, res) => {
  try {
    const employee = new Employee(req.body);
    await employee.save();
    res.json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL
app.get("/all", async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GLOBAL SEARCH
app.get("/search/:keyword", async (req, res) => {
  try {
    const keyword = req.params.keyword;

    const employees = await Employee.find({
      $or: [
        { empname: { $regex: keyword, $options: "i" } },
        { empid: { $regex: keyword, $options: "i" } },
        { companyName: { $regex: keyword, $options: "i" } },
        { companyOwner: { $regex: keyword, $options: "i" } }
      ]
    });

    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET BY ID
app.get("/getbyid/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    res.json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
app.put("/update/:id", async (req, res) => {
  try {
    const updated = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
app.delete("/delete/:id", async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =============================
   SERVE REACT FRONTEND
============================= */

// Serve React frontend
app.use(express.static(path.join(__dirname, "client/build")));

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "client/build/index.html"));
});

/* =============================
   SERVER PORT
============================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});