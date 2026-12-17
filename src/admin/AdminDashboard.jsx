import { useEffect, useMemo, useState } from "react";
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Clock3,
  TrendingUp,
  RefreshCw,
  ArrowUpRight,
  AlertCircle,
  CalendarDays,
  ArrowRight,
  Users,
  Store,
  Gem,
  Boxes,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react";
import "./AdminDashboard.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const money = (value) =>
  "₹" + Number(value || 0).toLocaleString("en-IN");

const number = (value) =>
  Number(value || 0).toLocaleString("en-IN");

async function getDashboardData() {
  const token = sessionStorage.getItem("jc_admin_token");

  const response = await fetch(`${API}/api/admin/dashboard`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Unable to load dashboard.");
  }

  return data.dashboard || data.data || data;
}

function StatCard({ icon: Icon, title, value, subtitle, tone }) {
  return (
    <article className={`mf-dashboard-stat ${tone || ""}`}>
      <div className="mf-dashboard-stat-icon">
        <Icon size={22} strokeWidth={1.8} />
      </div>

      <div className="mf-dashboard-stat-content">
        <span>{title}</span>
        <h2>{value}</h2>
        <p>{subtitle}</p>
      </div>

      <ArrowUpRight className="mf-dashboard-stat-arrow" size={19} />
    </article>
  );
}

function getStatusCounts(dashboard, stats) {
  const source =
    dashboard?.orderStatus ||
    dashboard?.order_status ||
    dashboard?.statusCounts ||
    dashboard?.status_counts ||
    stats?.orderStatus ||
    stats?.order_status ||
    {};

  return [
    {
      label: "Pending",
      value: Number(source.pending ?? stats.pendingOrders ?? stats.pending_orders ?? 0),
      color: "#d9a441",
      icon: Clock3,
    },
    {
      label: "Processing",
      value: Number(source.processing ?? stats.processingOrders ?? stats.processing_orders ?? 0),
      color: "#8b70d6",
      icon: Package,
    },
    {
      label: "Shipped",
      value: Number(source.shipped ?? stats.shippedOrders ?? stats.shipped_orders ?? 0),
      color: "#548bd8",
      icon: Truck,
    },
    {
      label: "Delivered",
      value: Number(source.delivered ?? stats.deliveredOrders ?? stats.delivered_orders ?? 0),
      color: "#38a989",
      icon: CheckCircle2,
    },
    {
      label: "Cancelled",
      value: Number(source.cancelled ?? stats.cancelledOrders ?? stats.cancelled_orders ?? 0),
      color: "#dc7182",
      icon: XCircle,
    },
  ];
}

