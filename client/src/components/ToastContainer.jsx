import { FaCircleCheck, FaCircleExclamation } from "react-icons/fa6";

export default function ToastContainer({ toasts = [] }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-xl shadow-lg border-l-4 text-sm font-medium transition-all duration-300 ${
              isSuccess
                ? "bg-dark text-surface border-brand"
                : "bg-danger text-surface border-danger-border"
            }`}
          >
            {isSuccess ? (
              <FaCircleCheck className="text-success text-base shrink-0" />
            ) : (
              <FaCircleExclamation className="text-surface text-base shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
