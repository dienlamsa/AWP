import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UsersAPI } from "../services/api";

import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FiEye, FiEdit2, FiTrash2 } from "react-icons/fi";

const UsersPage = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);

  const [query, setQuery] = useState({
    page: 1,
    limit: 10,
    search: "",
    role: "",
    isActive: "",
  });

  const [togglingId, setTogglingId] = useState(null);

  // ================= FETCH USERS =================
  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      const params = {
        page: query.page,
        limit: query.limit,
      };

      if (query.search) params.search = query.search;
      if (query.role) params.role = query.role;
      if (query.isActive !== "") {
        params.isActive = query.isActive;
      }

      const res = await UsersAPI.getUsers(params);

      setUsers(res.users || []);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err.message || "Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [query]);

  // ================= FETCH STATS (FIX) =================
  const fetchStats = useCallback(async () => {
    try {
      const res = await UsersAPI.getUserStats();
      console.log("STATS:", res);
      setStats(res); 
    } catch (err) {
      console.error(err);
      toast.error("Không tải được thống kê");
    }
  }, []);

  // ================= LOAD USERS =================
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ================= LOAD STATS =================
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ================= ACTIONS =================
  const onToggleStatus = async (u) => {
    try {
      setTogglingId(u._id);

      const updated = await UsersAPI.toggleUserStatus(
        u._id,
        !u.isActive
      );

      setUsers((prev) =>
        prev.map((item) =>
          item._id === u._id
            ? { ...item, isActive: updated.isActive }
            : item
        )
      );

      await fetchStats(); 

      toast.success(
        updated.isActive
          ? "Đã kích hoạt người dùng"
          : "Đã vô hiệu hóa người dùng"
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const onChangeRole = async (u, role) => {
    try {
      const updated = await UsersAPI.updateUserRole(u._id, role);

      setUsers((prev) =>
        prev.map((item) =>
          item._id === u._id
            ? { ...item, role: updated.role }
            : item
        )
      );

      await fetchStats(); 

      toast.success("Cập nhật quyền thành công");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const onDelete = async (u) => {
    const result = await Swal.fire({
      title: "Bạn có chắc muốn xóa?",
      text: u.email,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await UsersAPI.deleteUser(u._id);

      toast.success("Đã xóa người dùng");

      await fetchData();
      await fetchStats(); 

    } catch (err) {
      toast.error(err.message);
    }
  };

  // ================= RESET =================
  const handleReset = () => {
    setQuery({
      page: 1,
      limit: 10,
      search: "",
      role: "",
      isActive: "",
    });
  };

  // ================= PAGINATION =================
  const totalPages = useMemo(() => {
    return Math.max(1, pagination?.pages || 1);
  }, [pagination]);

  return (
    <div className="space-y-6 p-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          Quản lý người dùng
        </h1>

        <Link
          to="/admin/users/create"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          + Tạo người dùng
        </Link>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">

        <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
          <p className="text-gray-500 text-sm">Tổng người dùng</p>
          <p className="text-2xl font-bold">
            {stats?.totalUsers ?? 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
          <p className="text-gray-500 text-sm">Admin</p>
          <p className="text-2xl font-bold text-purple-600">
            {stats?.adminUsers ?? 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
          <p className="text-gray-500 text-sm">User</p>
          <p className="text-2xl font-bold text-indigo-600">
            {stats?.regularUsers ?? 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
          <p className="text-gray-500 text-sm">Hoạt động</p>
          <p className="text-2xl font-bold text-green-600">
            {stats?.activeUsers ?? 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
          <p className="text-gray-500 text-sm">Vô hiệu</p>
          <p className="text-2xl font-bold text-red-600">
            {stats?.inactiveUsers ?? 0}
          </p>
        </div>

      </div>

      {/* FILTER */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100 flex flex-wrap gap-3 justify-between items-center">

        <input
          placeholder="Tìm theo email..."
          className="px-3 py-2 border rounded w-60"
          value={query.search}
          onChange={(e) =>
            setQuery((q) => ({
              ...q,
              page: 1,
              search: e.target.value,
            }))
          }
        />

        <div className="flex gap-2 flex-wrap">

          <select
            value={query.role}
            onChange={(e) =>
              setQuery((q) => ({
                ...q,
                page: 1,
                role: e.target.value,
              }))
            }
            className="border px-3 py-2 rounded"
          >
            <option value="">Tất cả role</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>

          <select
            value={query.isActive}
            onChange={(e) =>
              setQuery((q) => ({
                ...q,
                page: 1,
                isActive: e.target.value,
              }))
            }
            className="border px-3 py-2 rounded"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="true">Hoạt động</option>
            <option value="false">Vô hiệu</option>
          </select>

          <button
            onClick={handleReset}
            className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Reset
          </button>

        </div>

      </div>
      {/* TABLE */}
      <div className="bg-white rounded-xl shadow border border-gray-100 overflow-x-auto">

        <table className="min-w-full">

          <thead className="bg-gray-100 text-sm">
            <tr>
              <th className="p-3 text-left">Họ tên</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-center">Role</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody>

            {loading && (
              <tr>
                <td colSpan="5" className="text-center p-6">
                  Đang tải dữ liệu...
                </td>
              </tr>
            )}

            {!loading && users.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center p-6">
                  Không có người dùng
                </td>
              </tr>
            )}

            {!loading &&
              users.map((u) => (
                <tr key={u._id} className="border-t hover:bg-gray-50">

                  <td className="p-3">
                    {u.firstName} {u.lastName}
                  </td>

                  <td className="p-3">{u.email}</td>

                  <td className="p-3 text-center">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        onChangeRole(u, e.target.value)
                      }
                      className="border rounded px-2 py-1 text-sm"
                    >
                      <option value="admin">admin</option>
                      <option value="user">user</option>
                    </select>
                  </td>

                  <td className="p-3 text-center">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={u.isActive}
                        disabled={togglingId === u._id}
                        onChange={() => onToggleStatus(u)}
                      />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-500 relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                      <span className="ml-2 text-xs">
                        {u.isActive ? "Hoạt động" : "Vô hiệu"}
                      </span>
                    </label>
                  </td>

                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-2">

                      <button
                        onClick={() =>
                          navigate(`/admin/users/${u._id}`)
                        }
                        className="p-2 border rounded"
                      >
                        <FiEye />
                      </button>

                      <button
                        onClick={() =>
                          navigate(`/admin/users/${u._id}/edit`)
                        }
                        className="p-2 bg-blue-600 text-white rounded"
                      >
                        <FiEdit2 />
                      </button>

                      <button
                        onClick={() => onDelete(u)}
                        className="p-2 bg-red-600 text-white rounded"
                      >
                        <FiTrash2 />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-between items-center p-4 border-t bg-gray-50">

        <select
          value={query.limit}
          onChange={(e) =>
            setQuery((q) => ({
              ...q,
              page: 1,
              limit: Number(e.target.value),
            }))
          }
          className="border px-3 py-1 rounded"
        >
          <option value={10}>10 / trang</option>
          <option value={20}>20 / trang</option>
          <option value={50}>50 / trang</option>
          <option value={100}>100 / trang</option>
        </select>

        <div className="flex items-center gap-3">

          <button
            disabled={query.page <= 1}
            onClick={() =>
              setQuery((q) => ({ ...q, page: q.page - 1 }))
            }
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Trước
          </button>

          <span>
            Trang {query.page}/{totalPages}
          </span>

          <button
            disabled={query.page >= totalPages}
            onClick={() =>
              setQuery((q) => ({ ...q, page: q.page + 1 }))
            }
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Sau
          </button>

        </div>
      </div>

    </div>
  );
};

export default UsersPage;