import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '@apexcore/types';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((response) => {
        // If response already matches standard paginated / response structure, preserve meta
        if (response && typeof response === 'object' && 'meta' in response && 'data' in response) {
          return {
            success: true,
            data: response.data,
            meta: response.meta,
            message: response.message || 'Success',
            timestamp: new Date().toISOString(),
          } as any;
        }

        return {
          success: true,
          data: response,
          message: 'Success',
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
