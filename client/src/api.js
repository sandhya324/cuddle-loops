const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const REVIEW_API = `${API_URL}/api/reviews`;

// ---------- Login API ----------

export async function loginUser(email, password) {
  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    console.log("Backend response:", data);
    console.log("HTTP status:", response.status);

    if (!response.ok) {
      throw new Error(data.message || data.error || "Login failed");
    }

    return data;
  } catch (error) {
    console.error("Login API error:", error);
    throw error;
  }
}


// ---------- Product APIs ----------

// Get all products
export async function getProducts() {
  const response = await fetch(`${API_URL}/api/products`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch products");
  }

  return result.data;
}


// Get a single product by ID
export async function getProductById(id) {
  const response = await fetch(`${API_URL}/api/products/${id}`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch product");
  }

  return result.data;
}


// Add product
export async function addProduct(productData) {
  const response = await fetch(`${API_URL}/api/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(productData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add product");
  }

  return data;
}


// Update product
export async function updateProduct(id, productData) {
  const response = await fetch(`${API_URL}/api/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(productData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update product");
  }

  return data;
}


// Delete product (soft delete)
export const deleteProduct = async (id) => {
  const response = await fetch(`${API_URL}/api/products/${id}/delete`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete product");
  }

  return data;
};


// Soft delete alias
export const softDelete = async (id) => {
  const response = await fetch(`${API_URL}/api/products/${id}/delete`, {
    method: "PATCH",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete product");
  }

  return data;
};


// Get recently deleted products
export const getRecentlyDeleted = async () => {
  const response = await fetch(`${API_URL}/api/products/recently-deleted`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch deleted products");
  }

  return result.data;
};


// Restore product
export const restoreProduct = async (id) => {
  const response = await fetch(`${API_URL}/api/products/${id}/restore`, {
    method: "PATCH",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to restore product");
  }

  return data;
};


// Permanently delete product
export const permanentlyDeleteProduct = async (id) => {
  const response = await fetch(`${API_URL}/api/products/${id}/permanent`, {
    method: "DELETE",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to permanently delete product");
  }

  return data;
};



// ---------- Admin Inventory APIs ----------

export const getInventory = async () => {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin login required. Please login again.");
  }

  const response = await fetch(`${API_URL}/api/products/inventory`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch inventory");
  }

  return result;
};

export const updateProductStock = async (productId, adjustment) => {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin login required. Please login again.");
  }

  const response = await fetch(
    `${API_URL}/api/products/${productId}/stock`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ adjustment }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update stock");
  }

  return result;
};


// ---------- Customer Profile APIs ----------

export async function getProfile() {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/api/users/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    throw new Error(
      "Backend returned HTML instead of JSON. Check API URL and routes."
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch profile");
  }

  return data.user;
}


// ---------- Customer Registration API ----------

export async function registerUser(name, email, password) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  return data;
}


// ---------- Customer Order APIs ----------

// Place a new order
export const placeOrder = async (orderData) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login to place an order.");
  }

  const response = await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to place order");
  }

  return result;
};


// Get customer's orders
export async function getMyOrders(token) {
  const response = await fetch(`${API_URL}/api/orders/my-orders`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    console.error("Unexpected response:", text);

    throw new Error(
      "Backend returned HTML instead of JSON. Check the API route."
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch orders");
  }

  return data.orders;
}


// Get a single customer order by ID
export async function getOrderById(orderId, token) {
  const response = await fetch(`${API_URL}/api/orders/${orderId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch order");
  }

  return data.order;
}


// ---------- Admin Order APIs ----------

// Get all orders (Admin)
export const getAllOrders = async () => {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin token not found. Please login again.");
  }

  const response = await fetch(`${API_URL}/api/admin/admin-orders`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch orders");
  }

  return data;
};


// Update order status (Admin)
export const updateOrderStatus = async (orderId, status) => {
  const response = await fetch(
    `${API_URL}/api/admin/admin-orders/${orderId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update order status");
  }

  return data;
};


// ---------- Customer API Response Helper ----------

async function parseCustomerResponse(response) {
  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    console.error("Unexpected customer API response:", text);

    throw new Error(
      `Expected JSON but received a non-JSON response. HTTP status: ${response.status}. Check your backend route.`
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Customer API request failed");
  }

  return data;
}


// ---------- Admin Customer APIs ----------

// Get all customers
export async function getAllCustomers() {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin token not found. Please login again.");
  }

  const response = await fetch(`${API_URL}/api/admin/customers`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseCustomerResponse(response);

  return data.data;
}


// Get customer details
export async function getCustomerDetails(customerId) {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin token not found. Please login again.");
  }

  const response = await fetch(
    `${API_URL}/api/admin/customers/${customerId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await parseCustomerResponse(response);

  return data.data;
}


// Update customer status
export async function updateCustomerStatus(customerId, accountStatus) {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin token not found. Please login again.");
  }

  const response = await fetch(
    `${API_URL}/api/admin/customers/${customerId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ accountStatus }),
    }
  );

  const data = await parseCustomerResponse(response);

  return data.data;
}



// ---------- Customer Review APIs ----------

// Common helper for review API responses
const parseReviewResponse = async (response) => {
  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const responseText = await response.text();

    console.error("Unexpected review API response:", responseText);

    throw new Error(
      `Expected JSON but received HTML or another response. HTTP status: ${response.status}. Check the backend route.`
    );
  }

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Review API request failed");
  }

  return data;
};


// Get approved reviews for one product
export const getProductReviews = async (productId) => {
  const response = await fetch(
    `${REVIEW_API}/product/${productId}`
  );

  return await parseReviewResponse(response);
};


// Get all approved customer reviews
export const getAllApprovedReviews = async () => {
  const response = await fetch(`${REVIEW_API}/approved`);

  return await parseReviewResponse(response);
};


// Get all reviews submitted by logged-in customer
export const getMyReviews = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${REVIEW_API}/reviews`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return await parseReviewResponse(response);
};


// Submit a product review
export const submitReview = async (reviewData) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login to submit a review.");
  }

  const response = await fetch(REVIEW_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reviewData),
  });

  return await parseReviewResponse(response);
};


// Check whether customer can review a product
export const checkReviewEligibility = async (productId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(
    `${REVIEW_API}/eligibility/${productId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return await parseReviewResponse(response);
};




const ADMIN_REVIEW_API = `${REVIEW_API}/admin`;

// Get all customer reviews, including pending
export const getAllAdminReviews = async () => {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin login required. Please login again.");
  }

  const response = await fetch(`${ADMIN_REVIEW_API}/all`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return await parseReviewResponse(response);
};

// Approve or reject a review
export const updateAdminReviewStatus = async (reviewId, status) => {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin login required. Please login again.");
  }

  const response = await fetch(`${ADMIN_REVIEW_API}/${reviewId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  return await parseReviewResponse(response);
};

// Delete a review
export const deleteAdminReview = async (reviewId) => {
  const token = localStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin login required. Please login again.");
  }

  const response = await fetch(`${ADMIN_REVIEW_API}/${reviewId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return await parseReviewResponse(response);
};