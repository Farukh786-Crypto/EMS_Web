import { Observable, OperatorFunction, MonoTypeOperatorFunction, firstValueFrom } from 'rxjs';
import { publishReplay, refCount, map, filter, delay, take, mergeMap } from 'rxjs/operators';

export const getCurrentValue = <T>(value$: Observable<T>) => value$.pipe(take(1));

export const getCurrent = <T>(value$: Observable<T>): Promise<T | undefined> => {
  return firstValueFrom(value$);
};

export const weakShareReplay = <T>(bufferSize?: number, windowTime?: number ): MonoTypeOperatorFunction<T> =>
  (source: Observable<T>): Observable<T> =>
    source.pipe(publishReplay<T>(bufferSize, windowTime), refCount());

    export const filterNull = <T>(): OperatorFunction<T | null | undefined, T> =>
    (o: Observable<T | null | undefined>): Observable<T> =>
      o.pipe(filter(v => v !== null && v !== undefined), map(v => v!));