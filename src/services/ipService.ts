import axios from "axios";
import type { Ip } from "../types/Ip";
import { API_URL } from '../config';

const API = `${API_URL}`;

console.log("API URL:", API);

export const getIps = () => {
  console.log("getIps called, fetching from:", API);
  return axios.get<Ip[]>(API);
};

export const createIp = (ip: string) => {
  const url = `${API}/${ip}`;
  console.log("createIp called, posting to:", url);
  return axios.post<void>(url);
};

export const deleteIp = (id: number) => {
  const url = `${API}/${id}`;
  console.log("deleteIp called, deleting from:", url);
  return axios.delete<void>(url);
};
