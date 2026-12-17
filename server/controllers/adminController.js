
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const result = await pool.query(
      `SELECT id, name, email, password, role
       FROM admins
       WHERE LOWER(email) = LOWER($1)`,
      [email.trim()]
    );

    if (!result.rows.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const admin = result.rows[0];
    const validPassword = await bcrypt.compare(password, admin.password);

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      message: "Login successful.",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
}

export async function getDashboard(req, res) {
  try {
    const [
      products,
      orders,
      revenue,
      pending,
      recentOrders,
    ] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM products"),

      pool.query("SELECT COUNT(*) FROM orders"),

      pool.query(`
        SELECT COALESCE(SUM(total_amount), 0) AS total
        FROM orders
        WHERE LOWER(status) NOT IN ('cancelled', 'canceled')
      `),

      pool.query(`
        SELECT COUNT(*)
        FROM orders
        WHERE LOWER(status) = 'pending'
      `),

      pool.query(`
        SELECT id, customer_name, total_amount, status, created_at
        FROM orders
        ORDER BY created_at DESC
        LIMIT 8
      `),
    ]);

    return res.json({
      success: true,
      stats: {
        totalProducts: Number(products.rows[0].count),
        totalOrders: Number(orders.rows[0].count),
        totalRevenue: Number(revenue.rows[0].total),
        pendingOrders: Number(pending.rows[0].count),
      },
      recentOrders: recentOrders.rows,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load dashboard.",
    });
  }
}
