import { BadRequestException, ValidationError } from '@nestjs/common';

export interface FieldError {
  field: string;
  messages: string[];
}

const limit = (message: string): string => message.match(/-?\d+(\.\d+)?/)?.[0] ?? '';

const ARABIC_MESSAGES: Record<string, (englishMessage: string) => string> = {
  isDefined: () => 'هذا الحقل مطلوب',
  isNotEmpty: () => 'هذا الحقل مطلوب',
  isString: () => 'يجب أن يكون نصاً',
  isInt: () => 'يجب أن يكون رقماً صحيحاً',
  isNumber: () => 'يجب أن يكون رقماً',
  isPositive: () => 'يجب أن تكون القيمة أكبر من صفر',
  isBoolean: () => 'يجب أن تكون القيمة صح أو خطأ',
  isEmail: () => 'البريد الإلكتروني غير صالح',
  isEnum: () => 'القيمة غير مسموح بها',
  isMongoId: () => 'المعرّف غير صالح',
  isArray: () => 'يجب أن تكون قائمة',
  isDateString: () => 'التاريخ غير صالح',
  matches: () => 'الصيغة غير صحيحة',
  min: (m) => `يجب ألا تقل القيمة عن ${limit(m)}`,
  max: (m) => `يجب ألا تزيد القيمة عن ${limit(m)}`,
  minLength: (m) => `يجب ألا يقل الطول عن ${limit(m)} حرفاً`,
  maxLength: (m) => `يجب ألا يزيد الطول عن ${limit(m)} حرفاً`,
  arrayMinSize: (m) => `يجب ألا تقل القائمة عن ${limit(m)} عنصراً`,
  arrayMaxSize: (m) => `يجب ألا تزيد القائمة عن ${limit(m)} عنصراً`,
  whitelistValidation: () => 'حقل غير مسموح به',
  isStrongPassword:()=> 'كلمة المرور ضعيفة: 8 أحرف على الأقل وتشمل حرفاً كبيراً وصغيراً ورقماً ورمزاً',
  length: ()=> 'الطول غير صحيح',
};

function flatten(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const own: FieldError[] = error.constraints
      ? [
          {
            field,
            messages: Object.entries(error.constraints).map(
              ([key, english]) => ARABIC_MESSAGES[key]?.(english) ?? 'قيمة غير صالحة',
            ),
          },
        ]
      : [];
    return [...own, ...flatten(error.children ?? [], field)];
  });
}

export function validationExceptionFactory(errors: ValidationError[]) {
  return new BadRequestException({
    message: 'البيانات المرسلة غير صالحة',
    errors: flatten(errors),
  });
}