/**
 * Минимальные типы для SDK yookassa 0.1.1.
 * Пакет поставляется без .d.ts, поэтому описываем только те методы,
 * которые использует проект.
 */
declare module "yookassa" {
  export interface YooKassaAmount {
    value: string;
    currency: string;
  }

  export interface YooKassaConfirmation {
    type: string;
    return_url?: string;
    confirmation_url?: string;
  }

  export interface YooKassaPayment {
    id: string;
    status: "pending" | "waiting_for_capture" | "succeeded" | "canceled";
    paid: boolean;
    amount: YooKassaAmount;
    confirmation?: YooKassaConfirmation;
    description?: string;
    metadata?: Record<string, string>;
    created_at?: string;
  }

  export interface CreatePaymentPayload {
    amount: YooKassaAmount;
    capture?: boolean;
    confirmation?: YooKassaConfirmation;
    description?: string;
    metadata?: Record<string, string>;
    payment_method_data?: { type: string };
    receipt?: Record<string, unknown>;
  }

  export interface YooKassaOptions {
    shopId: string;
    secretKey: string;
    apiUrl?: string;
    debug?: boolean;
    timeout?: number;
    retryDelay?: number;
  }

  class YooKassa {
    constructor(options: YooKassaOptions);
    createPayment(
      payload: CreatePaymentPayload,
      idempotenceKey?: string,
    ): Promise<YooKassaPayment>;
    getPayment(
      paymentId: string,
      idempotenceKey?: string,
    ): Promise<YooKassaPayment>;
  }

  export = YooKassa;
}
