export const apiService = {
  async request(baseUrl, endpoint, options = {}) {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Terjadi kesalahan pada server API");
    }
    return data;
  },

  fetchAllData(baseUrl) {
    return Promise.all([
      this.request(baseUrl, "/students"),
      this.request(baseUrl, "/transactions"),
    ]);
  },

  createStudent(baseUrl, payload) {
    return this.request(baseUrl, "/students", {
      method: "POST",
      body: JSON.stringify({
        nis: payload.nis,
        name: payload.name,
        unit: payload.unit,
        class_name: payload.className,
        parent_name: payload.parent,
      }),
    });
  },

  deleteStudent(baseUrl, id) {
    return this.request(baseUrl, `/students/${id}`, { method: "DELETE" });
  },

  createTransaction(baseUrl, payload) {
    return this.request(baseUrl, "/transactions", {
      method: "POST",
      body: JSON.stringify({
        student_id: payload.studentId,
        unit: payload.unit,
        category: payload.category,
        amount: Number(payload.amount),
        transaction_date: payload.date,
        method: payload.method,
        note: payload.note,
      }),
    });
  },

  deleteTransaction(baseUrl, id) {
    return this.request(baseUrl, `/transactions/${id}`, { method: "DELETE" });
  },
};
