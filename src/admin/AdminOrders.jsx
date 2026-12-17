
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, ShoppingBag, Eye, X, RefreshCw, Truck, MapPin,
  Phone, Mail, CalendarDays, IndianRupee, Package,
  AlertCircle, CheckCircle2, Clock3, Boxes
} from "lucide-react";
import "./AdminOrders.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "");

const STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const money = (value) =>
  "₹" + Number(value || 0).toLocaleString("en-IN");

async function apiRequest(path, options = {}) {
  const token =
    sessionStorage.getItem("jc_admin_token") ||
    localStorage.getItem("jc_admin_token");

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

function customerInfo(order) {
  return order.customer || order.user || {};
}

function customerName(order) {
  const customer = customerInfo(order);
  return (
    order.customer_name ||
    customer.name ||
    customer.full_name ||
    "Customer"
  );
}

function customerEmail(order) {
  const customer = customerInfo(order);
  return order.customer_email || customer.email || order.email || "";
}

function customerPhone(order) {
  const customer = customerInfo(order);
  return order.customer_phone || customer.phone || order.phone || "";
}

function statusClass(status) {
  return String(status || "pending").toLowerCase().replace(/\s+/g, "-");
}

function getOrderList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.orders)) return data.orders;
  if (Array.isArray(data.data?.orders)) return data.data.orders;
  if (Array.isArray(data.data)) return data.data;
  return [];
}

