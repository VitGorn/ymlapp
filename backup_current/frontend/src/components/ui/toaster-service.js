import { toast } from 'sonner';

export const toaster = {
  success: (title, message) => {
    toast.success(title, {
      description: message,
    });
  },

  danger: (title, message) => {
    toast.error(title, {
      description: message,
    });
  },

  warning: (title, message) => {
    toast.warning(title, {
      description: message,
    });
  },

  info: (title, message) => {
    toast.info(title, {
      description: message,
    });
  },
};

export default toaster;
