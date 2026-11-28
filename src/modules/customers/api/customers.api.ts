import { client } from '../../../shared/lib/client';
import type {
  Customer,
  CustomerPayload,
  CustomerResponse,
  CustomersDropdownResponse,
  PaginatedCustomersResponse,
} from '../types';

export interface ListCustomersParams {
  search?: string;
  city?: string;
  governorate?: string;
  page?: number;
}

export async function listCustomers(
  params: ListCustomersParams = {},
): Promise<PaginatedCustomersResponse> {
  const query: Record<string, string | number> = {};

  if (params.search && params.search.trim()) {
    query.search = params.search.trim();
  }
  if (params.city && params.city.trim()) {
    query.city = params.city.trim();
  }
  if (params.governorate && params.governorate.trim()) {
    query.governorate = params.governorate.trim();
  }
  if (params.page && params.page > 1) {
    query.page = params.page;
  }

  const response = await client.get<PaginatedCustomersResponse>('/customers', {
    params: query,
  });

  return response.data;
}

export async function listCustomersDropdown(): Promise<Customer[]> {
  const response = await client.get<CustomersDropdownResponse>(
    '/customers/dropdown',
  );
  return response.data.data;
}

export async function getCustomer(id: number): Promise<Customer> {
  const response = await client.get<CustomerResponse>(`/customers/${id}`);
  return response.data.data;
}

export async function createCustomer(
  payload: CustomerPayload,
): Promise<Customer> {
  const response = await client.post<CustomerResponse>('/customers', payload);
  return response.data.data;
}

export async function updateCustomer(
  id: number,
  payload: Partial<CustomerPayload>,
): Promise<Customer> {
  const response = await client.put<CustomerResponse>(
    `/customers/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteCustomer(id: number): Promise<void> {
  await client.delete(`/customers/${id}`);
}
