
import pool from "../config/db.js";

// ==========================================
// CUSTOMER: CREATE ORDER
// POST /api/orders
// ==========================================

export async function createCustomerOrder(req, res) {
  const client = await pool.connect();

  try {
    const {
      full_name,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      payment_method,
      items,
    } = req.body;

    // Validate customer information
    if (
      !full_name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required customer and address details.",
      });
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit phone number.",
      });
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit PIN code.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your shopping cart is empty.",
      });
    }

    // Validate product IDs and quantities
    const normalizedItems = items.map((item) => ({
      id: Number(item.id || item.product_id),
      quantity: Number(item.quantity),
    }));

    const invalidItem = normalizedItems.some(
      (item) =>
        !Number.isSafeInteger(item.id) ||
        item.id <= 0 ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
    );

    if (invalidItem) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity.",
      });
    }

    // Prevent duplicate product IDs from being inserted separately
    const quantityMap = new Map();

    for (const item of normalizedItems) {
      quantityMap.set(
        item.id,
        (quantityMap.get(item.id) || 0) + item.quantity
      );
    }

    const productIds = [...quantityMap.keys()];

    await client.query("BEGIN");

    // Fetch real product prices from database
    const productsResult = await client.query(
      `SELECT id, name, price, image, status
       FROM products
       WHERE id = ANY($1::int[])`,
      [productIds]
    );

    if (productsResult.rows.length !== productIds.length) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "One or more products are unavailable.",
      });
    }

    const productMap = new Map(
      productsResult.rows.map((product) => [
        Number(product.id),
        product,
      ])
    );

    const orderItems = [];

    let totalAmount = 0;

    for (const [productId, quantity] of quantityMap.entries()) {
      const product = productMap.get(productId);

      if (
        product.status &&
        String(product.status).toLowerCase() !== "active"
      ) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          success: false,
          message: `${product.name} is currently unavailable.`,
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error(`Invalid price for product ${product.name}.`);
      }

      const itemTotal = price * quantity;

      totalAmount += itemTotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity,
        price,
      });
    }

    // Address
    const shippingAddress = [
      address.trim(),
      city.trim(),
      state.trim(),
      pincode.trim(),
    ].join(", ");

    const selectedPaymentMethod =
      String(payment_method || "COD").toUpperCase();

    if (selectedPaymentMethod !== "COD") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only Cash on Delivery is currently supported.",
      });
    }

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (
        customer_name,
        customer_email,
        customer_phone,
        shipping_address,
        total_amount,
        payment_method,
        payment_status,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        full_name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        shippingAddress,
        totalAmount,
        selectedPaymentMethod,
        "pending",
        "pending",
      ]
    );

    const order = orderResult.rows[0];

    // Insert order items
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          quantity,
          price
        )
        VALUES ($1, $2, $3, $4, $5)`,
        [
          order.id,
          item.product_id,
          item.product_name,
          item.quantity,
          item.price,
        ]
      );
    }

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully.",
      order: {
        ...order,
        items: orderItems,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create customer order error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Order creation failed.",
    });
  } finally {
    client.release();
  }
}

// ==========================================
// ADMIN: GET ALL ORDERS
// GET /api/admin/orders
// ==========================================

export async function getOrders(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM orders ORDER BY created_at DESC"
    );

    return res.json({
      success: true,
      orders: result.rows,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Orders load failed.",
    });
  }
}

// ==========================================
// ADMIN: GET ORDER DETAILS
// GET /api/admin/orders/:id
// ==========================================

export async function getOrderById(req, res) {
  try {
    const orderResult = await pool.query(
      "SELECT * FROM orders WHERE id = $1",
      [req.params.id]
    );

    if (!orderResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const itemsResult = await pool.query(
      `SELECT *
       FROM order_items
       WHERE order_id = $1
       ORDER BY id`,
      [req.params.id]
    );

    return res.json({
      success: true,
      order: orderResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (error) {
    console.error("Get order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Order details failed.",
    });
  }
}

// ==========================================
// ADMIN: UPDATE ORDER STATUS
// PATCH /api/admin/orders/:id/status
// ==========================================

export async function updateOrderStatus(req, res) {
  try {
    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    const status = String(req.body.status || "").toLowerCase();

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const result = await pool.query(
      `UPDATE orders
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.json({
      success: true,
      message: "Order status updated.",
      order: result.rows[0],
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Status update failed.",
    });
  }
}

// ==========================================
// ADMIN: UPDATE TRACKING
// PATCH /api/admin/orders/:id/tracking
// ==========================================

export async function updateOrderTracking(req, res) {
  try {
    const { courier_name, tracking_number } = req.body;

    const result = await pool.query(
      `UPDATE orders
       SET courier_name = $1,
           tracking_number = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [
        courier_name || "",
        tracking_number || "",
        req.params.id,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.json({
      success: true,
      message: "Tracking details updated.",
      order: result.rows[0],
    });
  } catch (error) {
    console.error("Update order tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "Tracking update failed.",
    });
  }
}
