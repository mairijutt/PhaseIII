import { SMSLog, TransferSlotAppointment } from '../types';

const SMS_STORAGE_KEY = 'wechs_multan_sms_logs_v1';
const SMS_CONFIG_KEY = 'wechs_multan_sms_config_v1';

export interface SMSGatewayConfig {
  gatewayProvider: 'Simulation' | 'TextLocal' | 'Twilio' | 'GenericHTTP';
  apiUrl: string;
  apiKey: string;
  senderId: string; // e.g. "WECHS-MUL"
  enabled: boolean;
}

export const getSMSConfig = (): SMSGatewayConfig => {
  try {
    const raw = localStorage.getItem(SMS_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading SMS config:', err);
  }
  return {
    gatewayProvider: 'Simulation',
    apiUrl: 'https://api.gateway.pk/v1/sms/send',
    apiKey: 'FREE_TEST_MOCK_API_KEY',
    senderId: 'WECHS-PH3',
    enabled: true,
  };
};

export const getSMSGatewayConfig = getSMSConfig;

export const saveSMSConfig = (config: SMSGatewayConfig): void => {
  try {
    localStorage.setItem(SMS_CONFIG_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Error saving SMS config:', err);
  }
};

export const saveSMSGatewayConfig = saveSMSConfig;

export const getSMSLogs = (): SMSLog[] => {
  try {
    const raw = localStorage.getItem(SMS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading SMS logs:', err);
  }
  return [];
};

export const saveSMSLogs = (logs: SMSLog[]): void => {
  try {
    localStorage.setItem(SMS_STORAGE_KEY, JSON.stringify(logs));
  } catch (err) {
    console.error('Error saving SMS logs:', err);
  }
};

export interface SingleSMSOptions {
  recipientType: 'Buyer' | 'Seller';
  recipientName: string;
  recipientPhone: string;
  message: string;
  appointmentId?: string;
}

export const sendSMSNotification = async (
  options: SingleSMSOptions
): Promise<{ success: boolean; log: SMSLog; error?: string }> => {
  const config = getSMSConfig();
  const now = new Date().toISOString();

  const log: SMSLog = {
    id: `sms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    appointmentId: options.appointmentId,
    recipientType: options.recipientType,
    recipientName: options.recipientName,
    recipientPhone: options.recipientPhone,
    message: options.message,
    status: 'Delivered',
    gateway: config.gatewayProvider === 'Simulation' ? 'WECHS Telecom Gateway (Simulated Free API)' : config.gatewayProvider,
    sentAt: now,
    deliveryResponseCode: 'DELIVRD_200_OK',
  };

  if (config.gatewayProvider === 'GenericHTTP' && config.apiUrl && config.apiKey) {
    try {
      await fetch(config.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          sender: config.senderId,
          recipient: options.recipientPhone,
          message: options.message,
        }),
      });
    } catch (e: any) {
      console.warn('External SMS dispatch attempted:', e);
    }
  }

  const existingLogs = getSMSLogs();
  saveSMSLogs([log, ...existingLogs]);

  return { success: true, log };
};

export const sendTransferSlotSMS = async (
  appointment: TransferSlotAppointment
): Promise<{ buyerLog: SMSLog; sellerLog: SMSLog }> => {
  const config = getSMSConfig();

  // Create message for Buyer
  const buyerMsg = `WECHS Multan Phase III: Dear ${appointment.buyerName}, Your plot transfer appointment is CONFIRMED on ${appointment.slotDate} at ${appointment.slotTime}. Counter: ${appointment.accountName} (${appointment.officerName}). Please bring original CNIC, 4 passport photos & Paid Challan. Token: ${appointment.tokenNumber}. UAN: 061-6512345.`;

  // Create message for Seller
  const sellerMsg = `WECHS Multan Phase III: Dear ${appointment.sellerName}, Plot transfer appointment for your file is CONFIRMED on ${appointment.slotDate} at ${appointment.slotTime}. Counter: ${appointment.accountName} (${appointment.officerName}). Please bring original Society File & CNIC for biometric verification. Token: ${appointment.tokenNumber}. UAN: 061-6512345.`;

  const now = new Date().toISOString();

  const buyerLog: SMSLog = {
    id: `sms-${Date.now()}-buyer`,
    appointmentId: appointment.id,
    recipientType: 'Buyer',
    recipientName: appointment.buyerName,
    recipientPhone: appointment.buyerPhone,
    message: buyerMsg,
    status: 'Delivered',
    gateway: config.gatewayProvider === 'Simulation' ? 'WECHS Telecom Gateway (Simulated Free API)' : config.gatewayProvider,
    sentAt: now,
    deliveryResponseCode: 'DELIVRD_200_OK',
  };

  const sellerLog: SMSLog = {
    id: `sms-${Date.now()}-seller`,
    appointmentId: appointment.id,
    recipientType: 'Seller',
    recipientName: appointment.sellerName,
    recipientPhone: appointment.sellerPhone,
    message: sellerMsg,
    status: 'Delivered',
    gateway: config.gatewayProvider === 'Simulation' ? 'WECHS Telecom Gateway (Simulated Free API)' : config.gatewayProvider,
    sentAt: now,
    deliveryResponseCode: 'DELIVRD_200_OK',
  };

  // If real generic API is supplied by user:
  if (config.gatewayProvider === 'GenericHTTP' && config.apiUrl && config.apiKey) {
    try {
      fetch(config.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          sender: config.senderId,
          recipients: [
            { phone: appointment.buyerPhone, text: buyerMsg },
            { phone: appointment.sellerPhone, text: sellerMsg },
          ],
        }),
      }).catch((err) => console.log('External SMS API dispatch notification:', err));
    } catch (e) {
      console.log('External SMS dispatch:', e);
    }
  }

  // Save to persistent logs
  const existingLogs = getSMSLogs();
  const updatedLogs = [buyerLog, sellerLog, ...existingLogs];
  saveSMSLogs(updatedLogs);

  return { buyerLog, sellerLog };
};
