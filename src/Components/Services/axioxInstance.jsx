import axios from "axios";

const axiosInstance = axios.create({
  // baseURL: "https://schlbag-test.gruhapandittuitions.com/schlbag/api/",
  baseURL: "https://schlbag-test.gruhapandittuitions.com/schlbag/api/",
});

// Ensure only one refresh call happens at a time
let isRefreshing = false;
// Store requests that failed with 401 Unauthorized while refresh is in progress
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// 🔹 Refresh Token Functionality
const refreshAuthToken = async () => {
  try {
    const refreshToken = localStorage.getItem("refreshToken");
    const userId = localStorage.getItem("userId"); // ✅ use userId instead of phoneNumber

    if (!refreshToken || !userId) {
      throw new Error("Missing refresh token or userId");
    }

    const response = await axios.post(
      "https://schlbag-test.gruhapandittuitions.com/schlbag/api/authentication/refreshToken",
      { userId, refreshToken } // ✅ sending userId + refreshToken
    );

    const newToken = response.data.data.token;
    const newRefreshToken = response.data.data.refreshToken;

    localStorage.setItem("token", newToken);
    localStorage.setItem("refreshToken", newRefreshToken);

    return newToken;
  } catch (err) {
    console.error("Refresh token failed:", err);
    localStorage.clear();
    window.location.href = "/";
    throw err;
  }
};

// 🔹 Attach access token before requests
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🔹 Handle 401 and refresh logic
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue request until refresh is done
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAuthToken();

        // Process queued requests
        processQueue(null, newToken);

        // Retry original request with new token
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        processQueue(err, null);
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
