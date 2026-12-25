export interface ContractApiErrorBody {
  code: string;
  message: string;
  details?: { field: string; message: string }[];
  traceId?: string;
}

export class ContractApiError extends Error {
  readonly status: number;
  readonly body: ContractApiErrorBody;

  constructor(status: number, code: string, message: string, details?: ContractApiErrorBody['details']) {
    super(message);
    this.name = 'ContractApiError';
    this.status = status;
    this.body = { code, message, details };
  }
}
