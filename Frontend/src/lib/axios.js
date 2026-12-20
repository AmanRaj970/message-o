import axios from "axios";

export const demo = import.meta.env.DEV && import.meta.env.MODE === "demo";
export const account = new URLSearchParams(location.search).get("as") || "alex";
export const axiosInstance = axios.create({
  baseURL: "/api",
  headers: demo ? { "X-Demo-Account": account } : {},
});
