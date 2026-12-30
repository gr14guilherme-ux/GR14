import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { DeleteUserInput, DeleteUserResult, FoodItem, HealthStatus, RegisterUserInput, RegisterUserResult, SearchBedcaParams, SearchFoodParams } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getSearchFoodUrl: (params: SearchFoodParams) => string;
/**
 * @summary Search food items via Open Food Facts
 */
export declare const searchFood: (params: SearchFoodParams, options?: RequestInit) => Promise<FoodItem[]>;
export declare const getSearchFoodQueryKey: (params?: SearchFoodParams) => readonly ["/api/food/search", ...SearchFoodParams[]];
export declare const getSearchFoodQueryOptions: <TData = Awaited<ReturnType<typeof searchFood>>, TError = ErrorType<unknown>>(params: SearchFoodParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof searchFood>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof searchFood>>, TError, TData> & {
    queryKey: QueryKey;
};
export type SearchFoodQueryResult = NonNullable<Awaited<ReturnType<typeof searchFood>>>;
export type SearchFoodQueryError = ErrorType<unknown>;
/**
 * @summary Search food items via Open Food Facts
 */
export declare function useSearchFood<TData = Awaited<ReturnType<typeof searchFood>>, TError = ErrorType<unknown>>(params: SearchFoodParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof searchFood>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getSearchBedcaUrl: (params: SearchBedcaParams) => string;
/**
 * @summary Search food via BEDCA (Spanish fallback)
 */
export declare const searchBedca: (params: SearchBedcaParams, options?: RequestInit) => Promise<FoodItem[]>;
export declare const getSearchBedcaQueryKey: (params?: SearchBedcaParams) => readonly ["/api/bedca/search", ...SearchBedcaParams[]];
export declare const getSearchBedcaQueryOptions: <TData = Awaited<ReturnType<typeof searchBedca>>, TError = ErrorType<unknown>>(params: SearchBedcaParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof searchBedca>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof searchBedca>>, TError, TData> & {
    queryKey: QueryKey;
};
export type SearchBedcaQueryResult = NonNullable<Awaited<ReturnType<typeof searchBedca>>>;
export type SearchBedcaQueryError = ErrorType<unknown>;
/**
 * @summary Search food via BEDCA (Spanish fallback)
 */
export declare function useSearchBedca<TData = Awaited<ReturnType<typeof searchBedca>>, TError = ErrorType<unknown>>(params: SearchBedcaParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof searchBedca>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getRegisterUserUrl: () => string;
/**
 * @summary Create a Firebase Auth user (admin only)
 */
export declare const registerUser: (registerUserInput: RegisterUserInput, options?: RequestInit) => Promise<RegisterUserResult>;
export declare const getRegisterUserMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
        data: BodyType<RegisterUserInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
    data: BodyType<RegisterUserInput>;
}, TContext>;
export type RegisterUserMutationResult = NonNullable<Awaited<ReturnType<typeof registerUser>>>;
export type RegisterUserMutationBody = BodyType<RegisterUserInput>;
export type RegisterUserMutationError = ErrorType<void>;
/**
* @summary Create a Firebase Auth user (admin only)
*/
export declare const useRegisterUser: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
        data: BodyType<RegisterUserInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof registerUser>>, TError, {
    data: BodyType<RegisterUserInput>;
}, TContext>;
export declare const getDeleteUserUrl: () => string;
/**
 * @summary Delete a Firebase Auth user (admin only)
 */
export declare const deleteUser: (deleteUserInput: DeleteUserInput, options?: RequestInit) => Promise<DeleteUserResult>;
export declare const getDeleteUserMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteUser>>, TError, {
        data: BodyType<DeleteUserInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteUser>>, TError, {
    data: BodyType<DeleteUserInput>;
}, TContext>;
export type DeleteUserMutationResult = NonNullable<Awaited<ReturnType<typeof deleteUser>>>;
export type DeleteUserMutationBody = BodyType<DeleteUserInput>;
export type DeleteUserMutationError = ErrorType<void>;
/**
* @summary Delete a Firebase Auth user (admin only)
*/
export declare const useDeleteUser: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteUser>>, TError, {
        data: BodyType<DeleteUserInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteUser>>, TError, {
    data: BodyType<DeleteUserInput>;
}, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map