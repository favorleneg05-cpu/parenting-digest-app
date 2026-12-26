import { handleRequest } from '../lib/app.js';
import { createPostgresStore } from '../lib/db.js';
import { BOOK, PAGES } from '../lib/generated.js';

const store = createPostgresStore();

async function dispatch(req) {
  return handleRequest(req, {
    store,
    env: process.env,
    book: BOOK,
    pages: PAGES,
  });
}

export async function GET(req) {
  return dispatch(req);
}

export async function HEAD(req) {
  return dispatch(req);
}

export async function POST(req) {
  return dispatch(req);
}
