import { Outlet, Link } from "react-router-dom";

const AdminPanel = () => {
  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin Panel</h2>
      <nav>
        <Link to="/admin/products"> Product List </Link> |{" "}
        <Link to="/admin/orders">Go to Order List</Link>
      </nav>
      <hr />
      <Outlet />
    </div>
  );
};

export default AdminPanel;
