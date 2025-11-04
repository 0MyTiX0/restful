const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const sql = require("../core/sql");

router.get("/list/:page", async (req, res) => {
  try {
    const connection = await sql.getConnection();
    const { page } = req.params;
    const limit = 10;
    const offset = (page - 1) * limit;

    const [results] = await connection.query(
      "SELECT * FROM tasks LIMIT ? OFFSET ?",
      [limit, offset]
    );
    if (results.length === 0) {
      return res.status(404).json({ error: "No tasks found" });
    }
    res.json(results);
  } catch (error) {
    console.error("❌ Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

router.get("/filter/:filter/:value", async (req, res) => {
  try {
    const connection = await sql.getConnection();
    const { filter: strFilter, value: strValue } = req.params;
    const filter = strFilter.split(",");
    const values = strValue.split(",");

    if (filter.length !== values.length) {
      return res
        .status(400)
        .json({ error: "Filter and values length mismatch" });
    }

    const condition = filter
      .map((field) => {
        return field + " = ?";
      })
      .join(" AND ");

    const [results] = await connection.query(
      "SELECT * FROM tasks WHERE " + condition,
      values
    );
    if (results.length === 0) {
      return res.status(404).json({ error: "No tasks found" });
    }
    res.json(results);
  } catch (error) {
    console.error("❌ Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

router.post("/", async (req, res) => {
  try {
    const connection = await sql.getConnection();
    const { title, description, done, datetime } = req.body;

    const [result] = await connection.query(
      "INSERT INTO tasks (title, description, done, datetime) VALUES (?, ?, ?, ?)",
      [title, description, done || false, datetime]
    );

    console.log("Task Succesfully Created");

    res.status(201).json({
      message: "Task created successfully",
      taskId: result.insertId,
      task: {
        id: result.insertId,
        title,
        description,
        done: done || false,
        datetime,
      },
    });
  } catch (error) {
    console.error("❌ Error creating task:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const connection = await sql.getConnection();
    const { id } = req.params;
    const { title, description, done, datetime } = req.body;

    const updates = [];
    const values = [];

    Object.keys(req.body).forEach((field) => {
      console.log(`Field to update: ${field}`);
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(req.body[field]);
      }
    });

    values.push(id);

    const [result] = await connection.query(
      `UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    res.status(200).json({
      message: "Task updated successfully",
      taskId: id,
      updatedFields: { title, description, done, datetime },
    });
  } catch (error) {
    console.error("❌ Error updating task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const connection = await sql.getConnection();
    const { id } = req.params;

    const [result] = await connection.query("DELETE FROM tasks WHERE id = ?", [
      id,
    ]);

    res.status(204).end();
  } catch (error) {
    console.error("❌ Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

module.exports = router;
