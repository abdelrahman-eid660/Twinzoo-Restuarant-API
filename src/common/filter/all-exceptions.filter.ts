import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { BusinessException } from '../exception/business.exception';
import { FieldError } from '../pipe/validation-exception.factory.pipe';

const DEFAULTS: Record<number, { code: string; message: string }> = {
  400: { code: 'BAD_REQUEST', message: 'طلب غير صالح' },
  401: { code: 'UNAUTHORIZED', message: 'يجب تسجيل الدخول أولاً' },
  403: { code: 'FORBIDDEN', message: 'غير مصرح لك بهذه العملية' },
  404: { code: 'NOT_FOUND', message: 'العنصر المطلوب غير موجود' },
  409: { code: 'CONFLICT', message: 'تعارض في البيانات' },
  429: { code: 'TOO_MANY_REQUESTS', message: 'محاولات كثيرة، حاول مرة أخرى لاحقاً' },
};
const ARABIC = /[\u0600-\u06FF]/;

interface ErrorBody {
  success: false;
  statusCode: number;
  code: string;
  message: string;
  errors?: FieldError[];
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() !== 'http') return;
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const body = this.toBody(exception);
    if (body.statusCode >= 500) {
      // The real cause is logged, never sent to the client.
      this.logger.error(
        `${req.method} ${req.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }
    res.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown): ErrorBody {
    if (exception instanceof BusinessException) {
      return {
        success: false,
        statusCode: exception.getStatus(),
        code: exception.code,
        message: exception.message,
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();
      const payload: { message?: unknown; errors?: FieldError[] } =
        typeof response === 'object' ? response : { message: response };
      const fallback = DEFAULTS[status] ?? { code: 'ERROR', message: 'حدث خطأ' };
      const raw = Array.isArray(payload.message) ? payload.message[0] : payload.message;
      // Keep a deliberate Arabic message; replace framework English text.
      const message = typeof raw === 'string' && ARABIC.test(raw) ? raw : fallback.message;
      return {
        success: false,
        statusCode: status,
        code: payload.errors ? 'VALIDATION_ERROR' : fallback.code,
        message,
        ...(payload.errors ? { errors: payload.errors } : {}),
      };
    }

    // MongoDB duplicate key (unique index violated)
    if (
      typeof exception === 'object' &&
      exception !== null &&
      (exception as { code?: number }).code === 11000
    ) {
      const keys = Object.keys(
        (exception as { keyPattern?: Record<string, unknown> }).keyPattern ?? {},
      );
      return {
        success: false,
        statusCode: HttpStatus.CONFLICT,
        code: 'DUPLICATE_VALUE',
        message: 'القيمة مستخدمة بالفعل',
        errors: keys.map((field) => ({ field, messages: ['القيمة مستخدمة بالفعل'] })),
      };
    }

    return {
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'حدث خطأ غير متوقع، حاول مرة أخرى',
    };
  }
}