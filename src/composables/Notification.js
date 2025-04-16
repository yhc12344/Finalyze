let notificationSystemRef = null;

export function registerNotificationSystem(ref) {
  notificationSystemRef = ref;
}

export function useNotification() {
  return {
    show({ message, title = '', type = 'info', duration = 1000 }) {
      return notificationSystemRef?.addNotification({ message, title, type, duration });
    },
    info(message, title = 'Info', duration = 1000) {
      return notificationSystemRef?.addNotification({ message, title, type: 'info', duration });
    },
    success(message, title = 'Success', duration = 1000) {
      return notificationSystemRef?.addNotification({ message, title, type: 'success', duration });
    },
    warning(message, title = 'Warning', duration = 1000) {
      return notificationSystemRef?.addNotification({ message, title, type: 'warning', duration });
    },
    error(message, title = 'Error', duration = 1000) {
      return notificationSystemRef?.addNotification({ message, title, type: 'error', duration });
    },
    remove(id) {
      return notificationSystemRef?.removeNotification(id);
    }
  };
}