function StatusChart({ statuses }) {
  const total = statuses.reduce((sum, item) => sum + item.value, 0);

  const gradient = useMemo(() => {
    if (!total) return "#eee8e2";

    let current = 0;
    const sections = statuses
      .filter((item) => item.value > 0)
      .map((item) => {
        const start = current;
        current += (item.value / total) * 100;
        return `${item.color} ${start}% ${current}%`;
      });

    return `conic-gradient(${sections.join(", ")})`;
  }, [statuses, total]);

  return (
    <div className="mf-status-chart-area">
      <div className="mf-status-donut" style={{ background: gradient }}>
        <div className="mf-status-donut-inner">
          <strong>{number(total)}</strong>
          <span>Total Orders</span>
        </div>
      </div>

      <div className="mf-status-legend">
        {statuses.map((item) => (
          <div className="mf-status-legend-item" key={item.label}>
            <span
              className="mf-status-dot"
              style={{ background: item.color }}
            />
            <span className="mf-status-name">{item.label}</span>
            <strong>{number(item.value)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const data = await getDashboardData();
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = dashboard?.stats || dashboard || {};

  const orders =
    dashboard?.recentOrders ||
    dashboard?.recent_orders ||
    [];

  const topProducts =
    dashboard?.topProducts ||
    dashboard?.top_products ||
    [];

  const statuses = getStatusCounts(dashboard, stats);

  const totalRevenue =
    stats.totalRevenue ??
    stats.total_revenue ??
    dashboard?.totalRevenue ??
    dashboard?.total_revenue ??
    0;

  const totalOrders =
    stats.totalOrders ??
    stats.total_orders ??
    0;

  const totalProducts =
    stats.totalProducts ??
    stats.total_products ??
    0;

  const totalCustomers =
    stats.totalCustomers ??
    stats.total_customers ??
    dashboard?.totalCustomers ??
    dashboard?.total_customers;

  const totalSellers =
    stats.totalSellers ??
    stats.total_sellers ??
    dashboard?.totalSellers ??
    dashboard?.total_sellers;

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="mf-dashboard-loading">
        <span className="mf-loading-spinner" />
        <p>Preparing your fashion dashboard...</p>
      </div>
    );
  }

  return (
    <div className="mf-dashboard">
      {/* Welcome Banner */}
      <section className="mf-dashboard-hero">
        <div className="mf-dashboard-hero-content">
          <span className="mf-dashboard-hero-eyebrow">
            WELCOME BACK
          </span>

          <h1>Dashboard Overview</h1>

          <p>
            Manage your fashion store from one place. Track sales,
            orders and products at a glance.
          </p>

          <div className="mf-dashboard-hero-actions">
            <a href="/admin/orders" className="mf-dashboard-primary-btn">
              View All Orders <ArrowRight size={17} />
            </a>

            <a href="/admin/products" className="mf-dashboard-secondary-btn">
              <Package size={17} /> Manage Products
            </a>
          </div>
        </div>

        <div className="mf-dashboard-date-card">
          <CalendarDays size={22} />
          <span>Today</span>
          <strong>{today}</strong>
          <div />
          <p>Your Mithi Fashion store at a glance.</p>
        </div>
      </section>

      {error && (
        <div className="mf-dashboard-error">
          <AlertCircle size={18} />
          <div>
            <strong>Dashboard data could not be loaded.</strong>
            <span>{error} Check that your backend dashboard API is available.</span>
          </div>
          <button onClick={loadDashboard}>Try again</button>
        </div>
      )}

      {/* Performance */}
      <section className="mf-dashboard-performance">
        <div className="mf-dashboard-section-heading">
          <div>
            <h2>Store Performance</h2>
            <p>Live overview of your fashion store</p>
          </div>

          <button
            onClick={loadDashboard}
            className="mf-dashboard-refresh"
            disabled={loading}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="mf-dashboard-stats">
          <StatCard
            icon={ShoppingBag}
            title="Total Orders"
            value={number(totalOrders)}
            subtitle="Customer orders"
            tone="mf-stat-gold"
          />

          <StatCard
            icon={Package}
            title="Total Products"
            value={number(totalProducts)}
            subtitle="Listed products"
            tone="mf-stat-purple"
          />

          <StatCard
            icon={Users}
            title="Total Customers"
            value={totalCustomers == null ? "—" : number(totalCustomers)}
            subtitle="Registered customers"
            tone="mf-stat-green"
          />

          <StatCard
            icon={Store}
            title="Total Sellers"
            value={totalSellers == null ? "—" : number(totalSellers)}
            subtitle="Marketplace partners"
            tone="mf-stat-pink"
          />
        </div>
      </section>

      {/* Analytics */}
      <section className="mf-dashboard-analytics">
        <article className="mf-dashboard-panel mf-sales-panel">
          <div className="mf-dashboard-panel-heading">
            <div>
              <h3>
                <TrendingUp size={20} /> Sales Overview
              </h3>
              <p>Revenue recorded by your store</p>
            </div>
            <span className="mf-panel-period">All Time</span>
          </div>

          <div className="mf-sales-total">
            {money(totalRevenue)}
          </div>

          <p className="mf-sales-caption">
            Total revenue available in dashboard records
          </p>

          <div className="mf-sales-decoration">
            <div className="mf-sales-decoration-icon">
              <IndianRupee size={25} />
            </div>
            <div>
              <strong>Store Revenue</strong>
              <span>Keep growing with every order.</span>
            </div>
          </div>
        </article>

        <article className="mf-dashboard-panel mf-order-status-panel">
          <div className="mf-dashboard-panel-heading">
            <div>
              <h3>
                <ShoppingBag size={20} /> Order Status
              </h3>
              <p>Current order distribution</p>
            </div>
          </div>

          <StatusChart statuses={statuses} />
        </article>

        <article className="mf-dashboard-panel mf-top-products-panel">
          <div className="mf-dashboard-panel-heading">
            <div>
              <h3>
                <Gem size={20} /> Top Products
              </h3>
              <p>Best-selling products</p>
            </div>
          </div>

          {topProducts.length > 0 ? (
            <div className="mf-top-products-list">
              {topProducts.slice(0, 5).map((product, index) => {
                const sold = Number(
                  product.total_sold ??
                  product.quantity_sold ??
                  product.sold ??
                  0
                );

                const maxSold = Math.max(
                  ...topProducts.map((item) =>
                    Number(
                      item.total_sold ??
                      item.quantity_sold ??
                      item.sold ??
                      0
                    )
                  ),
                  1
                );

                return (
                  <div className="mf-top-product" key={product.id || index}>
                    <div className="mf-top-product-icon">
                      {product.image_url || product.image ? (
                        <img
                          src={product.image_url || product.image}
                          alt={product.name || product.title || "Product"}
                        />
                      ) : (
                        <Gem size={20} />
                      )}
                    </div>

                    <div className="mf-top-product-info">
                      <div className="mf-top-product-meta">
                        <strong>
                          {product.name || product.title || "Product"}
                        </strong>
                        <span>{number(sold)} sold</span>
                      </div>
                      <div className="mf-top-product-track">
                        <span
                          style={{
                            width: `${(sold / maxSold) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mf-dashboard-analytics-empty">
              <Boxes size={25} />
              <strong>No product sales data</strong>
              <span>Top-selling products will appear when the API provides them.</span>
            </div>
          )}
        </article>
      </section>

      {/* Recent Orders */}
      <section className="mf-dashboard-panel mf-recent-orders">
        <div className="mf-dashboard-panel-heading">
          <div>
            <span className="mf-dashboard-eyebrow">LATEST ACTIVITY</span>
            <h3>Recent Orders</h3>
          </div>

          <a href="/admin/orders" className="mf-dashboard-view-all">
            View all <ArrowRight size={15} />
          </a>
        </div>

        {orders.length === 0 ? (
          <div className="mf-dashboard-empty">
            No recent orders available.
          </div>
        ) : (
          <div className="mf-dashboard-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {orders.slice(0, 8).map((order) => (
                  <tr key={order.id}>
                    <td className="mf-order-id">#{order.id}</td>
                    <td>
                      {order.customer_name ||
                        order.name ||
                        order.customer?.name ||
                        "Customer"}
                    </td>
                    <td>
                      {order.created_at
                        ? new Date(order.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td className="mf-order-amount">
                      {money(order.total_amount ?? order.total)}
                    </td>
                    <td>
                      <span
                        className={`mf-dashboard-status mf-status-${String(
                          order.status || "pending"
                        )
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Bottom Banner */}
      <div className="mf-dashboard-note">
        <div className="mf-dashboard-note-icon">
          <TrendingUp size={23} />
        </div>

        <section>
          <h3>Grow beautifully with Mithi Fashion</h3>
          <p>
            Keep your products updated and customer orders moving smoothly.
          </p>
        </section>

        <ArrowUpRight size={22} />
      </div>
    </div>
  );
}