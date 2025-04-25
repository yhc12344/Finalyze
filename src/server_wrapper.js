import { startServer } from './fetch_data.js';

let server = null;

export function initServer() {
  if (!server) {
    server = startServer();
  }
  return server;
}

export function closeServer() {
  if (server) {
    server.close();
    server = null;
  }
}