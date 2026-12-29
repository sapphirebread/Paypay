import express from "express";
import path from "node:path";

import routes from "./routes/index.js";
import { notFound, errorHandler } from "./src/utils/error-handler.js";

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(import.meta.dirname, "example", "public")));

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;