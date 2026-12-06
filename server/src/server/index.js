import express from "express";
import cors from "cors";
import routes from "../routes/index.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import response from "../utils/response.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true,
  }),
);
app.use(express.json());

app.get("/", (req, res) => {
  return response(res, 200, "SIMKEU MI & TK API Ready", null);
});

app.use("/api", routes);
app.use(ErrorHandler);

export default app;
