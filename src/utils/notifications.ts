// Simple notification system to replace antd message
export const message = {
  success: (content: string) => {
    console.log('Success:', content);
    // You can implement a toast notification system here later
  },
  error: (content: string) => {
    console.error('Error:', content);
    // You can implement a toast notification system here later
  },
  warning: (content: string) => {
    console.warn('Warning:', content);
    // You can implement a toast notification system here later
  },
  info: (content: string) => {
    console.info('Info:', content);
    // You can implement a toast notification system here later
  }
};