function getAddress(address) {
  if (address && typeof address === "object") {
    return Object.values(address).filter(Boolean).join(", ");
  }

  return address || "";
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);

  const [updating, setUpdating] = useState(false);
  const [courier, setCourier] = useState("");
  const [tracking, setTracking] = useState("");
  const [savingTracking, setSavingTracking] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/admin/orders");
      setOrders(getOrderList(data));
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const searchValue = [
        order.id,
        order.order_number,
        customerName(order),
        customerEmail(order),
        customerPhone(order),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchValue.includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        String(order.status || "pending").toLowerCase() ===
          statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const summary = useMemo(() => {
    const activeOrders = orders.filter(
      (order) => String(order.status).toLowerCase() !== "cancelled"
    );

    return {
      all: orders.length,

      pending: orders.filter(
        (order) => String(order.status).toLowerCase() === "pending"
      ).length,

      processing: orders.filter((order) =>
        ["processing", "confirmed"].includes(
          String(order.status).toLowerCase()
        )
      ).length,

      shipped: orders.filter(
        (order) => String(order.status).toLowerCase() === "shipped"
      ).length,

      delivered: orders.filter(
        (order) => String(order.status).toLowerCase() === "delivered"
      ).length,

      revenue: activeOrders.reduce(
        (sum, order) =>
          sum + Number(order.total_amount ?? order.total ?? 0),
        0
      ),
    };
  }, [orders]);

  async function openDetails(order) {
    setSelectedOrder(order);
    setOrderItems([]);
    setCourier(order.courier_name || "");
    setTracking(order.tracking_number || "");
    setError("");
    setNotice("");
    setDetailsLoading(true);

    try {
      const data = await apiRequest(`/api/admin/orders/${order.id}`);

      const details =
        data.order ||
        data.data?.order ||
        null;

      if (details) {
        setSelectedOrder(details);
        setCourier(details.courier_name || "");
        setTracking(details.tracking_number || "");
      }

      const items = data.items || data.data?.items || [];
      setOrderItems(Array.isArray(items) ? items : []);
    } catch (err) {
      setError(err.message || "Unable to load order details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  async function updateStatus(orderId, status) {
    setUpdating(true);
    setError("");
    setNotice("");

    try {
      const data = await apiRequest(
        `/api/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      const savedStatus = data.order?.status || status;

      setOrders((previous) =>
        previous.map((order) =>
          String(order.id) === String(orderId)
            ? { ...order, status: savedStatus }
            : order
        )
      );

      setSelectedOrder((previous) =>
        previous
          ? { ...previous, status: savedStatus }
          : previous
      );

      setNotice("Order status updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setUpdating(false);
    }
  }

  async function saveTracking() {
    if (!selectedOrder) return;

    if (!courier.trim() || !tracking.trim()) {
      setError("Please enter courier company and tracking number.");
      return;
    }

    setSavingTracking(true);
    setError("");
    setNotice("");

    try {
      const data = await apiRequest(
        `/api/admin/orders/${selectedOrder.id}/tracking`,
        {
          method: "PATCH",
          body: JSON.stringify({
            courier_name: courier.trim(),
            tracking_number: tracking.trim(),
          }),
        }
      );

      const updated = data.order || {
        ...selectedOrder,
        courier_name: courier.trim(),
        tracking_number: tracking.trim(),
      };

      setSelectedOrder((previous) => ({
        ...previous,
        ...updated,
      }));

      setOrders((previous) =>
        previous.map((order) =>
          String(order.id) === String(selectedOrder.id)
            ? { ...order, ...updated }
            : order
        )
      );

      setNotice("Tracking details saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save tracking details.");
    } finally {
      setSavingTracking(false);
    }
  }

  function closeDetails() {
    if (updating || savingTracking) return;

    setSelectedOrder(null);
    setOrderItems([]);
    setError("");
    setNotice("");
  }

  return (
    <div className="admin-orders">

      <div className="ao-heading">
        <div>
          <span className="ao-eyebrow">MITHI FASHION / SALES</span>
          <h2>Order Management</h2>
          <p>
            Follow every purchase from confirmation to customer delivery.
          </p>
        </div>

        <button
          className="ao-refresh"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "ao-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {error && (
        <div className="ao-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {notice && (
        <div className="ao-notice">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}

      <div className="ao-summary">

        <button
          className={`ao-summary-card ${statusFilter === "All" ? "active" : ""}`}
          onClick={() => setStatusFilter("All")}
        >
          <span>All Orders</span>
          <strong>{summary.all}</strong>
          <ShoppingBag size={20} />
        </button>

        <button
          className={`ao-summary-card ${statusFilter === "Pending" ? "active" : ""}`}
          onClick={() => setStatusFilter("Pending")}
        >
          <span>Pending</span>
          <strong>{summary.pending}</strong>
          <Clock3 size={20} />
        </button>

        <button
          className={`ao-summary-card ${statusFilter === "Processing" ? "active" : ""}`}
          onClick={() => setStatusFilter("Processing")}
        >
          <span>Processing</span>
          <strong>{summary.processing}</strong>
          <Package size={20} />
        </button>

        <button
          className={`ao-summary-card ${statusFilter === "Shipped" ? "active" : ""}`}
          onClick={() => setStatusFilter("Shipped")}
        >
          <span>Shipped</span>
          <strong>{summary.shipped}</strong>
          <Truck size={20} />
        </button>

        <button
          className={`ao-summary-card ${statusFilter === "Delivered" ? "active" : ""}`}
          onClick={() => setStatusFilter("Delivered")}
        >
          <span>Delivered</span>
          <strong>{summary.delivered}</strong>
          <CheckCircle2 size={20} />
        </button>

      </div>

      <div className="ao-revenue-strip">
        <div>
          <span>ORDER VALUE OVERVIEW</span>
          <strong>{money(summary.revenue)}</strong>
          <small>Order value excluding cancelled orders</small>
        </div>

        <div className="ao-revenue-icon">
          <IndianRupee size={25} />
        </div>
      </div>

      <section className="ao-card">

        <div className="ao-card-heading">
          <div>
            <span className="ao-eyebrow">CUSTOMER PURCHASES</span>
            <h3>
              Order Register <span>({filteredOrders.length})</span>
            </h3>
          </div>
        </div>

        <div className="ao-toolbar">

          <div className="ao-search">
            <Search size={17} />

            <input
              placeholder="Search order ID, customer, email or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>

            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

        </div>

        {loading ? (
          <div className="ao-empty">
            Loading your orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="ao-empty">
            <div className="ao-empty-icon">
              <Boxes size={29} />
            </div>

            <h3>No orders found</h3>
            <p>New customer orders will appear here.</p>
          </div>
        ) : (

          <div className="ao-table-wrap">
            <table className="ao-table">

              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>PAYMENT</th>
                  <th>STATUS</th>
                  <th>DETAILS</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <strong className="ao-order-id">
                        #{order.order_number || order.id}
                      </strong>
                    </td>

                    <td>
                      <strong>{customerName(order)}</strong>
                      <small>
                        {customerEmail(order) ||
                          customerPhone(order) ||
                          "Customer details"}
                      </small>
                    </td>

                    <td>
                      {order.created_at
                        ? new Date(order.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="ao-price">
                      {money(order.total_amount ?? order.total)}
                    </td>

                    <td>
                      <span
                        className={`ao-payment ${String(
                          order.payment_status || "pending"
                        ).toLowerCase()}`}
                      >
                        {order.payment_status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`ao-status ao-${statusClass(order.status)}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="ao-view-btn"
                        onClick={() => openDetails(order)}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>

      {selectedOrder && (
        <div
          className="ao-modal-bg"
          onMouseDown={closeDetails}
        >
          <section
            className="ao-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >

            <div className="ao-modal-heading">
              <div>
                <span className="ao-eyebrow">CUSTOMER PURCHASE</span>
                <h3>
                  Order #{selectedOrder.order_number || selectedOrder.id}
                </h3>
                <p>Review order information and manage delivery.</p>
              </div>

              <button
                onClick={closeDetails}
                disabled={updating || savingTracking}
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="ao-empty">
                Loading order details...
              </div>
            ) : (
              <>

                <div className="ao-customer-box">
                  <h4>
                    <Package size={17} />
                    Customer Information
                  </h4>

                  <p>
                    <strong>{customerName(selectedOrder)}</strong>
                  </p>

                  <p>
                    <Mail size={15} />
                    {customerEmail(selectedOrder) || "Email not available"}
                  </p>

                  <p>
                    <Phone size={15} />
                    {customerPhone(selectedOrder) || "Phone not available"}
                  </p>

                  <p>
                    <MapPin size={15} />
                    {getAddress(selectedOrder.shipping_address) ||
                      selectedOrder.address ||
                      "Address not available"}
                  </p>
                </div>

                <div className="ao-detail-row">
                  <span>
                    <CalendarDays size={15} />
                    Order date
                  </span>

                  <strong>
                    {selectedOrder.created_at
                      ? new Date(selectedOrder.created_at).toLocaleString("en-IN")
                      : "—"}
                  </strong>
                </div>

                <div className="ao-detail-row">
                  <span>
                    <IndianRupee size={15} />
                    Total amount
                  </span>

                  <strong className="ao-price">
                    {money(selectedOrder.total_amount ?? selectedOrder.total)}
                  </strong>
                </div>

                <div className="ao-detail-row">
                  <span>Payment method</span>
                  <strong>{selectedOrder.payment_method || "—"}</strong>
                </div>

                <div className="ao-detail-row">
                  <span>Payment status</span>
                  <strong>{selectedOrder.payment_status || "—"}</strong>
                </div>

                <div className="ao-items-box">
                  <h4>Order Items</h4>

                  {orderItems.length ? (
                    orderItems.map((item, index) => (
                      <div
                        className="ao-item"
                        key={item.id || `${item.product_id || "item"}-${index}`}
                      >
                        <div>
                          <strong>
                            {item.product_name || item.name || "Product"}
                          </strong>

                          <small>
                            Qty: {item.quantity || 1}
                          </small>
                        </div>

                        <strong>
                          {money(
                            Number(item.price || 0) *
                            Number(item.quantity || 1)
                          )}
                        </strong>
                      </div>
                    ))
                  ) : (
                    <p className="ao-no-items">
                      No item details available for this order.
                    </p>
                  )}
                </div>

                <label className="ao-label">
                  Update order status
                </label>

                <select
                  className="ao-status-select"
                  value={String(selectedOrder.status || "pending").toLowerCase()}
                  disabled={updating}
                  onChange={(event) =>
                    updateStatus(selectedOrder.id, event.target.value)
                  }
                >
                  {STATUSES.map((status) => (
                    <option
                      key={status}
                      value={status.toLowerCase()}
                    >
                      {status}
                    </option>
                  ))}
                </select>

                <div className="ao-tracking-box">
                  <h4>
                    <Truck size={17} />
                    Delivery Tracking
                  </h4>

                  <label>Courier company</label>

                  <input
                    value={courier}
                    onChange={(event) => setCourier(event.target.value)}
                    placeholder="e.g. Delhivery"
                  />

                  <label>Tracking / AWB number</label>

                  <input
                    value={tracking}
                    onChange={(event) => setTracking(event.target.value)}
                    placeholder="Enter tracking number"
                  />

                  <button
                    className="ao-save-tracking"
                    onClick={saveTracking}
                    disabled={savingTracking}
                  >
                    {savingTracking
                      ? "Saving..."
                      : "Save Tracking Details"}
                  </button>
                </div>

              </>
            )}

            <button
              className="ao-done-btn"
              onClick={closeDetails}
              disabled={updating || savingTracking}
            >
              Close Details
            </button>

          </section>
        </div>
      )}

    </div>
  );
}
