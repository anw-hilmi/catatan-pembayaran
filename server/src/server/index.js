import express from "express";
import cors from "cors";
import routes from "../routes/index.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import response from "../utils/response.js";

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    exposedHeaders: ["Retry-After"],
  }),
);

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  return response(res, 200, "SIMKEU MI & TK API Ready", null);
});

app.use("/api", routes);
app.use(ErrorHandler);

export default app;
