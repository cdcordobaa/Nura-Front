import { toast } from "sonner";

type ToastMessage = string;

export function toastSuccess(message: ToastMessage) {
  toast.success(message);
}

export function toastError(message: ToastMessage) {
  toast.error(message);
}

export function toastWarning(message: ToastMessage) {
  toast.warning(message);
}

export function toastInfo(message: ToastMessage) {
  toast(message);
}


